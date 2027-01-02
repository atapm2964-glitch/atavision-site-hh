#!/usr/bin/env python3
"""Rebuild a signed AtaVision 8.8 APK with the upgraded assets (app-8.8/assets).

The original project (Kotlin sources and signing key) is not in this repo, so
this script repackages the original APK: every non-asset entry is kept
byte-identical (classes.dex, AndroidManifest.xml, resources), the asset set is
replaced with app-8.8/assets, old META-INF signatures are stripped, and the
result is signed with APK Signature Scheme v2 (RSA PKCS#1 v1.5 + SHA-256)
implemented here. The signing key is generated once and kept in
google_drive/signing/ (git-ignored): keep it safe, future updates must be
signed with the same key or phones will require an uninstall first.

Self-verification parses the finished APK back, recomputes all three section
digests and verifies the signature and certificate. It proves the signature
is mathematically consistent; it was not run on a physical device.

Run:  python3 app-8.8/scripts/build-apk.py
      python3 app-8.8/scripts/build-apk.py --verify google_drive/AtaVision-8.8-Upgraded.apk
"""
from __future__ import annotations

import argparse
import hashlib
import io
import struct
import sys
import zipfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_APK = ROOT / "google_drive" / "AtaVision-8.8.apk"
DEFAULT_ASSETS = ROOT / "app-8.8" / "assets"
DEFAULT_OUT = ROOT / "google_drive" / "AtaVision-8.8-Upgraded.apk"
SIGN_DIR = ROOT / "google_drive" / "signing"
KEY_PATH = SIGN_DIR / "atavision-8.8-upgrade-key.pem"
CERT_PATH = SIGN_DIR / "atavision-8.8-upgrade-cert.pem"

BLOCK_ID_V2 = 0x7109871A
BLOCK_MAGIC = b"APK Sig Block 42"
ALG_DIGEST_SHA256 = 1
# apksig SignatureAlgorithm IDs: 0x0101 = RSA-PSS+SHA-256, 0x0103 = RSA PKCS#1
# v1.5 + SHA-256. (An earlier revision used 0x0101, so Android tried PSS
# verification on a PKCS#1 v1.5 signature and rejected the APK.)
ALG_SIG_RSA_PKCS1_SHA256 = 0x0103
CHUNK_SIZE = 1024 * 1024
STORED_NAMES = {
    "assets/local-fonts/4e3fa217d38fdafc1fea.woff2",
    "assets/local-fonts/84a382e46c30fb4f73d0.woff2",
    "assets/local-fonts/d29c041cd4294af893cf.woff2",
    "assets/local-media/5b3845ffd760f4443607.png",
}
SIG_SUFFIXES = (".SF", ".RSA", ".DSA", ".EC")

# r4: Android launcher icon (mipmap @7F010000 in the original APK; obfuscated
# flat res/ names, one bitmap per density, all STORED). Replaced with renders
# of app-8.8/icon-source.png at the same paths/sizes.
APP_ICON_SRC = ROOT / "app-8.8" / "icon-source.png"
LAUNCHER_ICONS = {
    "res/9w.png": 48,    # mdpi
    "res/yn.png": 72,    # hdpi
    "res/FS.png": 96,    # xhdpi
    "res/RJ.png": 144,   # xxhdpi
    "res/o-.png": 192,   # xxxhdpi
}


