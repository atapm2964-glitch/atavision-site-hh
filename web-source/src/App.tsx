import { useEffect, useMemo, useRef, useState } from 'react';
import { faDigits, platforms, VERSION } from './data';

type Chapter = {
  grade: 'دهم' | 'یازدهم' | 'دوازدهم';
  track: 'علوم تجربی' | 'ریاضی‌فیزیک';
  number: string;
  title: string;
  topic: string;
};

const chapters: Chapter[] = [
  { grade: 'دهم', track: 'علوم تجربی', number: '۰۱', title: 'فیزیک و اندازه‌گیری', topic: 'دانش بنیادی · مدل‌سازی در فیزیک' },
  { grade: 'دهم', track: 'علوم تجربی', number: '۰۲', title: 'ویژگی‌های فیزیکی مواد', topic: 'حالت‌های ماده · نیروهای بین‌مولکولی' },
  { grade: 'دهم', track: 'علوم تجربی', number: '۰۳', title: 'کار، انرژی و توان', topic: 'انرژی جنبشی · کار نیروی ثابت' },
  { grade: 'دهم', track: 'علوم تجربی', number: '۰۴', title: 'دما و گرما', topic: 'دما و دماسنجی · انبساط گرمایی' },
  { grade: 'دهم', track: 'ریاضی‌فیزیک', number: '۰۱', title: 'فیزیک و اندازه‌گیری', topic: 'اندازه‌گیری و کمیت‌های فیزیکی · SI' },
  { grade: 'دهم', track: 'ریاضی‌فیزیک', number: '۰۲', title: 'ویژگی‌های فیزیکی مواد', topic: 'حالت‌های ماده · نیروهای بین‌مولکولی' },
  { grade: 'دهم', track: 'ریاضی‌فیزیک', number: '۰۳', title: 'کار، انرژی و توان', topic: 'انرژی جنبشی · کار نیروی ثابت' },
  { grade: 'دهم', track: 'ریاضی‌فیزیک', number: '۰۴', title: 'دما و گرما', topic: 'دما و دماسنجی · انبساط گرمایی' },
  { grade: 'دهم', track: 'ریاضی‌فیزیک', number: '۰۵', title: 'ترمودینامیک', topic: 'معادلهٔ حالت · تبادل انرژی' },
  { grade: 'یازدهم', track: 'علوم تجربی', number: '۰۱', title: 'الکتریسیتهٔ ساکن', topic: 'بار الکتریکی · قانون کولن' },
  { grade: 'یازدهم', track: 'علوم تجربی', number: '۰۲', title: 'جریان الکتریکی و مدارهای جریان مستقیم', topic: 'جریان و قانون اهم · مقاومت ویژه' },
  { grade: 'یازدهم', track: 'علوم تجربی', number: '۰۳', title: 'مغناطیس و القای الکترومغناطیسی', topic: 'میدان و نیروی مغناطیسی · میدان جریان' },
  { grade: 'یازدهم', track: 'ریاضی‌فیزیک', number: '۰۱', title: 'الکتریسیتهٔ ساکن', topic: 'بار الکتریکی · قانون کولن' },
  { grade: 'یازدهم', track: 'ریاضی‌فیزیک', number: '۰۲', title: 'جریان الکتریکی و مدارهای جریان مستقیم', topic: 'جریان الکتریکی · مقاومت و قانون اهم' },
  { grade: 'یازدهم', track: 'ریاضی‌فیزیک', number: '۰۳', title: 'مغناطیس', topic: 'میدان مغناطیسی · نیروی مغناطیسی بر ذرهٔ باردار' },
  { grade: 'یازدهم', track: 'ریاضی‌فیزیک', number: '۰۴', title: 'القای الکترومغناطیسی و جریان متناوب', topic: 'القای الکترومغناطیسی · قانون فاراده' },
  { grade: 'دوازدهم', track: 'علوم تجربی', number: '۰۱', title: 'حرکت بر خط راست', topic: 'شناخت حرکت · مکان و جابه‌جایی' },
  { grade: 'دوازدهم', track: 'علوم تجربی', number: '۰۲', title: 'دینامیک', topic: 'قوانین حرکت نیوتون · نیروهای ویژه و اصطکاک' },
  { grade: 'دوازدهم', track: 'علوم تجربی', number: '۰۳', title: 'نوسان و امواج', topic: 'نوسان دوره‌ای · حرکت هماهنگ ساده و انرژی آن' },
  { grade: 'دوازدهم', track: 'علوم تجربی', number: '۰۴', title: 'آشنایی با فیزیک اتمی و هسته‌ای', topic: 'فوتون و اثر فوتوالکتریک · طیف خطی و مدل بور' },
  { grade: 'دوازدهم', track: 'ریاضی‌فیزیک', number: '۰۱', title: 'حرکت بر خط راست', topic: 'شناخت حرکت · حرکت با سرعت ثابت' },
  { grade: 'دوازدهم', track: 'ریاضی‌فیزیک', number: '۰۲', title: 'دینامیک و حرکت دایره‌ای', topic: 'قوانین حرکت نیوتون · نیروهای خاص' },
  { grade: 'دوازدهم', track: 'ریاضی‌فیزیک', number: '۰۳', title: 'نوسان و موج', topic: 'نوسان دوره‌ای · حرکت هماهنگ ساده' },
  { grade: 'دوازدهم', track: 'ریاضی‌فیزیک', number: '۰۴', title: 'برهم‌کنش‌های موج', topic: 'بازتاب موج · شکست موج' },
  { grade: 'دوازدهم', track: 'ریاضی‌فیزیک', number: '۰۵', title: 'آشنایی با فیزیک اتمی', topic: 'مدل اتمی بور · طیف اتم هیدروژن' },
  { grade: 'دوازدهم', track: 'ریاضی‌فیزیک', number: '۰۶', title: 'آشنایی با فیزیک هسته‌ای', topic: 'ساختار هسته · واپاشی‌های رادیواکتیو' },
];

