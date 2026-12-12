import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ARCHIVE_BYTES, ARCHIVE_SHA256, fa } from "../data";
import { tr } from "../utils/i18n";

type Verification =
  | { status: "idle" | "checking" | "verified" | "unsupported" | "read-error" }
  | { status: "wrong-size"; actualSize: number }
  | { status: "mismatch"; actualHash: string };

const resultStyles: Record<Verification["status"], string> = {
  idle: "muted",
  checking: "text-brand-600 dark:text-brand-300",
  verified: "text-accent-700 dark:text-accent-300",
  unsupported: "text-brand-600 dark:text-accent-300",
  "read-error": "text-brand-600 dark:text-brand-300",
  "wrong-size": "text-brand-600 dark:text-brand-300",
  mismatch: "text-brand-600 dark:text-brand-300",
};

export default function ArchiveVerifier() {
  const [result, setResult] = useState<Verification>({ status: "idle" });
  const attempt = useRef(0);

  useEffect(() => () => { attempt.current += 1; }, []);

  const verify = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    const currentAttempt = ++attempt.current;
    const update = (next: Verification) => {
      if (attempt.current === currentAttempt) setResult(next);
    };

    if (file.size !== ARCHIVE_BYTES) {
      update({ status: "wrong-size", actualSize: file.size });
      return;
    }
    if (!window.isSecureContext || !window.crypto?.subtle) {
      update({ status: "unsupported" });
      return;
    }

    update({ status: "checking" });
    try {
      const bytes = await file.arrayBuffer();
      const digest = await window.crypto.subtle.digest("SHA-256", bytes);
      const actualHash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
      update(actualHash === ARCHIVE_SHA256 ? { status: "verified" } : { status: "mismatch", actualHash });
    } catch {
      update({ status: "read-error" });
    }
  };

  const message = (() => {
    switch (result.status) {
      case "idle": return tr("بررسی اختیاری روی همین دستگاه انجام می‌شود؛ فایلی بارگذاری یا ارسال نمی‌شود.", "Optional verification runs on this device; the file is never uploaded or sent.");
      case "checking": return tr("در حال محاسبهٔ SHA-256 روی دستگاه…", "Computing SHA-256 locally…");
      case "verified": return tr("تأیید شد: اندازه و SHA-256 با ZIP رسمی این انتشار مطابقت دارد.", "Verified: size and SHA-256 match this release's official ZIP.");
      case "wrong-size": return tr(`اندازه مطابقت ندارد؛ انتظار ${fa(ARCHIVE_BYTES, 0)} بایت بود، فایل انتخابی ${fa(result.actualSize, 0)} بایت است.`, `Size mismatch: expected ${fa(ARCHIVE_BYTES, 0)} bytes; the selected file is ${fa(result.actualSize, 0)} bytes.`);
      case "mismatch": return tr("SHA-256 مطابقت ندارد؛ این فایل با انتشار رسمیِ تأییدشده یکی نیست. آن را نسخهٔ رسمی تلقی نکن.", "SHA-256 mismatch: this file does not match the verified release. Do not treat it as the official package.");
      case "unsupported": return tr("Web Crypto در این محیط امن در دسترس نیست؛ صفحه را از طریق HTTPS باز کن و دوباره تلاش کن.", "Web Crypto is unavailable in this secure context. Open the site over HTTPS and try again.");
      case "read-error": return tr("خواندن فایل ناموفق بود؛ دوباره انتخابش کن یا اندازه و SHA-256 را دستی بررسی کن.", "The file could not be read. Select it again or compare its size and SHA-256 manually.");
    }
  })();

  return (
    <div className="mt-4 border-t pt-4 hairline">
      <label htmlFor="official-zip-verifier" className="block text-xs font-bold">
        {tr("بررسی ZIP دریافت‌شده روی دستگاه", "Verify a downloaded ZIP on this device")}
      </label>
      <input
        id="official-zip-verifier"
        type="file"
        accept=".zip,application/zip"
        onChange={verify}
        aria-describedby="zip-verification-result"
        className="mt-2 block w-full cursor-pointer rounded-lg text-xs file:me-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand-500/10 file:px-3 file:py-2 file:font-bold file:text-brand-600 hover:file:bg-brand-500/20 dark:file:text-accent-300"
      />
      <p id="zip-verification-result" role="status" aria-live="polite" aria-atomic="true" aria-busy={result.status === "checking"} className={`mt-2 text-xs leading-6 ${resultStyles[result.status]}`}>
        {message}
        {result.status === "mismatch" && <code className="mt-1 block break-all font-mono" dir="ltr">{result.actualHash}</code>}
      </p>
    </div>
  );
}