def sha256_hex(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def lp(data: bytes) -> bytes:
    return struct.pack("<I", len(data)) + data


def chunk_digest(chunk: bytes) -> bytes:
    # apksig V2SchemeSigner.computeContentDigests: chunk digest =
    # SHA-256(0xa5 || uint32LE(chunk length) || chunk). (An earlier revision had
    # the 0xa5/0x5a prefixes swapped, which Android rejected at install time.)
    return hashlib.sha256(b"\xa5" + struct.pack("<I", len(chunk)) + chunk).digest()


def combined_digest(sections) -> bytes:
    # apksig V2SchemeSigner.computeContentDigests: each of the three sections is
    # chunked separately (1 MiB chunks), but there is a SINGLE top-level digest:
    # SHA-256(0x5a || uint32LE(total number of chunks) || all chunk digests).
    # An earlier revision wrongly stored three per-section digest records.
    chunk_digests = []
    for section in sections:
        for i in range(0, len(section), CHUNK_SIZE):
            chunk_digests.append(chunk_digest(section[i:i + CHUNK_SIZE]))
    return hashlib.sha256(
        b"\x5a" + struct.pack("<I", len(chunk_digests)) + b"".join(chunk_digests)
    ).digest()


def find_eocd(data: bytes) -> tuple[int, int, int]:
    """Return (eocd_offset, cd_offset, cd_size)."""
    idx = data.rfind(b"PK\x05\x06")
    if idx < 0:
        raise ValueError("End of central directory not found")
    cd_size, cd_offset = struct.unpack_from("<II", data, idx + 12)
    return idx, cd_offset, cd_size


def alignment_extra(pos: int, filename: str, align: int = 4) -> bytes:
    base = pos + 30 + len(filename.encode("utf-8")) + 6
    pad = (align - (base % align)) % align
    return struct.pack("<HHH", 0xD935, 2 + pad, align) + b"\x00" * pad


def is_signature_entry(name: str) -> bool:
    u = name.upper()
    return u.startswith("META-INF/") and (
        u == "META-INF/MANIFEST.MF" or u.endswith(SIG_SUFFIXES) or "/SIG-" in u or u.endswith("/SIG-")
    )


def build_unsigned(apk_in: Path, assets_dir: Path, tmp_out: Path) -> dict:
    """Write the unsigned APK zip; return {entry name: central-directory extra}.

    zipfile writes ZipInfo.extra into BOTH local and central headers. The
    original APK (zipflinger/zipalign) keeps alignment padding only in the
    local header and the entry's own extra (usually empty) in the central
    directory, so fix_central_extras() restores that convention afterwards.
    """
    src = zipfile.ZipFile(apk_in)
    asset_files = sorted(p for p in assets_dir.rglob("*") if p.is_file())
    if not APP_ICON_SRC.is_file():
        raise SystemExit(f"ABORT: app icon source missing: {APP_ICON_SRC}")
    _src_names = {i.filename for i in src.infolist()}
    _missing_icons = [a for a in LAUNCHER_ICONS if a not in _src_names]
    if _missing_icons:
        raise SystemExit(f"ABORT: launcher icon entries missing in source APK: {_missing_icons}")
    from PIL import Image as _IconImage
    icon_overrides = {}
    with _IconImage.open(APP_ICON_SRC) as _im0:
        _im = _im0.convert("RGBA")
        if _im.size != (1024, 1024):
            raise SystemExit(f"ABORT: icon-source.png must be 1024x1024, got {_im.size}")
        for _arc, _px in LAUNCHER_ICONS.items():
            _buf = io.BytesIO()
            _im.resize((_px, _px), _IconImage.LANCZOS).save(_buf, "PNG", optimize=True)
            icon_overrides[_arc] = _buf.getvalue()
    print(f"Launcher icon: replaced {len(icon_overrides)} density bitmap(s) from {APP_ICON_SRC.name}")
    entries = []  # (arcname, data, compress_type, date_time, external_attr, cd_extra)
    for info in src.infolist():
        name = info.filename
        if name.endswith("/"):
            continue
        if is_signature_entry(name) or name.startswith("assets/"):
            continue
        entries.append((name, icon_overrides.get(name, src.read(name)), info.compress_type, info.date_time, info.external_attr, info.extra))
    for p in asset_files:
        arc = "assets/" + p.relative_to(assets_dir).as_posix()
        ctype = zipfile.ZIP_STORED if arc in STORED_NAMES else zipfile.ZIP_DEFLATED
        entries.append((arc, p.read_bytes(), ctype, (2027, 1, 2, 0, 0, 0), 0o644 << 16, b""))

    with open(tmp_out, "wb") as fp:
        with zipfile.ZipFile(fp, "w") as zf:
            for name, data, ctype, date_time, ext_attr, cd_extra in entries:
                zinfo = zipfile.ZipInfo(name, date_time=date_time)
                zinfo.compress_type = ctype
                zinfo.external_attr = ext_attr
                if ctype == zipfile.ZIP_STORED:
                    zinfo.extra = alignment_extra(fp.tell(), name)
                else:
                    zinfo.extra = cd_extra
                with zf.open(zinfo, mode="w", force_zip64=False) as fh:
                    fh.write(data)
    return {name: cd_extra for name, _, _, _, _, cd_extra in entries}


def fix_central_extras(data: bytes, cd_extras: dict) -> bytes:
    """Rewrite central-directory extra fields (local headers stay untouched)."""
    eocd_off, cd_off, cd_size = find_eocd(data)
    out = bytearray(data[:cd_off])
    pos = cd_off
    while pos < cd_off + cd_size:
        if data[pos:pos + 4] != b"PK\x01\x02":
            raise ValueError("bad central directory signature")
        fnlen, extralen, commentlen = struct.unpack_from("<HHH", data, pos + 28)
        name = data[pos + 46:pos + 46 + fnlen].decode("utf-8")
        comment = data[pos + 46 + fnlen + extralen:pos + 46 + fnlen + extralen + commentlen]
        extra = cd_extras.get(name, b"")
        hdr = bytearray(data[pos:pos + 46])
        struct.pack_into("<HHH", hdr, 28, fnlen, len(extra), commentlen)
        out += hdr + name.encode("utf-8") + extra + comment
        pos += 46 + fnlen + extralen + commentlen
    eocd = bytearray(data[eocd_off:])
    struct.pack_into("<I", eocd, 16, cd_off)
    struct.pack_into("<I", eocd, 12, len(out) - cd_off)
    return bytes(out) + bytes(eocd)


def load_or_create_key() -> tuple[object, object]:
    from cryptography import x509
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import rsa
    from cryptography.x509.oid import NameOID

    SIGN_DIR.mkdir(parents=True, exist_ok=True)
    if KEY_PATH.is_file() and CERT_PATH.is_file():
        key = serialization.load_pem_private_key(KEY_PATH.read_bytes(), password=None)
        cert = x509.load_pem_x509_certificate(CERT_PATH.read_bytes())
        print(f"Reusing signing key from {KEY_PATH}")
        return key, cert

    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    subject = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "AtaVision 8.8 Performance Upgrade")])
    not_before = datetime.now(timezone.utc) - timedelta(days=1)
    cert = (
        x509.CertificateBuilder()
        .subject_name(subject)
        .issuer_name(subject)
        .public_key(key.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(not_before)
        .not_valid_after(not_before + timedelta(days=3650))
        .add_extension(x509.BasicConstraints(ca=False, path_length=None), critical=True)
        .add_extension(
            x509.KeyUsage(
                digital_signature=True, content_commitment=False, key_encipherment=False,
                data_encipherment=False, key_agreement=False, key_cert_sign=False,
                crl_sign=False, encipher_only=False, decipher_only=False,
            ),
            critical=True,
        )
        .add_extension(x509.SubjectKeyIdentifier.from_public_key(key.public_key()), critical=False)
        .sign(key, hashes.SHA256())
    )
    KEY_PATH.write_bytes(key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()))
    CERT_PATH.write_bytes(cert.public_bytes(serialization.Encoding.PEM))
    print(f"Generated new signing key: {KEY_PATH} (keep it safe; git-ignored)")
    return key, cert