const navItems: { label: string; href: string; lang?: string }[] = [
  { label: 'فصل‌ها', href: '#chapters' },
  { label: 'آزمایشگاه', href: '#lab' },
  { label: 'اطلس ۱۶K', href: '#atlas' },
  { label: 'درباره', href: '#about' },
  { label: 'English', href: '/en/', lang: 'en' },
];

function useTypewriter(text: string, speed = 38, startDelay = 600) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayed(text);
      setDone(true);
      return;
    }

    const chars = Array.from(text);
    let index = 0;
    let interval: number | undefined;
    const startTimer = window.setTimeout(() => {
      interval = window.setInterval(() => {
        index += 1;
        setDisplayed(chars.slice(0, index).join(''));
        if (index >= chars.length) {
          if (interval !== undefined) window.clearInterval(interval);
          setDone(true);
        }
      }, speed);
    }, startDelay);

    return () => {
      window.clearTimeout(startTimer);
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, [text, speed, startDelay]);

  return { displayed, done };
}

function BackgroundVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const previousX = useRef<number | null>(null);
  const targetTime = useRef(0);
  const seeking = useRef(false);

  const seekToTarget = () => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0 || seeking.current) return;
    const target = Math.max(0, Math.min(video.duration, targetTime.current));
    if (Math.abs(video.currentTime - target) < 0.035) return;
    seeking.current = true;
    try {
      video.currentTime = target;
    } catch {
      seeking.current = false;
    }
  };

  const handleSeeked = () => {
    seeking.current = false;
    const video = videoRef.current;
    if (!video) return;
    const target = Math.max(0, Math.min(video.duration || 0, targetTime.current));
    if (Math.abs(video.currentTime - target) >= 0.035) seekToTarget();
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const handleMouseMove = (event: MouseEvent) => {
      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) {
        previousX.current = event.clientX;
        return;
      }
      if (previousX.current === null) {
        previousX.current = event.clientX;
        return;
      }
      const delta = event.clientX - previousX.current;
      previousX.current = event.clientX;
      targetTime.current = Math.max(
        0,
        Math.min(video.duration, targetTime.current + (delta / Math.max(window.innerWidth, 1)) * 0.8 * video.duration),
      );
      seekToTarget();
    };

    const resetPointer = () => {
      previousX.current = null;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('blur', resetPointer);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('blur', resetPointer);
    };
  }, []);

  return (
    <>
      <video
        ref={videoRef}
        className="ambient-video"
        muted
        playsInline
        preload="auto"
        onLoadedMetadata={() => {
          targetTime.current = 0;
          seekToTarget();
        }}
        onSeeked={handleSeeked}
        aria-hidden="true"
      >
        <source
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260826_041744_63efcd78-bf7d-4039-99e2-2461e8a61903.mp4"
          type="video/mp4"
        />
      </video>
      <div className="video-scrim" aria-hidden="true" />
    </>
  );
}