def sign_v2(unsigned: bytes, key: object, cert_der: bytes, pubkey_der: bytes) -> bytes:
    from cryptography.hazmat.primitives import hashes
    from cryptography.hazmat.primitives.asymmetric import padding

    eocd_off, cd_off, cd_size = find_eocd(unsigned)
    # Block length does not depend on digest values (fixed RSA-2048 signature).
    dummy_sig_len = 256
    # One digest record per signature algorithm (single signer -> one record):
    # LP( uint32 signature-algorithm ID || LP(digest) ), wrapped in the sequence LP.
    digests_field_len = 4 + sum(4 + 4 + 4 + 32 for _ in range(1))
    certs_field_len = 4 + 4 + len(cert_der)
    signed_data_len = digests_field_len + certs_field_len + 4
    signer_len = (4 + signed_data_len) + (4 + (4 + 4 + 4 + dummy_sig_len)) + (4 + len(pubkey_der))
    block_len = 8 + (8 + 4 + (4 + (4 + signer_len))) + 8 + 16

    eocd_new = bytearray(unsigned[eocd_off:])
    struct.pack_into("<I", eocd_new, 16, cd_off + block_len)
    # apksig digests the EOCD as if its CD offset pointed at the offset where the
    # signing block starts (beforeCentralDir.size() == cd_off here); the EOCD
    # written into the file keeps the real CD offset (cd_off + block_len).
    eocd_for_digest = bytearray(unsigned[eocd_off:])
    struct.pack_into("<I", eocd_for_digest, 16, cd_off)
    sections = [unsigned[:cd_off], unsigned[cd_off:cd_off + cd_size], bytes(eocd_for_digest)]
    # Digest record key is the SIGNATURE algorithm ID (0x0101), per apksig
    # V2SchemeSigner.generateSignerBlock -- not the digest algorithm ID.
    digests = lp(struct.pack("<I", ALG_SIG_RSA_PKCS1_SHA256) + lp(combined_digest(sections)))
    signed_data = lp(digests) + lp(lp(cert_der)) + struct.pack("<I", 0)
    signed_data_field = lp(signed_data)
    # apksig signs the signed-data CONTENT only (no outer length prefix):
    # V2SchemeSigner does signature.update(signer.signedData), and the verifier's
    # getLengthPrefixedSlice strips the field length before signature.update.
    signature = key.sign(signed_data, padding.PKCS1v15(), hashes.SHA256())
    if len(signature) != dummy_sig_len:
        raise SystemExit(f"ABORT: unexpected RSA signature length {len(signature)}")
    signatures_field = lp(lp(struct.pack("<I", ALG_SIG_RSA_PKCS1_SHA256) + lp(signature)))
    signer_field = lp(signed_data_field + signatures_field + lp(pubkey_der))
    pair_value = lp(signer_field)
    pair = struct.pack("<Q", len(pair_value) + 4) + struct.pack("<I", BLOCK_ID_V2) + pair_value
    block = struct.pack("<Q", len(pair) + 8 + 16) + pair + struct.pack("<Q", len(pair) + 8 + 16) + BLOCK_MAGIC
    if len(block) != block_len:
        raise SystemExit(f"ABORT: signing block length mismatch {len(block)} != {block_len}")
    return unsigned[:cd_off] + block + unsigned[cd_off:eocd_off] + bytes(eocd_new)