function CopyLinkPill() {
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText('https://atavision.ir');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button className="pill pill-outline" type="button" onClick={copyLink} aria-label="کپی پیوند عطاویژن">
      <span>{copied ? 'پیوند کپی شد' : 'اشتراک‌گذاری عطاویژن'}</span>
      <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" fill="none">
        <rect x="5.1" y="2.1" width="8.1" height="9.8" rx="1.3" stroke="currentColor" strokeWidth="1.2" />
        <path d="M10.9 12.2v1.1c0 .7-.5 1.2-1.2 1.2H3.2c-.7 0-1.2-.5-1.2-1.2V5.3c0-.7.5-1.2 1.2-1.2h1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </button>
  );
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen);
    return () => document.body.classList.remove('menu-open');
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="عطاویژن، صفحهٔ اصلی" onClick={closeMenu}>
          <span className="brand-name">AtaVision</span>
          <span className="brand-mark" aria-hidden="true">✳︎</span>
        </a>

        <nav className="desktop-nav" aria-label="ناوبری اصلی">
          {navItems.map((item, index) => (
            <span className="nav-item-wrap" key={item.href}>
              <a href={item.href} lang={item.lang} hrefLang={item.lang}>{item.label}</a>
              {index < navItems.length - 1 && <span className="nav-comma">،</span>}
            </span>
          ))}
        </nav>

        <a className="header-cta" href="#chapters">شروع کاوش <span aria-hidden="true">↗</span></a>

        <button
          className={`menu-toggle ${menuOpen ? 'is-open' : ''}`}
          type="button"
          aria-label={menuOpen ? 'بستن فهرست' : 'بازکردن فهرست'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      <div className={`mobile-overlay ${menuOpen ? 'is-open' : ''}`} aria-hidden={!menuOpen}>
        <nav className="mobile-nav" aria-label="ناوبری موبایل">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} lang={item.lang} hrefLang={item.lang} tabIndex={menuOpen ? 0 : -1} onClick={closeMenu}>{item.label}</a>
          ))}
          <a className="mobile-cta" href="#chapters" tabIndex={menuOpen ? 0 : -1} onClick={closeMenu}>شروع کاوش ↗</a>
        </nav>
      </div>
    </>
  );
}

function Hero() {
  const { displayed, done } = useTypewriter(
    'فرمول‌ها را فقط حفظ نکن؛ آزمایش کن، تغییر بده و نتیجه را با چشم خودت ببین.',
  );
  const [actionsVisible, setActionsVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setActionsVisible(true), 400);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <div className="intro-blur" aria-hidden="true">
          <span>سلام، به عطاویژن خوش آمدی،</span>
          <span>استودیوی تعاملی یادگیری فیزیک</span>
        </div>
        <h1 className="hero-title"><span className="sr-only">فیزیک دهم تا دوازدهم: </span>فیزیک را از حفظ‌کردن، <span>به کشف‌کردن</span> تبدیل کن.</h1>
        <p className="type-line" aria-live="polite">
          {displayed}
          {!done && <span className="type-cursor" aria-hidden="true" />}
        </p>
        <div className={`hero-actions ${actionsVisible ? 'is-visible' : ''}`}>
          <div className="pill-row">
            <a className="pill pill-solid" href="#chapters">کشف فصل‌ها</a>
            <a className="pill pill-solid" href="#lab">ورود به آزمایشگاه</a>
            <a className="pill pill-solid" href="#atlas">دیدن اطلس تصویری</a>
            <a className="pill pill-solid" href="#offline">نسخهٔ آفلاین</a>
          </div>
          <CopyLinkPill />
        </div>
      </div>
      <a className="scroll-hint" href="#overview" aria-label="رفتن به ادامهٔ صفحه">
        <span>پایین برو و کشف کن</span>
        <span className="scroll-arrow" aria-hidden="true">↓</span>
      </a>
      <div className="hero-index" aria-hidden="true"><span>ATAVISION / 01</span><span>PHYSICS, MADE VISIBLE</span></div>
    </section>
  );
}

function Overview() {
  return (
    <section className="overview section-shell" id="overview">
      <div className="eyebrow"><span className="eyebrow-dot" /> یادگیری، در حرکت</div>
      <div className="overview-grid">
        <h2>اینجا، فیزیک<br /><em>زنده می‌شود.</em></h2>
        <div className="overview-copy">
          <p>از یک سؤال ساده شروع کن؛ با تصویر، آزمایش و مدل‌سازی جلو برو و مفهوم را خودت کشف کن.</p>
          <a className="text-link" href="#chapters">مسیرهای یادگیری را ببین <span>↗</span></a>
        </div>
      </div>
      <div className="stat-grid">
        <div className="stat-card"><strong>۲۶</strong><span>فصل تعاملی</span><small>پایه‌های دهم تا دوازدهم</small></div>
        <div className="stat-card"><strong>۸۸</strong><span>تصویر علمی</span><small>اطلس تصویری با جزئیات بالا</small></div>
        <div className="stat-card"><strong>۰۲</strong><span>مسیر آموزشی</span><small>علوم تجربی و ریاضی‌فیزیک</small></div>
        <div className="stat-card"><strong>∞</strong><span>امکان کاوش</span><small>بدون ثبت‌نام و اشتراک</small></div>
      </div>
    </section>
  );
}