class Reader:
    def __init__(self, data: bytes):
        self.d = data
        self.i = 0

    def u32(self) -> int:
        v = struct.unpack_from("<I", self.d, self.i)[0]
        self.i += 4
        return v

    def lp(self) -> bytes:
        n = self.u32()
        v = self.d[self.i:self.i + n]
        if len(v) != n:
            raise ValueError("truncated length-prefixed field")
        self.i += n
        return v

    def lp_raw(self) -> bytes:
        start = self.i
        self.lp()
        return self.d[start:self.i]


def verify_apk(path: Path) -> bool:
    from cryptography import x509
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import padding

    data = path.read_bytes()
    eocd_off, cd_off, cd_size = find_eocd(data)
    # The signing block sits immediately before the Central Directory:
    # [block][size2: uint64][magic: 16 bytes][CD][EOCD].
    footer = data[cd_off - 24:cd_off]
    size2, magic = struct.unpack_from("<Q", footer)[0], footer[8:]
    if magic != BLOCK_MAGIC:
        print("FAIL  APK Sig Block 42 magic missing")
        return False
    block_start = cd_off - size2 - 8
    if struct.unpack_from("<Q", data, block_start)[0] != size2:
        print("FAIL  signing block size fields disagree")
        return False
    pairs = Reader(data[block_start + 8:cd_off - 24])
    v2_value = None
    while pairs.i < len(pairs.d):
        plen = struct.unpack_from("<Q", pairs.d, pairs.i)[0]
        pid = struct.unpack_from("<I", pairs.d, pairs.i + 8)[0]
        if pid == BLOCK_ID_V2:
            v2_value = pairs.d[pairs.i + 12:pairs.i + 8 + plen]
        pairs.i += 8 + plen
    if v2_value is None:
        print("FAIL  no v2 signature pair")
        return False

    signers = Reader(v2_value)
    # signers content is one length-prefixed signer; unwrap it, then read fields.
    signer = Reader(Reader(signers.lp()).lp())
    signed_data_field = signer.lp_raw()
    signed_data = Reader(signed_data_field[4:])
    digest_list = []
    digests_reader = Reader(signed_data.lp())
    while digests_reader.i < len(digests_reader.d):
        rec = Reader(digests_reader.lp())
        alg = rec.u32()
        # Record key is the signature algorithm ID (apksig V2SchemeVerifier).
        if alg != ALG_SIG_RSA_PKCS1_SHA256:
            print(f"FAIL  unsupported signature algorithm in digest record {alg:#x}")
            return False
        digest_list.append(rec.lp())
    certs_reader = Reader(signed_data.lp())
    cert_der = certs_reader.lp()
    sigs_reader = Reader(signer.lp())
    sig_rec = Reader(sigs_reader.lp())
    sig_alg = sig_rec.u32()
    signature = sig_rec.lp()
    pubkey_der = signer.lp()

    # apksig verifies section 3 over the EOCD with its CD offset rewritten to
    # the signing block offset (V2SchemeVerifier: beforeApkSigningBlock.size()).
    eocd_for_digest = bytearray(data[eocd_off:])
    struct.pack_into("<I", eocd_for_digest, 16, block_start)
    sections = [data[:block_start], data[cd_off:cd_off + cd_size], bytes(eocd_for_digest)]
    ok = True
    if len(digest_list) != 1:
        print(f"FAIL  expected 1 combined digest record, found {len(digest_list)}")
        ok = False
    elif combined_digest(sections) != digest_list[0]:
        print("FAIL  combined content digest mismatch")
        ok = False
    if sig_alg != ALG_SIG_RSA_PKCS1_SHA256:
        print(f"FAIL  unsupported signature algorithm {sig_alg:#x}")
        ok = False
    pubkey = serialization.load_der_public_key(pubkey_der)
    try:
        # Signed-data content only (strip the outer length prefix), per apksig.
        pubkey.verify(signature, signed_data_field[4:], padding.PKCS1v15(), hashes.SHA256())
    except Exception as exc:
        print(f"FAIL  signature verification: {exc}")
        ok = False
    cert = x509.load_der_x509_certificate(cert_der)
    cert_spki = cert.public_key().public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo)
    if cert_spki != pubkey_der:
        print("FAIL  certificate public key != signer public key")
        ok = False
    fingerprint = ":".join(f"{b:02X}" for b in hashlib.sha256(cert_der).digest())
    print(f"Signature algorithm: {sig_alg:#x}; certificate SHA-256: {fingerprint}")
    print("VERIFY PASS" if ok else "VERIFY FAIL")
    return ok


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--apk", type=Path, default=DEFAULT_APK)
    ap.add_argument("--assets", type=Path, default=DEFAULT_ASSETS)
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT)
    ap.add_argument("--verify", type=Path, default=None)
    args = ap.parse_args()

    if args.verify:
        return 0 if verify_apk(args.verify) else 1
    if not args.apk.is_file():
        print(f"Missing {args.apk}\nDownload AtaVision-8.8.apk from Google Drive into google_drive/ first.", file=sys.stderr)
        return 2
    if not (args.assets / "index.html").is_file():
        print(f"Missing {args.assets}/index.html; run build-upgrade.py first.", file=sys.stderr)
        return 2

    key, cert = load_or_create_key()
    from cryptography.hazmat.primitives import serialization

    cert_der = cert.public_bytes(serialization.Encoding.DER)
    pubkey_der = key.public_key().public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo)

    tmp = args.out.with_suffix(".unsigned.tmp.apk")
    tmp.parent.mkdir(parents=True, exist_ok=True)
    cd_extras = build_unsigned(args.apk, args.assets, tmp)
    signed = sign_v2(fix_central_extras(tmp.read_bytes(), cd_extras), key, cert_der, pubkey_der)
    args.out.write_bytes(signed)
    tmp.unlink(missing_ok=True)
    print(f"APK written: {args.out} ({len(signed):,} bytes, SHA-256 {sha256_hex(signed)})")

    with zipfile.ZipFile(args.out) as zf:
        bad = zf.testzip()
        idx_entry = zf.read("assets/index.html")
        src_idx = (args.assets / "index.html").read_bytes()
        art_count = sum(1 for n in zf.namelist() if n.startswith("assets/art/") and n.endswith(".webp"))
        preview_count = sum(1 for n in zf.namelist() if "preview" in n)
        print(f"Entries: {len(zf.namelist())}; art WebP: {art_count}; preview leftovers: {preview_count}")
        assert bad is None, f"corrupt entry: {bad}"
        assert idx_entry == src_idx, "index.html in APK != app-8.8/assets/index.html"
        assert preview_count == 0
    return 0 if verify_apk(args.out) else 1


if __name__ == "__main__":
    raise SystemExit(main())