function Chapters() {
  const [query, setQuery] = useState('');
  const [track, setTrack] = useState<'همه' | Chapter['track']>('همه');
  const [grade, setGrade] = useState<'همه' | Chapter['grade']>('همه');

  const filtered = useMemo(() => chapters.filter((chapter) => {
    const matchesText = `${chapter.title} ${chapter.topic} ${chapter.grade}`.toLowerCase().includes(query.trim().toLowerCase());
    const matchesTrack = track === 'همه' || chapter.track === track;
    const matchesGrade = grade === 'همه' || chapter.grade === grade;
    return matchesText && matchesTrack && matchesGrade;
  }), [query, track, grade]);

  return (
    <section className="section-shell chapters-section" id="chapters">
      <div className="section-heading">
        <div><div className="eyebrow">۰۱ / نقشهٔ یادگیری</div><h2>فصلی که دنبالش هستی، <em>اینجاست.</em></h2></div>
        <p>۲۶ فصل هر دو رشته را جست‌وجو کن و مسیر مناسب خودت را پیدا کن.</p>
      </div>
      <div className="chapter-tools">
        <label className="search-box">
          <span aria-hidden="true">⌕</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جست‌وجوی فصل یا مفهوم..." aria-label="جست‌وجوی فصل یا مفهوم" />
          {query && <button type="button" onClick={() => setQuery('')} aria-label="پاک‌کردن جست‌وجو">×</button>}
        </label>
        <div className="filter-group" aria-label="فیلتر رشته">
          {(['همه', 'علوم تجربی', 'ریاضی‌فیزیک'] as const).map((value) => (
            <button key={value} type="button" className={track === value ? 'filter-chip active' : 'filter-chip'} onClick={() => setTrack(value)}>{value}</button>
          ))}
        </div>
        <div className="filter-group grade-filter" aria-label="فیلتر پایه">
          {(['همه', 'دهم', 'یازدهم', 'دوازدهم'] as const).map((value) => (
            <button key={value} type="button" className={grade === value ? 'filter-chip active' : 'filter-chip'} onClick={() => setGrade(value)}>{value === 'همه' ? 'همهٔ پایه‌ها' : value}</button>
          ))}
        </div>
      </div>
      <div className="chapter-result-line"><span>{filtered.length.toLocaleString('fa-IR')} مسیر پیدا شد</span><span>CHAPTER INDEX / 26</span></div>
      <div className="chapter-grid">
        {filtered.map((chapter, index) => (
          <article className="chapter-card" key={`${chapter.grade}-${chapter.track}-${chapter.number}-${chapter.title}`}>
            <div className="chapter-card-top"><span>{chapter.grade} · {chapter.track}</span><span>{String(index + 1).padStart(2, '0')}</span></div>
            <h3>{chapter.title}</h3>
            <p>{chapter.topic}</p>
            <a href="#lab" className="chapter-link">رفتن به آزمایشگاه <span>↗</span></a>
          </article>
        ))}
        {filtered.length === 0 && <div className="empty-state"><strong>مسیر موردنظر پیدا نشد.</strong><span>نام فصل، پایه یا رشته را تغییر بده.</span><button type="button" onClick={() => { setQuery(''); setTrack('همه'); setGrade('همه'); }}>نمایش همهٔ فصل‌ها</button></div>}
      </div>
    </section>
  );
}

function Lab() {
  const [mass, setMass] = useState(2);
  const [acceleration, setAcceleration] = useState(5);
  const force = mass * acceleration;

  const [chargeA, setChargeA] = useState(4);
  const [chargeB, setChargeB] = useState(1);
  const [distance, setDistance] = useState(0.1);
  const coulombForce = (9e9 * Math.abs(chargeA * 1e-6 * chargeB * 1e-6)) / Math.max(distance * distance, 0.0001);
  const attraction = chargeA * chargeB < 0;

  return (
    <section className="section-shell lab-section" id="lab">
      <div className="section-heading">
        <div><div className="eyebrow">۰۲ / آزمایشگاه زنده</div><h2>فرمول را تغییر بده؛<br /><em>نتیجه را ببین.</em></h2></div>
        <p>مقدارها را جابه‌جا کن و ببین رابطه‌های فیزیکی چطور پاسخ می‌دهند.</p>
      </div>
      <div className="lab-grid">
        <article className="experiment-card">
          <div className="experiment-meta"><span>EXPERIMENT / 01</span><span>Σ</span></div>
          <h3>نیرو را مقایسه کن.</h3>
          <p>جرم و شتاب را تغییر بده؛ قانون دوم نیوتون مقدار نیرو را محاسبه می‌کند.</p>
          <div className="formula">F = m × a</div>
          <div className="range-row"><label htmlFor="mass">جرم</label><output>{mass} kg</output></div>
          <input id="mass" className="range-input" type="range" min="1" max="20" step="1" value={mass} onChange={(event) => setMass(Number(event.target.value))} />
          <div className="range-row"><label htmlFor="acceleration">شتاب</label><output>{acceleration} m/s²</output></div>
          <input id="acceleration" className="range-input" type="range" min="1" max="15" step="1" value={acceleration} onChange={(event) => setAcceleration(Number(event.target.value))} />
          <div className="result-panel"><span>نیروی محاسبه‌شده</span><strong>{force.toLocaleString('fa-IR')} <small>N</small></strong></div>
        </article>
        <article className="experiment-card experiment-card-light">
          <div className="experiment-meta"><span>EXPERIMENT / 02</span><span>⚡</span></div>
          <h3>بارها را به حرکت درآور.</h3>
          <p>بارها و فاصله را عوض کن؛ قانون کولن اندازه و نوع برهم‌کنش را نشان می‌دهد.</p>
          <div className="charge-visual"><span className={chargeA < 0 ? 'charge negative' : 'charge'}>{chargeA > 0 ? '+' : ''}{chargeA} μC</span><span className="charge-line" /><span className={chargeB < 0 ? 'charge negative' : 'charge'}>{chargeB > 0 ? '+' : ''}{chargeB} μC</span></div>
          <div className="range-row"><label htmlFor="charge-a">بار اول</label><output>{chargeA} μC</output></div>
          <input id="charge-a" className="range-input" type="range" min="-8" max="8" step="1" value={chargeA} onChange={(event) => setChargeA(Number(event.target.value))} />
          <div className="range-row"><label htmlFor="charge-b">بار دوم</label><output>{chargeB} μC</output></div>
          <input id="charge-b" className="range-input" type="range" min="-8" max="8" step="1" value={chargeB} onChange={(event) => setChargeB(Number(event.target.value))} />
          <div className="range-row"><label htmlFor="distance">فاصله</label><output>{distance.toFixed(2)} m</output></div>
          <input id="distance" className="range-input" type="range" min="0.05" max="0.5" step="0.01" value={distance} onChange={(event) => setDistance(Number(event.target.value))} />
          <div className="result-panel"><span>{attraction ? 'جاذبه' : 'دافعه'} · اندازهٔ نیرو</span><strong>{coulombForce.toLocaleString('fa-IR', { maximumFractionDigits: 2 })} <small>N</small></strong></div>
          <small className="model-note">مدل بارهای نقطه‌ای در خلأ · k = ۹ × ۱۰⁹ N·m²/C²</small>
        </article>
      </div>
    </section>
  );
}

function Atlas() {
  return (
    <section className="section-shell atlas-section" id="atlas">
      <div className="section-heading">
        <div><div className="eyebrow">۰۳ / اطلس علمی عطاویژن</div><h2>گاهی یک تصویر،<br /><em>از صد فرمول جلوتر است.</em></h2></div>
        <p>مفهوم‌های فیزیک را از زاویه‌ای تازه ببین؛ تصویر، نقطهٔ شروع یک پرسش است.</p>
      </div>
      <div className="atlas-grid">
        <article className="atlas-tile tile-prism"><div className="tile-caption"><span>LIGHT / 01</span><strong>شکست نور</strong></div><div className="prism-shape" aria-hidden="true" /><div className="light-beam" aria-hidden="true" /></article>
        <article className="atlas-tile tile-wave"><div className="tile-caption"><span>WAVE / 02</span><strong>رفتار موج</strong></div><div className="wave-rings" aria-hidden="true" /></article>
        <article className="atlas-tile tile-field"><div className="tile-caption"><span>FIELD / 03</span><strong>میدان مغناطیسی</strong></div><div className="field-lines" aria-hidden="true"><i /><i /><i /><i /><i /></div></article>
        <article className="atlas-tile tile-orbit"><div className="tile-caption"><span>ORBIT / 04</span><strong>حرکت مداری</strong></div><div className="orbit-scene" aria-hidden="true"><i /><b /></div></article>
      </div>
      <p className="atlas-footnote">این چهار قاب، نمایش گرافیکیِ نمونه برای این پوسته‌اند؛ گالری اصلی ۸۸ تصویر عطاویژن باید از دارایی‌های نسخهٔ فعلی سایت به این بخش متصل شود.</p>
    </section>
  );
}

function Offline() {
  return (
    <section className="offline-section section-shell" id="offline">
      <div className="offline-panel">
        <div className="offline-copy">
          <div className="eyebrow">۰۴ / همراهت در هر جا</div>
          <h2>فیزیک را<br /><em>با خودت ببر.</em></h2>
          <p>نسخهٔ HTML، همین صفحهٔ معرفی را ذخیره می‌کند؛ فایل کامل برنامه و آرشیو ۸۸ تصویر در آن نیست. برای محتوای آموزشی، بستهٔ مناسب دستگاهت را دریافت کن.</p>
          <div className="offline-tags"><span>نسخهٔ {faDigits(VERSION)}</span><span>بدون ثبت‌نام</span><span>دو رشتهٔ تحصیلی</span></div>
        </div>
        <div className="offline-art" aria-hidden="true"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-core">AV<span>✳</span></div><div className="art-caption">COMPACT<br />LEARNING SYSTEM</div></div>
      </div>
      <div className="release-heading" id="downloads">
        <div className="eyebrow">دریافت نسخهٔ {faDigits(VERSION)}</div>
        <p>پیوندهای مستقیم به بسته‌های تأییدشدهٔ عطاویژن؛ پیش از نصب APK از داده‌ها پشتیبان بگیر.</p>
      </div>
      <div className="release-platform-grid">
        {platforms.map((platform) => (
          <article className="release-platform" key={platform.key}>
            <div className="release-platform-top"><span>{platform.tag}</span><h3>{platform.title}</h3></div>
            <p>{platform.desc}</p>
            <div className="release-actions">
              {platform.actions.map((action) => (
                <a
                  key={action.release}
                  href={action.href}
                  data-release={action.release}
                  download={action.download}
                  target={action.external ? '_blank' : undefined}
                  rel={action.external ? 'noreferrer noopener' : undefined}
                  className="pill pill-solid release-link"
                >
                  {action.label}<span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
          </article>
        ))}
      </div>
      <p className="integration-note">محتوای آموزشی پس از دریافت فایل‌های لازم آفلاین اجرا می‌شود؛ فهرست کتاب‌های درسی به اینترنت نیاز دارد. این صفحه فایل ZIP کامل برنامه یا تصاویر اصلی را میزبانی نمی‌کند.</p>
    </section>
  );
}

function About() {
  return (
    <section className="about-section section-shell" id="about">
      <div className="about-top"><div className="eyebrow">۰۵ / پشت این دنیا</div><span>MADE TO UNDERSTAND.</span></div>
      <h2>فیزیک برای فهمیدن است؛<br /><em>نه فقط حفظ‌کردن.</em></h2>
      <div className="about-bottom"><p>عطاویژن فضایی برای دیدن، آزمایش‌کردن و پرسیدن است؛ تجربه‌ای برای نزدیک‌تر شدن به معنای واقعی پدیده‌های فیزیکی.</p><div className="creator-credit"><span>طراح و توسعه‌دهنده</span><strong>عطا حسین پور معتمد</strong></div></div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer section-shell">
      <a className="footer-brand" href="#home">AtaVision <span>✳︎</span></a>
      <p>از یک سؤال، تا یک کشف. فیزیک را به شیوهٔ خودت تجربه کن.</p>
      <div className="footer-links"><a href="#chapters">فصل‌ها</a><a href="#lab">آزمایشگاه</a><a href="#atlas">اطلس تصویری</a><a href="/en/" lang="en" hrefLang="en">English</a><a href="#home">بازگشت به بالا ↑</a></div>
      <div className="footer-legal"><span>© ۲۰۲۶ عطاویژن</span><span>ساخته‌شده برای کشف، نه فقط حفظ.</span></div>
    </footer>
  );
}

export default function App() {
  return (
    <main>
      <a className="skip-link" href="#home">پرش به محتوای اصلی</a>
      <BackgroundVideo />
      <Header />
      <Hero />
      <Overview />
      <Chapters />
      <Lab />
      <Atlas />
      <Offline />
      <About />
      <Footer />
    </main>
  );
}
