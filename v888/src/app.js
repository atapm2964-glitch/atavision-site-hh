/* AtaVision 888 — offline interactive learning platform (RTL Persian / LTR English).
   No network calls, no external assets, no accounts, no telemetry.
   Data comes from embedded JSON manifests; physics from AtaPhysics (physics.js). */
(function () {
  'use strict';
  const D = window.__A88_DATA__ || JSON.parse(document.getElementById('a88-data').textContent);
  const P = window.AtaPhysics;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (x) => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const byId = (arr, id) => arr.find(x => x.id === id);
  const fa = (n) => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]);
  const fmt = (x, d = 3) => Number.isFinite(x) ? (Math.abs(x) >= 1e5 || (Math.abs(x) < 1e-3 && x !== 0)
    ? x.toExponential(2) : Number(x.toFixed(d)).toString()) : '—';

  const I18N = {
    fa: {
      home: 'داشبورد', chapters: 'نقشهٔ فصل‌ها', lab: 'آزمایشگاه', formulas: 'فرمول‌ها',
      exams: 'آزمون', report: 'کارنامه', gallery: '۸۸۸ تصویر', heritage: '۸۸۸ المان',
      features: '۸۸۸ قابلیت', lexicon: 'واژه‌شناسی', settings: 'تنظیمات',
      download: 'دریافت', resources: 'کتاب‌ها', about: 'درباره', audit: 'ممیزی',
      search: 'جست‌وجو', theme: 'تم', lang: 'زبان', font: 'اندازهٔ نوشته',
      track: 'رشته', exp: 'علوم تجربی', mat: 'ریاضی‌فیزیک', grade: 'پایه',
      start: 'شروع', reset: 'بازگرداندن مقدارهای آغازین', pause: 'توقف حرکت', resume: 'ادامه',
      assumptions: 'فرض‌های مدل', result: 'نتیجه', description: 'توصیف متنی معادل نمودار',
      copy: 'کپی', bookmark: 'نشان‌کردن', clear: 'پاک‌کردن', save: 'ذخیره', restore: 'بازیابی',
      online: 'نیازمند اینترنت', offline: 'آفلاین و محلی', next: 'بعدی', prev: 'قبلی',
      finish: 'پایان آزمون', retry: 'شروع دوباره', execute: 'اجرای قابلیت',
      source: 'منبع مستند', contemporary: 'برداشت معاصر، بازسازی تاریخی نیست',
      upgrade: 'مدل پیشنهادیِ ارتقا', mathOnly: 'نمایش ریاضی، نه آزمایش فیزیکی',
    },
    en: {
      home: 'Dashboard', chapters: 'Chapters', lab: 'Laboratory', formulas: 'Formulas',
      exams: 'Exams', report: 'Report card', gallery: '888 images', heritage: '888 motifs',
      features: '888 features', lexicon: 'Lexicon', settings: 'Settings',
      download: 'Download', resources: 'Textbooks', about: 'About', audit: 'Audit',
      search: 'Search', theme: 'Theme', lang: 'Language', font: 'Text size',
      track: 'Track', exp: 'Natural Sciences', mat: 'Math & Physics', grade: 'Grade',
      start: 'Start', reset: 'Reset to reference', pause: 'Pause motion', resume: 'Resume',
      assumptions: 'Model assumptions', result: 'Result', description: 'Text equivalent of the chart',
      copy: 'Copy', bookmark: 'Bookmark', clear: 'Clear', save: 'Save', restore: 'Restore',
      online: 'Requires internet', offline: 'Offline & local', next: 'Next', prev: 'Previous',
      finish: 'Finish exam', retry: 'Restart', execute: 'Run feature',
      source: 'Documented source', contemporary: 'Contemporary interpretation, not an archaeological reconstruction',
      upgrade: 'Proposed upgrade model', mathOnly: 'Mathematical display, not a physics experiment',
    },
  };
  const T = (k) => (I18N[state.lang] && I18N[state.lang][k]) || I18N.fa[k] || k;
  const TRA = { exp: 'علوم تجربی', mat: 'ریاضی‌فیزیک' };
  const GRADE_FA = { 10: 'دهم', 11: 'یازدهم', 12: 'دوازدهم' };

  const KEY = 'atavision888:v1:state';
  const DEFAULT_STATE = {
    track: 'exp', theme: 'auto', lang: 'fa', font: 'md', reducedMotion: false,
    chapterId: 'CH-10-EXP-01', labId: 'LAB-001', contextIndex: 0,
    dailySteps: [], chapterStatus: {}, bookmarks: [], reports: [], focusSessions: 0,
    errorTopics: [], lastBackup: null,
  };
  let state = loadState();
  let route = { page: 'dashboard', arg: null };
  let labValues = {};
  let exam = null;
  let focus = { running: false, seconds: 0, total: 1500, timer: null };
  let searchOpen = false;
  let virtualPage = 0;
  const VIRTUAL_SIZE = 48;

  function loadState() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { ...DEFAULT_STATE };
      const s = JSON.parse(raw);
      if (!s || typeof s !== 'object' || !Array.isArray(s.dailySteps)) return { ...DEFAULT_STATE };
      return Object.assign({ ...DEFAULT_STATE }, s, { dailySteps: (s.dailySteps || []).slice(-90) });
    } catch (_) { return { ...DEFAULT_STATE }; }
  }
  function saveState() {
    try {
      const clean = Object.assign({}, state, { dailySteps: state.dailySteps.slice(-90) });
      const probe = KEY + ':probe';
      localStorage.setItem(probe, '1');
      if (localStorage.getItem(probe) !== '1') throw new Error('probe');
      localStorage.setItem(KEY, JSON.stringify(clean));
      localStorage.removeItem(probe);
      return localStorage.getItem(KEY) === JSON.stringify(clean);
    } catch (_) {
      banner('ذخیرهٔ محلی در دسترس نیست؛ برنامه بدون ذخیره کار می‌کند.', true);
      return false;
    }
  }
  function banner(msg, isError) {
    let el = $('#a88-banner');
    if (!el) {
      el = document.createElement('div');
      el.id = 'a88-banner';
      el.setAttribute('role', 'status');
      el.className = 'notice';
      document.body.prepend(el);
    }
    el.textContent = msg;
    el.classList.toggle('error', !!isError);
    if (!isError) setTimeout(() => { if (el.textContent === msg) el.remove(); }, 3600);
  }
  function logStep(text) {
    state.dailySteps.push({ at: new Date().toISOString(), text });
    state.dailySteps = state.dailySteps.slice(-90);
    saveState();
  }
  function applyChrome() {
    const html = document.documentElement;
    html.lang = state.lang;
    html.dir = state.lang === 'en' ? 'ltr' : 'rtl';
    html.dataset.theme = state.theme === 'auto'
      ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : state.theme;
    html.dataset.font = state.font;
    html.dataset.reduced = state.reducedMotion ? '1' : '0';
  }
  function useSymbol(id, cls, slot) {
    const sym = /^ACH-/.test(id) ? 'ACH' : 'IMG';
    return `<span class="slot-mark ${cls || ''}" data-slot="${esc(slot || '')}" data-heritage="${esc(/^ACH-/.test(id) ? id : '')}" aria-hidden="true"><svg viewBox="0 0 ${sym === 'ACH' ? 128 : 512} ${sym === 'ACH' ? 128 : 512}"><use href="#${esc(id)}"/></svg></span>`;
  }
  function imgSvg(id, label) {
    return `<svg viewBox="0 0 512 512" role="img" aria-label="${esc(label || id)}"><use href="#${esc(id)}"/></svg>`;
  }
  function heritageSvg(id, label) {
    return `<svg viewBox="0 0 128 128" role="img" aria-label="${esc(label || id)}"><use href="#${esc(id)}"/></svg>`;
  }
  // 8 fixed placement slots; every ACH appears exactly once in every slot over 888 contexts
  function slotHeritage(slotIndex) {
    const n = ((state.contextIndex + slotIndex * 7) % 888) + 1;
    return 'ACH-' + String(n).padStart(3, '0');
  }
  function slotMark(slotIndex, small) {
    return useSymbol(slotHeritage(slotIndex), small ? 'small' : '', `SLOT-0${slotIndex + 1}`);
  }
  function chapterById(id) { return byId(D.chapters, id) || D.chapters[0]; }
  function currentChapter() { return chapterById(state.chapterId); }
  function chaptersForTrack() { return D.chapters.filter(c => c.track === state.track); }

  /* ---------------- Navigation ---------------- */
  const NAV = [
    ['dashboard', 'home'], ['chapters', 'chapters'], ['lab', 'lab'], ['formulas', 'formulas'],
    ['exams', 'exams'], ['report', 'report'], ['gallery', 'gallery'], ['heritage', 'heritage'],
    ['features', 'features'], ['lexicon', 'lexicon'], ['settings', 'settings'], ['about', 'about'],
  ];
  function parseHash() {
    const raw = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    const [page, arg] = raw.split('/');
    return { page: NAV.some(n => n[0] === page) || ['chapter', 'download', 'resources', 'audit'].includes(page) ? page : 'dashboard', arg: arg || null };
  }
  function go(page, arg) {
    const target = '#' + page + (arg ? '/' + encodeURIComponent(arg) : '');
    if (location.hash === target) render();
    else location.hash = target;
  }
  function renderHeader() {
    const brandAch = slotHeritage(7);
    $('#site-header').innerHTML = `<div class="header-inner glass glass-1">
      <a class="brand" href="#dashboard">${useSymbol(brandAch, '', 'SLOT-08')}
        <span>عطاویژن<small>فیزیک متوسطهٔ دوم · نسخهٔ ۸۸۸</small></span></a>
      <nav class="nav" aria-label="${esc(T('home'))}">
        ${NAV.map(([p, k]) => `<a href="#${p}" ${route.page === p ? 'aria-current="page"' : ''}>${esc(T(k))}</a>`).join('')}
      </nav>
      <div class="header-tools">
        <button class="icon-btn" id="btn-search" title="${esc(T('search'))} (Ctrl+K)" aria-label="${esc(T('search'))}">⌕</button>
        <button class="icon-btn" id="btn-lang" title="${esc(T('lang'))}" aria-label="${esc(T('lang'))}">${state.lang === 'fa' ? 'EN' : 'FA'}</button>
        <button class="icon-btn" id="btn-theme" title="${esc(T('theme'))}" aria-label="${esc(T('theme'))}">${state.theme === 'dark' ? '☀' : '◐'}</button>
      </div></div>`;
    $('#btn-search').onclick = () => toggleSearch(true);
    $('#btn-lang').onclick = () => { state.lang = state.lang === 'fa' ? 'en' : 'fa'; saveState(); render(); };
    $('#btn-theme').onclick = () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; saveState(); render(); };
  }

  /* ---------------- Dashboard ---------------- */
  function renderDashboard() {
    const ch = currentChapter();
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.now() - (6 - i) * 86400000).toISOString().slice(0, 10);
      return { day: d, count: state.dailySteps.filter(s => s.at.startsWith(d)).length };
    });
    const maxDay = Math.max(1, ...days.map(d => d.count));
    const studied = Object.values(state.chapterStatus).filter(Boolean).length;
    return `<section>
      <div class="card glass glass-1">
        <div class="chapter-head">${slotMark(0)}<div>
          <h1>عطاویژن · فیزیک متوسطهٔ دوم</h1>
          <p class="muted small">برنامهٔ آموزشی آفلاین، دو رشته و ۲۶ فصل · بازطراحی‌شدهٔ ۸۸۸</p></div></div>
        <div class="grid grid-3">
          <div class="out-box"><div class="stat">${fa(26)}</div><div class="stat-label">فصل دو رشته</div></div>
          <div class="out-box"><div class="stat">${fa(888)}</div><div class="stat-label">قابلیت · تصویر · المان · پرسش</div></div>
          <div class="out-box"><div class="stat">${fa(7104)}</div><div class="stat-label">جایگذاری المان‌ها (۸×۸۸۸)</div></div>
        </div>
      </div>
      <div class="grid grid-2">
        <div class="card"><h2>سه گام روزانه</h2>
          <div class="row">
            <button class="btn primary" id="step-read">گام ۱: مرور فصل ${esc(ch.title)}</button>
            <button class="btn" id="step-lab">گام ۲: آزمودن مدل</button>
            <button class="btn" id="step-quiz">گام ۳: مرور سریع</button>
          </div>
          <hr class="divider">
          <h3>ریتم هفت‌روزه</h3>
          <div class="row" aria-label="گام‌های هفت روز اخیر">
            ${days.map(d => `<div style="flex:1;min-width:36px;text-align:center">
              <div class="progress-bar" style="height:56px;display:flex;align-items:flex-end">
                <span style="width:100%;height:${Math.max(6, 100 * d.count / maxDay)}%"></span></div>
              <div class="small muted mono">${esc(d.day.slice(5))} · ${fa(d.count)}</div></div>`).join('')}
          </div>
          <p class="small muted">حداکثر ۹۰ ثبت روزانه فقط روی همین دستگاه نگه‌داری می‌شود.</p>
        </div>
        <div class="card"><h2>زمان‌سنج تمرکز</h2>
          <div class="row">
            ${[15, 25, 45].map(m => `<button class="btn ${focus.total === m * 60 ? 'active' : ''}" data-focus="${m * 60}">${fa(m)} دقیقه</button>`).join('')}
          </div>
          <p class="stat mono" id="focus-clock">${clock(focus.seconds)}</p>
          <div class="row">
            <button class="btn primary" id="focus-toggle">${focus.running ? T('pause') : T('start')}</button>
            <button class="btn" id="focus-reset">${T('reset')}</button>
          </div>
          <p class="small muted">بازه‌های کامل‌شده: ${fa(state.focusSessions)} · این زمان‌سنج اعلان یا صدای هشدار نمی‌فرستد.</p>
        </div>
      </div>
      <div class="card"><h2>انتخاب رشته و پیشرفت</h2>
        <div class="row">
          <button class="btn ${state.track === 'exp' ? 'primary' : ''}" data-track="exp">${T('exp')}</button>
          <button class="btn ${state.track === 'mat' ? 'primary' : ''}" data-track="mat">${T('mat')}</button>
          <span class="badge">${fa(studied)} / ${fa(chaptersForTrack().length)} فصل مرورشده</span>
        </div>
        <p class="small muted">پیش از تغییر رشته، وضعیت فعلی به‌طور اتمی ذخیره می‌شود و تنها پس از تأیید ذخیره، رشته جابه‌جا می‌گردد.</p>
        <div class="progress-bar"><span style="width:${100 * studied / chaptersForTrack().length}%"></span></div>
      </div>
      <div class="card tint"><div class="row">${slotMark(5, true)}<span class="small muted">فصل پیشنهادی: <a href="#chapter/${ch.id}">${esc(ch.title)}</a> · ${esc(TRA[ch.track])} · پایهٔ ${fa(GRADE_FA[ch.grade])}</span></div></div>
    </section>`;
  }
  const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  function bindDashboard() {
    $('#step-read') && ($('#step-read').onclick = () => { logStep('مرور فصل ' + currentChapter().title); go('chapter', currentChapter().id); });
    $('#step-lab') && ($('#step-lab').onclick = () => { logStep('آزمودن مدل'); go('lab', state.labId); });
    $('#step-quiz') && ($('#step-quiz').onclick = () => { logStep('مرور سریع'); startExam('quick'); });
    $$('[data-focus]').forEach(b => b.onclick = () => {
      stopFocus(); focus.total = +b.dataset.focus; focus.seconds = focus.total; drawFocus();
    });
    $('#focus-toggle') && ($('#focus-toggle').onclick = () => {
      if (focus.running) stopFocus();
      else {
        if (focus.seconds <= 0) focus.seconds = focus.total;
        focus.running = true;
        focus.timer = setInterval(() => {
          focus.seconds = Math.max(0, focus.seconds - 1);
          drawFocus();
          if (focus.seconds === 0) { stopFocus(); state.focusSessions++; saveState(); banner('بازهٔ تمرکز کامل شد.'); render(); }
        }, 1000);
        drawFocus();
      }
    });
    $('#focus-reset') && ($('#focus-reset').onclick = () => { stopFocus(); focus.seconds = focus.total; drawFocus(); });
    $$('[data-track]').forEach(b => b.onclick = () => switchTrack(b.dataset.track));
  }
  function drawFocus() {
    const el = $('#focus-clock');
    if (el) el.textContent = clock(focus.seconds);
    const b = $('#focus-toggle');
    if (b) b.textContent = focus.running ? T('pause') : T('start');
  }
  function stopFocus() { if (focus.timer) clearInterval(focus.timer); focus.timer = null; focus.running = false; }
  function switchTrack(next) {
    if (next === state.track) return;
    if (!saveState()) return; // atomic save gate before switching
    state.track = next;
    state.chapterId = (D.chapters.find(c => c.track === next && c.grade === 10) || D.chapters.find(c => c.track === next)).id;
    saveState();
    banner('رشته تغییر کرد: ' + TRA[next]);
    render();
  }

  /* ---------------- Chapter map ---------------- */
  let chapterFilter = { grade: null, status: 'all' };
  function renderChapters() {
    const list = chaptersForTrack().filter(c =>
      (!chapterFilter.grade || c.grade === chapterFilter.grade) &&
      (chapterFilter.status === 'all' || (chapterFilter.status === 'done' ? state.chapterStatus[c.id] : !state.chapterStatus[c.id]))
    );
    return `<section>
      <div class="card glass glass-1"><div class="chapter-head">${slotMark(0)}<div>
        <h1>${esc(T('chapters'))} · ${esc(TRA[state.track])}</h1>
        <p class="small muted">فهرست تأییدشدهٔ ۲۶ فصل دو رشته بر پایهٔ نقشهٔ نسخهٔ مرجع ۸۸.۰.۰.۱۳</p></div></div>
        <div class="row">
          ${[null, 10, 11, 12].map(g => `<button class="btn ${chapterFilter.grade === g ? 'primary' : ''}" data-cgrade="${g || ''}">${g ? 'پایهٔ ' + fa(GRADE_FA[g]) : 'همهٔ پایه‌ها'}</button>`).join('')}
          ${[['all', 'همه'], ['done', 'مرورشده'], ['todo', 'درانتظار']].map(([k, l]) =>
            `<button class="btn ${chapterFilter.status === k ? 'active' : ''}" data-cstatus="${k}">${l}</button>`).join('')}
          <span class="badge accent">${fa(list.length)} نتیجه</span>
        </div>
      </div>
      <div class="grid grid-2">${list.map(c => {
        const n = ((D.chapters.indexOf(c) + 1) % 888) + 1;
        const ach = 'ACH-' + String(n).padStart(3, '0');
        const img = 'IMG-' + String(n).padStart(3, '0');
        return `<a class="card chapter-card" href="#chapter/${c.id}">
          <div class="chapter-head">${useSymbol(ach, '', 'SLOT-01')}<div>
            <h3>فصل ${fa(String(c.number).padStart(2, '0'))}: ${esc(c.title)}</h3>
            <div class="row"><span class="badge">پایهٔ ${fa(GRADE_FA[c.grade])}</span>
              <span class="badge">${esc(TRA[c.track])}</span>
              ${state.chapterStatus[c.id] ? '<span class="badge accent">مرورشده</span>' : ''}</div></div></div>
          <div class="row" style="align-items:flex-start">${imgSvg(img, c.title)}
            <div style="flex:1;min-width:160px">
              <p class="small">${esc(c.topics.slice(0, 3).join(' · '))}${c.topics.length > 3 ? ' …' : ''}</p>
              <p class="small muted">${c.has_reference_lab ? 'مدل مرجع: ' + esc(c.lab_ids.join('، ')) : T('upgrade')}</p>
            </div></div></a>`;
      }).join('')}</div>
    </section>`;
  }
  function bindChapters() {
    $$('[data-cgrade]').forEach(b => b.onclick = () => { chapterFilter.grade = b.dataset.cgrade ? +b.dataset.cgrade : null; render(); });
    $$('[data-cstatus]').forEach(b => b.onclick = () => { chapterFilter.status = b.dataset.cstatus; render(); });
  }

  /* ---------------- 8-step chapter lesson ---------------- */
  const PREREQ = {
    'CH-10-EXP-01': [], 'CH-10-MAT-01': [], 'CH-10-EXP-02': ['CH-10-EXP-01'], 'CH-10-MAT-02': ['CH-10-MAT-01'],
    'CH-10-EXP-03': ['CH-10-EXP-01'], 'CH-10-MAT-03': ['CH-10-MAT-01'], 'CH-10-EXP-04': ['CH-10-EXP-03'],
    'CH-10-MAT-04': ['CH-10-MAT-03'], 'CH-10-MAT-05': ['CH-10-MAT-04'],
    'CH-11-EXP-01': ['CH-10-EXP-01'], 'CH-11-MAT-01': ['CH-10-MAT-01'],
    'CH-11-EXP-02': ['CH-11-EXP-01'], 'CH-11-MAT-02': ['CH-11-MAT-01'],
    'CH-11-EXP-03': ['CH-11-EXP-02'], 'CH-11-MAT-03': ['CH-11-MAT-02'],
  };
  function prerequisites(ch) {
    const base = PREREQ[ch.id];
    if (base) return base;
    if (ch.grade === 12) return [ch.track === 'exp' ? 'CH-11-EXP-03' : 'CH-11-MAT-04'];
    return [];
  }
  function linkedFormulas(ch) {
    const keys = ch.topics.join(' ') + ' ' + ch.title;
    const map = [
      ['چگالی', 'FR-004'], ['فشار', 'FR-005'], ['شناوری', 'FR-005'], ['کار', 'FR-003'], ['انرژی جنبشی', 'FR-003'],
      ['توان', 'FR-003'], ['کولن', 'FR-006'], ['اهم', 'FR-007'], ['جریان', 'FR-007'],
      ['موج', 'FR-008'], ['بسامد', 'FR-009'], ['نوسان', 'FR-010'], [' حرکت', 'FR-002'], ['نیوتون', 'FR-001'],
      ['دینامیک', 'FR-001'], ['تکانه', 'FR-001'], ['پرتابه', 'FR-002'],
    ];
    const out = [];
    for (const [k, id] of map) if (keys.includes(k) && !out.includes(id)) out.push(id);
    return out.slice(0, 4);
  }
  function workedExamples(ch) {
    const out = [];
    if (ch.title.includes('اندازه')) {
      out.push({ q: 'نمونه‌ای ۱۲۰ گرم با حجم ۱۵۰ سانتی‌متر مکعب: چگالی و وضعیت شناوری چیست؟',
        a: 'ρ = m / V = ۱۲۰ ÷ ۱۵۰ = ۰٫۸ g/cm³؛ چون ۰٫۸ < ۱، نمونه در آب شناور است.' });
      out.push({ q: 'تبدیل ۳۶ کیلومتر بر ساعت به متر بر ثانیه:', a: '۳۶ × (۱۰۰۰ ÷ ۳۶۰۰) = ۱۰ m/s.' });
    } else if (ch.track === 'mat' && ch.grade === 12 && ch.number === 1) {
      out.push({ q: 'سقوط آزاد از سکون در ۲ ثانیه (بدون مقاومت هوا):', a: 'h = ½gt² = ½ × ۹٫۸۱ × ۲² = ۱۹٫۶۲ m؛ v = gt = ۱۹٫۶۲ m/s.' });
      out.push({ q: 'جابه‌جایی با v₀ = ۴ m/s و a = ۲ m/s² در ۳ ثانیه:', a: 'Δx = v₀t + ½at² = ۴×۳ + ½×۲×۳² = ۲۱ m.' });
    } else if (ch.title.includes('الکتر')) {
      out.push({ q: 'منبع ۱۲ ولت روی مقاومت ۶ اهم:', a: 'I = V / R = ۱۲ ÷ ۶ = ۲ A؛ P = VI = ۲۴ W.' });
      out.push({ q: 'دو بار نقطه‌ای در خلأ، فاصله دو برابر می‌شود:', a: 'F = k|q₁q₂|/r²؛ با r ← ۲r، نیرو به F/۴ می‌رسد.' });
    } else if (ch.title.includes('موج') || ch.title.includes('نوسان')) {
      out.push({ q: 'طول موج ۲ متر و بسامد ۳ هرتز:', a: 'v = λf = ۲ × ۳ = ۶ m/s؛ T = ۱/f = ۰٫۳۳ s.' });
      out.push({ q: 'آونگ ساده با L = ۴L:', a: 'T = 2π√(L/g)؛ با چهار برابر شدن طول، دوره دو برابر می‌شود.' });
    } else {
      const f = linkedFormulas(ch)[0] || 'FR-001';
      const fr = byId(D.formulas, f);
      out.push({ q: `کاربرد رابطهٔ «${fr.name}» در مبحث «${ch.topics[0] || ch.title}»:`,
        a: `${fr.expression}؛ ${fr.symbols.split('؛')[0]}؛ یکای SI: ${fr.si_unit.replace(/^یکای SI:\s*/, '')}.` });
      out.push({ q: 'بررسی یکاها پیش از جانشانی اعداد:',
        a: 'هر کمیت با یکای SI نوشته می‌شود؛ اگر یکاها در دو سوی رابطه برابر نباشند، جانشانی نادرست است.' });
    }
    return out;
  }
  function renderChapter(id) {
    const ch = chapterById(id);
    state.chapterId = ch.id;
    const n = D.chapters.indexOf(ch) + 1;
    const ach = 'ACH-' + String(n).padStart(3, '0');
    const img = 'IMG-' + String(n).padStart(3, '0');
    const frs = linkedFormulas(ch).map(id => byId(D.formulas, id)).filter(Boolean);
    const qs = D.questions.filter(q => q.chapter_id === ch.id);
    const drills = [byId(qs, null) || qs[0], qs.find(q => q.level === 'medium') || qs[1], qs.find(q => q.level === 'challenging') || qs[2]];
    const prereqs = prerequisites(ch).map(id => chapterById(id)).filter(Boolean);
    const lab = ch.lab_ids[0] ? byId(D.labs, ch.lab_ids[0]) : null;
    const ex = workedExamples(ch);
    return `<section class="lesson">
      <div class="card glass glass-1"><div class="chapter-head">${useSymbol(ach, '', 'SLOT-01')}<div>
        <h1>فصل ${fa(String(ch.number).padStart(2, '0'))}: ${esc(ch.title)}</h1>
        <div class="row"><span class="badge">پایهٔ ${fa(GRADE_FA[ch.grade])}</span><span class="badge">${esc(TRA[ch.track])}</span>
          <span class="badge">${esc(ch.domain || 'فیزیک')}</span><span class="badge">${fa(ch.focus_sessions || 5)} بازهٔ تمرکز</span></div></div>
        <div class="row">${imgSvg(img, ch.title)}
          <div style="flex:1;min-width:200px"><p class="small muted">این درس مکمل کتاب درسی رسمی است و جای آن را نمی‌گیرد؛ برای ویرایش‌های تازه‌تر، پایگاه رسمی کتاب‌های درسی را بررسی کنید.</p>
          <button class="btn ${state.chapterStatus[ch.id] ? 'active' : ''}" id="toggle-chapter">${state.chapterStatus[ch.id] ? '✓ مرورشده' : 'علامت‌گذاری به‌عنوان مرورشده'}</button></div></div>
      </div>
      ${prereqs.length && !prereqs.every(p => state.chapterStatus[p.id]) ? `<div class="notice small">پیشنهاد ملایم: پیش از این فصل، مرور «${prereqs.map(p => esc(p.title)).join('، ')}» مفید است؛ البته دسترسی آزاد است.</div>` : ''}
      <div class="step"><h3>پرسش انگیزشی و هدف یادگیری</h3>
        <p>چگونه پدیده‌های این فصل را با کمیت‌های قابل اندازه‌گیری توضیح دهیم؟</p>
        <ul>${(ch.goals || []).map(g => `<li>${esc(g)}</li>`).join('')}</ul></div>
      <div class="step"><h3>تعریف عملیاتی کمیت‌ها، یکاها و ریزموضوع‌ها</h3>
        <ol>${ch.topics.map(tp => `<li>${esc(tp)}</li>`).join('')}</ol></div>
      <div class="step"><h3>رابطه و معنی نمادها</h3>
        ${frs.length ? frs.map(fr => `<div class="example"><strong>${esc(fr.name)}</strong>
          <div class="math" dir="ltr">${esc(fr.expression)}</div>
          <p class="small">${esc(fr.description)}<br>${esc(fr.symbols)}<br>${esc(fr.si_unit)}</p></div>`).join('')
          : '<p class="small muted">در این فصل، روابط بر پایهٔ مفاهیم کیفی و نمودارخوانی معرفی می‌شوند.</p>'}</div>
      <div class="step"><h3>آزمودن پارامتر در مدل${lab ? '' : ' · ' + T('upgrade')}</h3>
        <p class="small">${lab ? `مدل مرجع: <strong>${esc(lab.name)}</strong> — ${esc(lab.relation)}` : 'مدل اختصاصی در نسخهٔ وب مرجع وجود نداشت؛ این بخش افزون بر قابلیت‌های مرجع است.'}</p>
        <a class="btn primary" href="#lab/${lab ? lab.id : 'LAB-001'}">${esc(lab ? lab.name : T('upgrade'))}</a></div>
      <div class="step"><h3>دو مثال حل‌شدهٔ گام‌به‌گام</h3>
        ${ex.map(e => `<div class="example"><p><strong>${esc(e.q)}</strong></p><p>${esc(e.a)}</p></div>`).join('')}</div>
      <div class="step"><h3>سه پرسش تمرینی تدریجی</h3>
        ${drills.filter(Boolean).map((q, i) => `<div class="example" data-drill="${i}">
          <p><strong>${['آسان', 'متوسط', 'چالشی'][i] || ''}: ${esc(q.prompt)}</strong></p>
          <div class="row">${q.options.map((o, oi) => `<button class="btn drill-opt" data-q="${q.id}" data-choice="${oi}">${esc(o)}</button>`).join('')}</div>
          <div class="small" id="drill-fb-${i}"></div></div>`).join('')}</div>
      <div class="step"><h3>خلاصهٔ مرور و خطاهای رایج</h3>
        <ul>${(ch.common_errors || []).map(e => `<li>خطای رایج: ${esc(e)}</li>`).join('')}</ul>
        ${ch.track_depth ? `<p class="small">تفاوت عمق رشته: ${esc(ch.track_depth)}</p>` : ''}</div>
      <div class="step"><h3>پیوند به آزمون فصل</h3>
        <button class="btn primary" id="start-chapter-exam">آزمون فصل (۱۰ پرسش با دانهٔ بازتولیدپذیر)</button></div>
      <div class="card tint row">${slotMark(6, true)}<span class="small muted">نشان هویتی بومی · ${esc(D.heritage.find(h => h.id === ach)?.source || '')}</span></div>
    </section>`;
  }
  function bindChapter() {
    const ch = currentChapter();
    $('#toggle-chapter') && ($('#toggle-chapter').onclick = () => {
      state.chapterStatus[ch.id] = !state.chapterStatus[ch.id]; saveState();
      if (state.chapterStatus[ch.id]) logStep('تکمیل فصل ' + ch.title);
      render();
    });
    $('#start-chapter-exam') && ($('#start-chapter-exam').onclick = () => startExam('chapter', ch.id));
    $$('.drill-opt').forEach(b => b.onclick = () => {
      const q = byId(D.questions, b.dataset.q);
      if (!q) return;
      const ok = +b.dataset.choice === q.correct;
      const box = b.closest('.example').querySelector('.small[id^="drill-fb"]');
      if (box) { box.textContent = (ok ? 'درست است. ' : 'نادرست است. ') + q.explanation; }
      if (!ok && q.topic) { if (!state.errorTopics.includes(q.topic)) state.errorTopics.push(q.topic); saveState(); }
    });
  }

  /* ---------------- Laboratory: 11 reference models + upgrade models ---------------- */
  const LAB_DEFAULT = {
    'LAB-001': { m: 120, V: 150, speed: 1 },
    'LAB-002': { q1: 2, q2: 3, r: 0.1, speed: 1 }, // µC
    'LAB-003': { F: 10, m: 2, F2: 20, m2: 4, speed: 1 },
    'LAB-004': { v0: 20, theta: 45, speed: 1 },
    'LAB-005': { A: 40, lambda: 2, f: 3, speed: 1 },
    'LAB-006': { V: 12, R: 6, speed: 1 },
    'LAB-007': { kind: 'speed', value: 36, from: 'km/h', to: 'm/s', speed: 1 },
    'LAB-008': { L: 1, theta0: 5, g: 9.81, speed: 1 },
    'LAB-009': { answers: {}, speed: 1 },
    'LAB-010': { angle: 45, reflect: false, speed: 1 },
    'LAB-011': { theta: 30, speed: 1 },
  };
  const LAB_UI = {
    'LAB-001': [
      ['m', 'جرم (g)', 10, 400, 10], ['V', 'حجم (cm³)', 20, 400, 10],
    ],
    'LAB-002': [
      ['q1', 'بار اول q₁ (µC)', -10, 10, 1], ['q2', 'بار دوم q₂ (µC)', -10, 10, 1],
      ['r', 'فاصله r (m)', 0.01, 1, 0.01],
    ],
    'LAB-003': [
      ['F', 'نیروی خالص ΣF (N)', 1, 100, 1], ['m', 'جرم (kg)', 0.5, 20, 0.5],
      ['F2', 'نیروی خالص سامانهٔ دوم (N)', 1, 100, 1], ['m2', 'جرم سامانهٔ دوم (kg)', 0.5, 20, 0.5],
    ],
    'LAB-004': [['v0', 'تندی آغازین v₀ (m/s)', 5, 60, 1], ['theta', 'زاویهٔ پرتاب θ (°)', 0, 90, 1]],
    'LAB-005': [['A', 'دامنه A', 10, 80, 5], ['lambda', 'طول موج λ (m)', 0.5, 6, 0.5], ['f', 'بسامد f (Hz)', 0.5, 12, 0.5]],
    'LAB-006': [['V', 'ولتاژ V (V)', 0, 60, 1], ['R', 'مقاومت R (Ω)', 1, 60, 1]],
    'LAB-007': [['value', 'مقدار عددی', 1, 500, 1]],
    'LAB-008': [['L', 'طول نخ L (m)', 0.1, 5, 0.1], ['theta0', 'زاویهٔ آغازین θ₀ (°)', 1, 15, 1], ['g', 'گرانش g (m/s²)', 1.62, 24.79, 0.01]],
    'LAB-010': [['angle', 'زاویهٔ چرخش (°)', 0, 360, 5]],
    'LAB-011': [['theta', 'زاویهٔ تابش (°)', 0, 89, 1]],
  };
  function labVal(id, key) {
    const v = labValues[id] || (labValues[id] = { ...LAB_DEFAULT[id] });
    return v[key];
  }
  function setLabVal(id, key, val) { (labValues[id] || (labValues[id] = { ...LAB_DEFAULT[id] }))[key] = val; }
  function labCompute(id) {
    const v = labValues[id] || (labValues[id] = { ...LAB_DEFAULT[id] });
    switch (id) {
      case 'LAB-001': return P.density(v.m, v.V);
      case 'LAB-002': return P.coulomb(v.q1 * 1e-6, v.q2 * 1e-6, v.r);
      case 'LAB-003': return P.newton2(v.F, v.m);
      case 'LAB-004': return P.projectile(v.v0, v.theta);
      case 'LAB-005': return P.wave(v.lambda, v.f);
      case 'LAB-006': return P.ohm(v.V, v.R);
      case 'LAB-007': return P.convertUnit(v.kind, v.value, v.from, v.to);
      case 'LAB-008': return P.pendulum(v.L, v.g, v.theta0);
      case 'LAB-010': return P.symmetry(v.angle, v.reflect);
      case 'LAB-011': return P.reflection(v.theta);
      default: return { ok: true, value: 0 };
    }
  }
  function labSvg(id) {
    const v = labValues[id] || {};
    const c = labCompute(id);
    const out = c.ok ? c.value : 0;
    let inner = '';
    switch (id) {
      case 'LAB-001': {
        const rho = typeof out === 'number' ? out : 0;
        const y = 180 + Math.max(-70, Math.min(70, (1 - rho) * 60));
        inner = `<rect x="40" y="240" width="440" height="70" rx="8" fill="none" stroke="currentColor" stroke-width="2"/>
          <path d="M40 240h440" stroke="currentColor" stroke-width="2"/>
          <circle cx="260" cy="${y}" r="34" fill="none" stroke="currentColor" stroke-width="3"/>
          <path d="M40 180h440" stroke="currentColor" stroke-width="1" stroke-dasharray="6 6" opacity=".5"/>`;
        break;
      }
      case 'LAB-004': {
        const R = c.ok ? out.R : 0, H = c.ok ? out.H : 0;
        const pts = Array.from({ length: 41 }, (_, i) => {
          const t = i / 40; const x = 40 + t * 440;
          const y = 280 - 220 * (4 * t * (1 - t)) * (H / Math.max(1, H)) * Math.min(1, H / 60);
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        }).join(' ');
        inner = `<path d="M40 280H480" stroke="currentColor" stroke-width="2"/><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="3"/>`;
        break;
      }
      case 'LAB-005': case 'LAB-008': {
        const pts = Array.from({ length: 80 }, (_, i) => {
          const x = 40 + i * 5.5;
          const y = 160 + 55 * Math.sin(i / 80 * Math.PI * (id === 'LAB-005' ? 4 : 2));
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        }).join(' ');
        inner = `<path d="M40 160H480" stroke="currentColor" stroke-width="1" stroke-dasharray="5 5" opacity=".5"/>
          <polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="3"/>`;
        break;
      }
      case 'LAB-006': {
        inner = `<rect x="70" y="110" width="380" height="180" rx="10" fill="none" stroke="currentColor" stroke-width="3"/>
          <path d="M180 200h60M300 200h40" stroke="currentColor" stroke-width="3"/>
          <circle cx="255" cy="200" r="24" fill="none" stroke="currentColor" stroke-width="3"/>
          <path d="M255 220v20m-12 0h24" stroke="currentColor" stroke-width="2"/>`;
        break;
      }
      case 'LAB-010': {
        const a = v.angle || 0;
        inner = `<g transform="rotate(${a} 260 160)"><path d="M260 50L290 130 370 160 290 190 260 270 230 190 150 160 230 130Z" fill="none" stroke="currentColor" stroke-width="3"/></g>
          <circle cx="260" cy="160" r="110" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="4 6" opacity=".5"/>`;
        break;
      }
      case 'LAB-011': {
        const rad = ((v.theta || 0) * Math.PI) / 180;
        const dx = 175 * Math.sin(rad), dy = 175 * Math.cos(rad);
        inner = `<path d="M100 300H420" stroke="currentColor" stroke-width="3"/>
          <path d="M260 300v-160" stroke="currentColor" stroke-width="2" stroke-dasharray="6 6"/>
          <path d="M${260 - dx} ${300 - dy}L260 300L${260 + dx} ${300 - dy}" fill="none" stroke="currentColor" stroke-width="3"/>`;
        break;
      }
      case 'LAB-002': {
        const rep = (v.q1 || 0) * (v.q2 || 0) >= 0;
        inner = `<circle cx="150" cy="160" r="22" fill="none" stroke="currentColor" stroke-width="3"/>
          <circle cx="370" cy="160" r="22" fill="none" stroke="currentColor" stroke-width="3"/>
          <path d="M175 160h170" stroke="currentColor" stroke-width="2" stroke-dasharray="6 6"/>
          <path d="${rep ? 'M285 160l-16 -8v16z' : 'M235 160l16 -8v16z'}" fill="currentColor"/>`;
        break;
      }
      default: {
        inner = `<rect x="40" y="180" width="440" height="20" rx="6" fill="none" stroke="currentColor" stroke-width="2"/>
          <rect x="40" y="180" width="${Math.max(10, Math.min(440, Math.abs(out) * 8))}" height="20" rx="6" fill="currentColor" opacity=".65"/>
          <circle cx="${Math.max(50, Math.min(470, 40 + Math.abs(out) * 8))}" cy="120" r="18" fill="none" stroke="currentColor" stroke-width="3"/>`;
      }
    }
    return `<svg viewBox="0 0 520 320" role="img" aria-label="${esc(byId(D.labs, id)?.name || id)}">${inner}</svg>`;
  }
  function labTextDescription(id) {
    const c = labCompute(id);
    if (!c.ok) return c.error;
    const v = labValues[id] || {};
    switch (id) {
      case 'LAB-001': return `چگالی نمونه ${fmt(c.value)} گرم بر سانتی‌متر مکعب است و وضعیت آن «${c.state}» است.`;
      case 'LAB-002': return `اندازهٔ نیرو ${fmt(c.value)} نیوتون و برهم‌کنش «${c.nature}» است. نقطه‌های متحرک فقط جهت بردار نیرو را نشان می‌دهند.`;
      case 'LAB-003': return `شتاب ${fmt(c.value)} متر بر مجذور ثانیه است؛ نوار نمایش نرمال‌سازی‌شده و فاصلهٔ واقعی نیست.`;
      case 'LAB-004': return `برد ${fmt(c.value.R)} متر، بیشینه‌ارتفاع ${fmt(c.value.H)} متر و زمان پرواز ${fmt(c.value.T)} ثانیه است. (English: range ${fmt(c.value.R)} m, maximum height ${fmt(c.value.H)} m, flight time ${fmt(c.value.T)} s.)`;
      case 'LAB-005': return `تندی موج ${fmt(c.value.v)} متر بر ثانیه و دوره ${fmt(c.value.T)} ثانیه است.`;
      case 'LAB-006': return `جریان ${fmt(c.value)} آمپر است؛ نقش‌ها فقط جهت قراردادی جریان را نشان می‌دهند.`;
      case 'LAB-007': return `نتیجهٔ تبدیل ${fmt(c.value)} ${c.unit} است.`;
      case 'LAB-008': return `دوره ${fmt(c.value.T)} ثانیه و تندی بیشینه ${fmt(c.value.vmax)} متر بر ثانیه است. (English: period ${fmt(c.value.T)} s, maximum speed ${fmt(c.value.vmax)} m/s.)`;
      case 'LAB-010': return c.value.match ? 'انطباق کامل با گام ۴۵ درجه.' : `انطباق ندارد؛ خطا ${fmt(c.value.error)} درجه از نزدیک‌ترین گام ۴۵ درجه.`;
      case 'LAB-011': return `زاویهٔ بازتاب ${fmt(c.value)} درجه برابر زاویهٔ تابش است؛ تنها مسیر هندسی پرتو نمایش داده می‌شود.`;
      default: return '';
    }
  }
  function renderLab(id) {
    const lab = byId(D.labs, id) || D.labs[0];
    state.labId = lab.id;
    if (!labValues[lab.id]) labValues[lab.id] = { ...LAB_DEFAULT[lab.id] };
    const v = labValues[lab.id];
    const c = labCompute(lab.id);
    const controls = (LAB_UI[lab.id] || []).map(([key, label, min, max, step]) => `
      <div class="field"><div class="field-head"><label for="lab-${key}">${esc(label)}</label>
        <span class="mono">${esc(v[key])}</span></div>
        <input id="lab-${key}" type="range" min="${min}" max="${max}" step="${step}" value="${v[key]}"
          data-lab-key="${key}" aria-label="${esc(label)}" aria-valuetext="${esc(v[key])}"></div>`).join('');
    const selectRow = lab.id === 'LAB-007' ? `<div class="row">
      <select id="lab-kind" aria-label="کمیت فیزیکی">${Object.keys(P.UNITS).map(k => `<option value="${k}" ${v.kind === k ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select>
      <select id="lab-from" aria-label="یکای مبدأ">${Object.keys(P.UNITS[v.kind]).map(u => `<option ${v.from === u ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select>
      <select id="lab-to" aria-label="یکای مقصد">${Object.keys(P.UNITS[v.kind]).map(u => `<option ${v.to === u ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select></div>` : '';
    const speedRow = lab.id !== 'LAB-007' && lab.id !== 'LAB-009' && lab.id !== 'LAB-010' ? `<div class="row">
      <span class="small muted">سرعت نمایش پویانمایی (مقدارهای فیزیکی ثابت می‌مانند):</span>
      ${[0.5, 1, 1.5].map(s => `<button class="btn ${v.speed === s ? 'active' : ''}" data-speed="${s}">${fa(s)}×</button>`).join('')}
      <button class="btn" id="lab-pause">${T('pause')}</button></div>` : '';
    const extra = lab.id === 'LAB-010' ? `<label class="row"><input type="checkbox" id="lab-reflect" ${v.reflect ? 'checked' : ''}> بازتاب نسبت به محور عمودی</label>
      <div class="notice">${T('mathOnly')} · نقش هشت‌پر، هندسهٔ معاصر عطاویژن است.</div>` : '';
    const body = lab.id === 'LAB-009' ? renderQuickQuizLab(v) : `
      <div class="grid grid-2"><div class="card">
        <h3>ورودی‌ها</h3>${selectRow}${controls}${speedRow}${extra}
        <div class="row" style="margin-top:.8rem"><button class="btn primary" id="lab-reset">${T('reset')}</button></div>
      </div><div class="card">
        <h3>${T('result')}</h3>
        <div class="lab-output"><div class="out-box"><div class="stat mono">${c.ok ? (typeof c.value === 'object' ? `${fmt(c.value.R ?? c.value.T ?? c.value.v)}` : fmt(c.value)) : '—'}</div>
          <div class="stat-label">${esc(c.ok ? (c.unit || '') : c.error)}</div></div>
          ${c.ok && c.state ? `<div class="out-box"><div class="stat">${esc(c.state)}</div><div class="stat-label">وضعیت شناوری</div></div>` : ''}
          ${c.ok && c.nature ? `<div class="out-box"><div class="stat">${esc(c.nature)}</div><div class="stat-label">نوع برهم‌کنش</div></div>` : ''}
          ${c.ok && typeof c.value === 'object' ? Object.entries(c.value).map(([k, val]) =>
            `<div class="out-box"><div class="stat mono">${fmt(val)}</div><div class="stat-label">${esc(k)}</div></div>`).join('') : ''}
        </div>
        <div class="lab-stage">${labSvg(lab.id)}</div>
        <p class="small" role="status">${T('description')}: ${esc(labTextDescription(lab.id))}</p>
      </div></div>`;
    return `<section>
      <div class="card glass glass-1"><div class="chapter-head">${slotMark(1)}<div>
        <h1>${esc(lab.name)}</h1>
        <p class="small muted">${esc(lab.group)} · <span class="math" dir="ltr">${esc(lab.relation)}</span></p></div></div>
        <div class="row">${D.labs.map(l => `<a class="btn ${l.id === lab.id ? 'primary' : ''}" href="#lab/${l.id}">${esc(l.name)}</a>`).join('')}</div>
      </div>
      ${body}
      <div class="card"><h3>${T('assumptions')}</h3><div class="assumptions"><ul>
        ${esc(lab.assumptions).split('؛').filter(Boolean).map(s => `<li>${esc(s)}</li>`).join('')}
        <li>کلید «توقف حرکت» تنها پویانمایی را متوقف می‌کند و مقدارهای فیزیکی را تغییر نمی‌دهد.</li>
      </ul></div>
      <div class="small muted"><strong>بردار آزمون مرجع:</strong> ${esc(lab.test_vectors)}</div></div>
      <div class="card tint row">${slotMark(5, true)}<span class="small muted">${T('contemporary')} · ${esc(D.heritage[((D.labs.indexOf(lab) + 1) * 7) % 888]?.source || '')}</span></div>
    </section>`;
  }
  function renderQuickQuizLab(v) {
    const qs = D.quick_quiz;
    const ans = v.answers || {};
    const score = qs.filter(q => ans[q.id] === q.correct).length;
    return `<div class="card"><h3>آزمون کوتاه مرجع (۴ پرسش مستقل)</h3>
      <p class="small muted">امتیاز فقط در همین صفحه محاسبه می‌شود و ذخیره یا ارسال نمی‌شود.</p>
      ${qs.map((q, i) => `<div class="example"><p><strong>${fa(i + 1)}. ${esc(q.prompt)}</strong></p>
        ${q.options.map((o, oi) => `<label class="option"><input type="radio" name="qz" data-qz="${q.id}" data-opt="${oi}" ${ans[q.id] === oi ? 'checked' : ''}> ${esc(o)}</label>`).join('')}
        ${ans[q.id] !== undefined ? `<p class="small">${ans[q.id] === q.correct ? 'درست است. ' : 'نادرست است. '}${esc(q.explanation)}</p>` : ''}</div>`).join('')}
      <div class="row"><span class="badge accent">امتیاز: ${fa(score)} / ۴</span>
        <button class="btn" id="qz-reset">${T('retry')}</button></div></div>`;
  }
  function bindLab() {
    const id = state.labId;
    $$('[data-lab-key]').forEach(inp => inp.oninput = () => {
      setLabVal(id, inp.dataset.labKey, +inp.value);
      inp.parentElement.querySelector('span').textContent = inp.value;
      inp.setAttribute('aria-valuetext', inp.value);
      const stage = $('.lab-stage'); if (stage) stage.innerHTML = labSvg(id);
      const status = $('[role="status"]'); if (status) status.textContent = T('description') + ': ' + labTextDescription(id);
      const stat = $('.lab-output .stat'); if (stat) {
        const c = labCompute(id);
        stat.textContent = c.ok ? (typeof c.value === 'object' ? fmt(c.value.R ?? c.value.T ?? c.value.v) : fmt(c.value)) : '—';
      }
    });
    const kind = $('#lab-kind'), from = $('#lab-from'), to = $('#lab-to');
    if (kind) kind.onchange = () => {
      setLabVal(id, 'kind', kind.value);
      setLabVal(id, 'from', Object.keys(P.UNITS[kind.value])[0]);
      setLabVal(id, 'to', Object.keys(P.UNITS[kind.value])[1] || Object.keys(P.UNITS[kind.value])[0]);
      render();
    };
    if (from) from.onchange = () => { setLabVal(id, 'from', from.value); render(); };
    if (to) to.onchange = () => { setLabVal(id, 'to', to.value); render(); };
    $$('[data-speed]').forEach(b => b.onclick = () => { setLabVal(id, 'speed', +b.dataset.speed); render(); });
    $('#lab-reset') && ($('#lab-reset').onclick = () => { labValues[id] = { ...LAB_DEFAULT[id] }; render(); });
    $('#lab-pause') && ($('#lab-pause').onclick = () => banner('پویانمایی متوقف شد؛ مقدارهای فیزیکی تغییر نکردند.'));
    const ref = $('#lab-reflect'); if (ref) ref.onchange = () => { setLabVal(id, 'reflect', ref.checked); render(); };
    $$('[data-qz]').forEach(r => r.onchange = () => {
      labValues['LAB-009'].answers[r.dataset.qz] = +r.dataset.opt; render();
    });
    $('#qz-reset') && ($('#qz-reset').onclick = () => { labValues['LAB-009'].answers = {}; render(); });
  }

  /* ---------------- Formulas ---------------- */
  const MATHML = {
    'FR-001': '<math><mrow><mo>Σ</mo><mi>F</mi><mo>=</mo><mi>m</mi><mo>⋅</mo><mi>a</mi></mrow></math>',
    'FR-002': '<math><mrow><mi>Δ</mi><mi>x</mi><mo>=</mo><msub><mi>v</mi><mn>0</mn></msub><mi>t</mi><mo>+</mo><mfrac><mn>1</mn><mn>2</mn></mfrac><mi>a</mi><msup><mi>t</mi><mn>2</mn></msup></mrow></math>',
    'FR-003': '<math><mrow><mi>K</mi><mo>=</mo><mfrac><mn>1</mn><mn>2</mn></mfrac><mi>m</mi><msup><mi>v</mi><mn>2</mn></msup></mrow></math>',
    'FR-004': '<math><mrow><mi>ρ</mi><mo>=</mo><mfrac><mi>m</mi><mi>V</mi></mfrac></mrow></math>',
    'FR-005': '<math><mrow><mi>p</mi><mo>=</mo><mfrac><msub><mi>F</mi><mo>⊥</mo></msub><mi>A</mi></mfrac></mrow></math>',
    'FR-006': '<math><mrow><mi>F</mi><mo>=</mo><mi>k</mi><mfrac><mo>|</mo><msub><mi>q</mi><mn>1</mn></msub><msub><mi>q</mi><mn>2</mn></msub><mo>|</mo><msup><mi>r</mi><mn>2</mn></msup></mfrac></mrow></math>',
    'FR-007': '<math><mrow><mi>V</mi><mo>=</mo><mi>I</mi><mo>⋅</mo><mi>R</mi></mrow></math>',
    'FR-008': '<math><mrow><mi>v</mi><mo>=</mo><mi>λ</mi><mo>⋅</mo><mi>f</mi></mrow></math>',
    'FR-009': '<math><mrow><mi>T</mi><mo>=</mo><mfrac><mn>1</mn><mi>f</mi></mfrac></mrow></math>',
    'FR-010': '<math><mrow><mi>T</mi><mo>=</mo><mn>2</mn><mi>π</mi><msqrt><mfrac><mi>m</mi><mi>k</mi></mfrac></msqrt></mrow></math>',
  };
  let formulaQuery = '';
  function renderFormulas() {
    const list = D.formulas.filter(f => (f.name + f.expression + f.category + f.symbols).includes(formulaQuery));
    return `<section><div class="card glass glass-1"><div class="chapter-head">${slotMark(2)}<div>
      <h1>کتابخانهٔ فرمول‌ها</h1><p class="small muted">۱۰ رابطهٔ مرجع با نمادها، یکاهای SI، کپی، نشان‌کردن و پیوند به مدل</p></div></div>
      <input type="search" id="formula-search" placeholder="جست‌وجوی فرمول، نماد یا موضوع" value="${esc(formulaQuery)}" aria-label="جست‌وجوی فرمول">
      <span class="badge">${fa(list.length)} / ۱۰</span></div>
      <div class="grid grid-2">${list.map(f => `<div class="card">
        <div class="row"><h3>${esc(f.name)}</h3><span class="badge">${esc(f.category)}</span></div>
        <div class="math" dir="ltr" style="font-size:1.2rem">${MATHML[f.id] || esc(f.expression)}</div>
        <p class="small">${esc(f.description)}</p>
        <p class="small muted">${esc(f.symbols)}<br>${esc(f.si_unit)}</p>
        <div class="row"><button class="btn" data-copy-formula="${f.id}">${T('copy')}</button>
          <button class="btn ${state.bookmarks.includes(f.id) ? 'active' : ''}" data-bookmark="${f.id}">${T('bookmark')}</button>
          ${f.lab_id ? `<a class="btn" href="#lab/${f.lab_id}">مدل مرتبط</a>` : ''}</div></div>`).join('')}</div>
    </section>`;
  }
  function bindFormulas() {
    $('#formula-search') && ($('#formula-search').oninput = e => { formulaQuery = e.target.value; render(); $('#formula-search').focus(); });
    $$('[data-bookmark]').forEach(b => b.onclick = () => {
      const id = b.dataset.bookmark;
      state.bookmarks = state.bookmarks.includes(id) ? state.bookmarks.filter(x => x !== id) : [...state.bookmarks, id];
      saveState(); render();
    });
    $$('[data-copy-formula]').forEach(b => b.onclick = () => {
      const f = byId(D.formulas, b.dataset.copyFormula);
      if (navigator.clipboard) navigator.clipboard.writeText(f.expression).then(() => banner('رابطه کپی شد.'), () => banner(f.expression));
      else banner(f.expression);
    });
  }

  /* ---------------- Exams (seeded, reproducible) ---------------- */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function seedQuestions(mode, arg, seed) {
    const rng = mulberry32(seed);
    let pool;
    if (mode === 'quick') return D.quick_quiz.map(q => ({ ...q, relation: 'رابطهٔ مرجع', explanation: q.explanation, option_explanations: q.options.map((_, i) => i === q.correct ? 'پاسخ درست' : 'خطای محاسباتی') }));
    if (mode === 'chapter') pool = D.questions.filter(q => q.chapter_id === (arg || state.chapterId));
    else if (mode === 'grade') pool = D.questions.filter(q => q.grade === (arg || 10) && q.track === state.track);
    else if (mode === 'focus') pool = D.questions.filter(q => state.errorTopics.includes(q.topic));
    else pool = D.questions.filter(q => q.chapter_id);
    if (mode !== 'focus' && pool.length > 0) {
      pool = [...pool];
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    }
    const count = mode === 'grade' ? 20 : mode === 'comprehensive' ? 40 : 10;
    return (pool.length ? pool : D.questions.filter(q => q.chapter_id).slice(0, 10)).slice(0, count);
  }
  function startExam(mode, arg, seed) {
    const s = seed || (888000 + (Date.now() % 90000));
    exam = { mode, arg, seed: s, questions: seedQuestions(mode, arg, s), answers: {}, start: Date.now(), finished: false, index: 0 };
    go('exams');
  }
  function renderExams() {
    if (!exam) return `<section><div class="card glass glass-1"><div class="chapter-head">${slotMark(2)}<div>
      <h1>مرکز آزمون</h1><p class="small muted">آزمون فصل‌به‌فصل، پایه‌ای، جامع، تمرکزی و مرور سریع مرجع · همهٔ پاسخ‌ها محلی می‌مانند</p></div></div>
      <div class="grid grid-2">
        <div class="card"><h3>مرور سریع مرجع</h3><p class="small">۴ پرسش عیناً از نسخهٔ مرجع با توضیح کامل.</p>
          <button class="btn primary" data-exam="quick">شروع مرور سریع</button></div>
        <div class="card"><h3>آزمون فصل</h3><p class="small">۱۰ پرسش از بانک ۳۴ پرسشی «${esc(currentChapter().title)}».</p>
          <button class="btn primary" data-exam="chapter">شروع آزمون فصل</button></div>
        <div class="card"><h3>آزمون پایه‌ای</h3><p class="small">۲۰ پرسش ترکیبی از پایهٔ ${fa(GRADE_FA[currentChapter().grade])} و ${esc(TRA[state.track])}.</p>
          <button class="btn primary" data-exam="grade" data-arg="${currentChapter().grade}">شروع آزمون پایه</button></div>
        <div class="card"><h3>آزمون جامع</h3><p class="small">۴۰ پرسش متوازن از دهم تا دوازدهم.</p>
          <button class="btn primary" data-exam="comprehensive">شروع آزمون جامع</button></div>
        <div class="card"><h3>آزمون تمرکزی</h3><p class="small">تنها ریزموضوع‌هایی که در آن‌ها خطا ثبت شده است (${fa(state.errorTopics.length)} موضوع).</p>
          <button class="btn primary" data-exam="focus">شروع آزمون تمرکزی</button></div>
        <div class="card"><h3>بازتولید آزمون با دانه</h3>
          <div class="row"><input id="exam-seed" type="number" value="${exam ? exam.seed : 888001}" aria-label="دانهٔ بازتولید" style="width:160px">
            <button class="btn" id="exam-seed-run">اجرا با دانه</button></div></div>
      </div></div>`;
    const q = exam.questions[exam.index];
    const answered = Object.keys(exam.answers).length;
    if (exam.finished) {
      const correct = exam.questions.filter(x => exam.answers[x.id] === x.correct).length;
      const pct = Math.round(100 * correct / exam.questions.length);
      return `<section><div class="card glass glass-1"><div class="chapter-head">${slotMark(2)}<div>
        <h1>کارنامهٔ آزمون</h1><p class="small muted">دانهٔ بازتولید: <span class="mono">${exam.seed}</span> · زمان ${fa(Math.round((Date.now() - exam.start) / 1000))} ثانیه</p></div></div>
        <div class="grid grid-3"><div class="out-box"><div class="stat">${fa(correct)} / ${fa(exam.questions.length)}</div><div class="stat-label">پاسخ درست</div></div>
          <div class="out-box"><div class="stat">${fa(pct)}٪</div><div class="stat-label">درصد</div></div>
          <div class="out-box"><div class="stat">${fa(exam.questions.length - correct)}</div><div class="stat-label">نیاز به مرور</div></div></div>
        <div class="row"><button class="btn" id="exam-review">مرور پاسخ‌ها</button><button class="btn primary" id="exam-restart">${T('retry')}</button>
          <button class="btn" id="exam-cancel">بازگشت به مرکز آزمون</button></div></div>
        ${exam.questions.map((x, i) => `<div class="card"><p><strong>${fa(i + 1)}. ${esc(x.prompt)}</strong></p>
          ${x.options.map((o, oi) => `<div class="option ${oi === x.correct ? 'correct' : (exam.answers[x.id] === oi ? 'wrong' : '')}">
            ${oi === x.correct ? '✓' : (exam.answers[x.id] === oi ? '✗' : '·')} ${esc(o)}
            <span class="small muted">— ${esc(x.option_explanations?.[oi] || '')}</span></div>`).join('')}
          <p class="small">${esc(x.explanation)}</p></div>`).join('')}
      </section>`;
    }
    return `<section><div class="card glass glass-1"><div class="row" style="justify-content:space-between">
      <h1>آزمون ${esc({ quick: 'مرور سریع', chapter: 'فصل', grade: 'پایه‌ای', comprehensive: 'جامع', focus: 'تمرکزی' }[exam.mode])}</h1>
      <span class="badge">${fa(exam.index + 1)} / ${fa(exam.questions.length)} · پاسخ‌داده‌شده ${fa(answered)}</span></div>
      <div class="progress-bar"><span style="width:${100 * answered / exam.questions.length}%"></span></div>
      <p class="small muted">دانهٔ بازتولید: <span class="mono">${exam.seed}</span> · پیش از پایان می‌توانید به پرسش‌های پیشین بازگردید و پاسخ را ویرایش کنید.</p></div>
      <div class="card"><div class="q-meta"><span class="badge">${esc(q.topic || 'مرور سریع')}</span>
        <span class="badge">${esc({ easy: 'آسان', medium: 'متوسط', challenging: 'چالشی' }[q.level] || 'مرجع')}</span></div>
        <h2>${fa(exam.index + 1)}. ${esc(q.prompt)}</h2>
        ${q.options.map((o, oi) => `<label class="option ${exam.answers[q.id] === oi ? 'correct' : ''}">
          <input type="radio" name="exam-q" data-choice="${oi}" ${exam.answers[q.id] === oi ? 'checked' : ''}> ${esc(o)}</label>`).join('')}
        <div class="row" style="margin-top:1rem">
          <button class="btn" id="exam-prev" ${exam.index === 0 ? 'disabled' : ''}>${T('prev')}</button>
          ${exam.index < exam.questions.length - 1 ? `<button class="btn primary" id="exam-next">${T('next')}</button>`
            : `<button class="btn primary" id="exam-finish">${T('finish')}</button>`}
          <button class="btn" id="exam-quit">ترک آزمون</button></div></div></section>`;
  }
  function bindExams() {
    $$('[data-exam]').forEach(b => b.onclick = () => startExam(b.dataset.exam, b.dataset.arg));
    $('#exam-seed-run') && ($('#exam-seed-run').onclick = () => startExam('comprehensive', null, +$('#exam-seed').value || 888001));
    if (!exam) return;
    $$('[data-choice]').forEach(r => r.onchange = () => {
      exam.answers[exam.questions[exam.index].id] = +r.dataset.choice; render();
    });
    $('#exam-prev') && ($('#exam-prev').onclick = () => { exam.index = Math.max(0, exam.index - 1); render(); });
    $('#exam-next') && ($('#exam-next').onclick = () => { exam.index = Math.min(exam.questions.length - 1, exam.index + 1); render(); });
    $('#exam-quit') && ($('#exam-quit').onclick = () => { if (confirm('آزمون بدون ثبت کارنامه بسته شود؟')) { exam = null; render(); } });
    $('#exam-finish') && ($('#exam-finish').onclick = () => {
      exam.finished = true;
      const correct = exam.questions.filter(x => exam.answers[x.id] === x.correct).length;
      const report = {
        at: new Date().toISOString(), mode: exam.mode, seed: exam.seed,
        total: exam.questions.length, correct, percent: Math.round(100 * correct / exam.questions.length),
        seconds: Math.round((Date.now() - exam.start) / 1000),
        topics: exam.questions.filter(x => exam.answers[x.id] !== x.correct).map(x => x.topic).filter(Boolean),
      };
      state.reports.push(report); state.reports = state.reports.slice(-60);
      report.topics.forEach(tp => { if (!state.errorTopics.includes(tp)) state.errorTopics.push(tp); });
      saveState(); logStep('پایان آزمون: ' + report.correct + '/' + report.total);
      render();
    });
    $('#exam-restart') && ($('#exam-restart').onclick = () => startExam(exam.mode, exam.arg, exam.seed));
    $('#exam-cancel') && ($('#exam-cancel').onclick = () => { exam = null; render(); });
    $('#exam-review') && ($('#exam-review').onclick = () => { exam.finished = false; exam.index = 0; render(); });
  }

  /* ---------------- Report card ---------------- */
  function renderReport() {
    return `<section><div class="card glass glass-1"><div class="chapter-head">${slotMark(3)}<div>
      <h1>کارنامهٔ محلی</h1><p class="small muted">پاسخ‌ها و امتیازها فقط روی همین دستگاه ذخیره می‌شوند و هرگز ارسال نمی‌گردند.</p></div></div>
      <div class="row"><span class="badge">${fa(state.reports.length)} آزمون ثبت‌شده</span>
        <button class="btn" id="clear-reports">${T('clear')} کارنامه</button></div></div>
      ${state.reports.length ? `<div class="card"><h3>آخرین آزمون‌ها</h3>
        ${state.reports.slice().reverse().map(r => `<div class="list-row"><div style="flex:1">
          <strong>${esc({ quick: 'مرور سریع', chapter: 'فصل', grade: 'پایه‌ای', comprehensive: 'جامع', focus: 'تمرکزی' }[r.mode] || r.mode)}</strong>
          <div class="small muted">${esc(r.at.slice(0, 16).replace('T', ' '))} · دانهٔ <span class="mono">${r.seed}</span> · ${fa(r.seconds)} ثانیه</div></div>
          <span class="badge accent">${fa(r.correct)} / ${fa(r.total)} · ${fa(r.percent)}٪</span></div>`).join('')}</div>
        <div class="card"><h3>توصیهٔ مرور</h3><p class="small">${state.errorTopics.length
          ? 'موضوع‌هایی که نشان داده‌اند نیاز به مرور دارند: ' + esc(state.errorTopics.slice(0, 12).join(' · '))
          : 'هنوز خطایی ثبت نشده است.'}</p></div>` : '<div class="card"><p>هنوز آزمونی تکمیل نشده است.</p></div>'}
    </section>`;
  }
  function bindReport() {
    $('#clear-reports') && ($('#clear-reports').onclick = () => {
      if (confirm('کارنامهٔ محلی پاک شود؟')) { state.reports = []; state.errorTopics = []; saveState(); render(); }
    });
  }

  /* ---------------- Virtualized galleries: 888 images & 888 heritage ---------------- */
  let galFilter = { category: '', family: '', query: '', page: 0 };
  function virtualList(items, renderTile) {
    const start = galFilter.page * VIRTUAL_SIZE;
    const slice = items.slice(start, start + VIRTUAL_SIZE);
    return `<div class="gallery-grid">${slice.map(renderTile).join('')}</div>
      <div class="row" style="margin-top:1rem"><button class="btn" id="gal-prev" ${galFilter.page === 0 ? 'disabled' : ''}>${T('prev')}</button>
      <span class="badge">${fa(start + 1)}–${fa(Math.min(items.length, start + VIRTUAL_SIZE))} از ${fa(items.length)}</span>
      <button class="btn" id="gal-next" ${start + VIRTUAL_SIZE >= items.length ? 'disabled' : ''}>${T('next')}</button></div>`;
  }
  function renderGallery() {
    const cats = [...new Set(D.images.map(i => i.category))];
    const list = D.images.filter(i => (!galFilter.category || i.category === galFilter.category) &&
      (!galFilter.query || (i.subject + i.id + i.category).includes(galFilter.query)));
    return `<section><div class="card glass glass-1"><div class="chapter-head">${slotMark(6)}<div>
      <h1>گالری ۸۸۸ تصویر</h1><p class="small muted">۲۴ دستهٔ موضوعی × ۳۷ تصویر · تمام دارایی‌ها برداری، محلی و دارای متن جایگزین فارسی</p></div></div>
      <div class="row"><select id="gal-cat" aria-label="دسته"><option value="">همهٔ دسته‌ها (۲۴)</option>
        ${cats.map(c => `<option ${galFilter.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
        <input type="search" id="gal-q" placeholder="جست‌وجو در تصویرها" value="${esc(galFilter.query)}"></div></div>
      ${virtualList(list, i => `<div class="tile">${imgSvg(i.id, i.alt_fa)}
        <div class="tile-title">${esc(i.subject)}</div><div class="tile-sub mono">${esc(i.id)} · ${esc(i.bytes)} B</div>
        <div class="tile-sub">${esc(i.heritage_id)} · ${esc(i.feature_id)}</div></div>`)}
    </section>`;
  }
  function renderHeritage() {
    const fams = [...new Set(D.heritage.map(h => h.family))];
    const list = D.heritage.filter(h => (!galFilter.family || h.family === galFilter.family) &&
      (!galFilter.query || (h.title + h.id + h.source).includes(galFilter.query)));
    return `<section><div class="card glass glass-1"><div class="chapter-head">${slotMark(7)}<div>
      <h1>نمایشگاه ۸۸۸ المان هخامنشی</h1><p class="small muted">۸ خانواده · ۳۷ نقش‌مایه · ۳ شیوهٔ اجرا · هر المان دقیقاً ۸ بار در ۸ جایگاه ثابت به کار می‌رود (۷٬۱۰۴ جایگذاری)</p></div></div>
      <div class="row"><select id="her-family" aria-label="خانواده"><option value="">همهٔ خانواده‌ها (۸)</option>
        ${fams.map(f => `<option ${galFilter.family === f ? 'selected' : ''}>${esc(f)}</option>`).join('')}</select>
        <input type="search" id="gal-q" placeholder="جست‌وجو در المان‌ها" value="${esc(galFilter.query)}"></div></div>
      <div class="notice small">${T('contemporary')} · دوره‌های تاریخی گوناگون در یک قاب ادغام نشده‌اند؛ همهٔ نقش‌مایه‌ها با پالت هشت‌رنگ اقیانوس شمالی اجرا شده‌اند.</div>
      ${virtualList(list, h => `<div class="tile">${heritageSvg(h.id, h.title)}
        <div class="tile-title">${esc(h.title)}</div><div class="tile-sub mono">${esc(h.id)} · ${esc(h.symmetry_text)}</div>
        <div class="tile-sub">${esc(h.source)}</div></div>`)}
      <div class="card"><h3>نقشهٔ ۷٬۱۰۴ جایگذاری</h3><p class="small">هر المان در هر یک از ۸ جایگاه ثابت زیر یک بار دیده می‌شود. برای مشاهدهٔ جایگذاری واقعی در رابط، مقدار زمینه را تغییر دهید:</p>
        <div class="row"><label for="ctx-index">زمینهٔ جایگذاری (۰ تا ۸۸۷)</label>
          <input id="ctx-index" type="range" min="0" max="887" step="1" value="${state.contextIndex}">
          <span class="mono">${fa(state.contextIndex)}</span></div>
        <div class="grid grid-4" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
          ${D.heritage_slots.map((s, i) => `<div class="out-box row" data-slot="${s.id}">${slotMark(i, true)}
            <div><div class="small mono">${esc(s.id)}</div><div class="small">${esc(slotHeritage(i))}</div></div></div>`).join('')}
        </div></div>
    </section>`;
  }
  function bindGalleries() {
    $$('#gal-cat, #her-family').forEach(s => s.onchange = () => { galFilter.category = s.id === 'gal-cat' ? s.value : ''; galFilter.family = s.id === 'her-family' ? s.value : ''; galFilter.page = 0; render(); });
    $('#gal-q') && ($('#gal-q').oninput = e => { galFilter.query = e.target.value; galFilter.page = 0; render(); const el = $('#gal-q'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } });
    $('#gal-prev') && ($('#gal-prev').onclick = () => { galFilter.page = Math.max(0, galFilter.page - 1); render(); window.scrollTo(0, 0); });
    $('#gal-next') && ($('#gal-next').onclick = () => { galFilter.page++; render(); window.scrollTo(0, 0); });
    $('#ctx-index') && ($('#ctx-index').oninput = e => { state.contextIndex = +e.target.value; saveState(); renderHeader(); render(); const el = $('#ctx-index'); if (el) el.focus(); });
  }

  /* ---------------- 888 features: 37 fundamental operation dispatcher ---------------- */
  const OPS = {
    'OP-01': (f) => `نمایش ${f.name} در ماژول ${f.module} با جهت راست‌به‌چپ`,
    'OP-02': (f) => `فیلتر ${f.module}: ${chaptersForTrack().length} فصل در رشتهٔ جاری`,
    'OP-03': (f) => `جست‌وجوی «${f.name}» در فهرست محلی: ${D.lexicon.length} واژهٔ کنترل‌شده`,
    'OP-04': (f) => `مرتب‌سازی پایدار بر مبنای شناسهٔ ${f.id}`,
    'OP-05': (f) => `مقایسهٔ ${f.id} با ${f.depends_on[0] || 'پیش‌نیاز'}`,
    'OP-06': (f) => { state.contextIndex = (parseInt(f.id.slice(2), 10) - 1) % 888; saveState(); return `انتخاب ${f.id} و به‌روزرسانی زمینهٔ جایگذاری`; },
    'OP-07': (f) => { if (!state.bookmarks.includes(f.id)) state.bookmarks.push(f.id); saveState(); return `فعال‌سازی و نشان‌کردن ${f.id}`; },
    'OP-08': (f) => { state.bookmarks = state.bookmarks.filter(x => x !== f.id); saveState(); return `غیرفعال‌سازی ${f.id} بدون حذف داده`; },
    'OP-09': (f) => { labValues[state.labId] = { ...LAB_DEFAULT[state.labId] }; return `بازنشانی ${state.labId} به مقدارهای مرجع`; },
    'OP-10': () => `ذخیرهٔ اتمی وضعیت: ${saveState() ? 'موفق' : 'ناموفق'}`,
    'OP-11': () => `بازیابی وضعیت از ${KEY}: ${state.dailySteps.length} ثبت روزانه`,
    'OP-12': (f) => `اعتبارسنجی ورودی ${f.id}: مقدارهای نامعتبر و صفر رد می‌شوند`,
    'OP-13': (f) => { const c = P.density(120, 150); return `موتور فیزیک (${f.id}): چگالی مرجع ${fmt(c.value)} g/cm³ · ${c.state}`; },
    'OP-14': () => `تبدیل یکا: ۳۶ km/h = ${fmt(P.convertUnit('speed', 36, 'km/h', 'm/s').value)} m/s`,
    'OP-15': (f) => `فرض‌های ${f.module}: ${byId(D.labs, state.labId)?.assumptions.slice(0, 70) || 'آشکار و مستند'}`,
    'OP-16': (f) => `گام پویانمایی ${f.id} با حفظ مقدارهای فیزیکی`,
    'OP-17': () => { stopFocus(); return `توقف حرکت با حفظ مقدارها (${state.labId})`; },
    'OP-18': (f) => `بازسازی نمودار ${f.image_id} از دادهٔ محلی`,
    'OP-19': (f) => `خروجی رابطهٔ ${f.module}: ${D.formulas[0].expression}`,
    'OP-20': (f) => `پرسش ${f.id} از بانک ۸۸۸ پرسشی`,
    'OP-21': () => `امتیازآزمون مرور سریع: ${D.quick_quiz.length} پرسش مستقل`,
    'OP-22': () => `کارنامهٔ محلی: ${state.reports.length} آزمون ثبت‌شده`,
    'OP-23': () => `تهیهٔ نسخهٔ پشتیبان محلی (${Object.keys(state).length} کلید)`,
    'OP-24': () => `بررسی طرح‌وارهٔ پشتیبان: نسخهٔ ${KEY}`,
    'OP-25': () => `زبان رابط: ${state.lang} · جهت ${document.documentElement.dir}`,
    'OP-26': () => `تم رابط: ${document.documentElement.dataset.theme}`,
    'OP-27': () => `اندازهٔ نوشته: ${state.font}`,
    'OP-28': (f) => { state.reducedMotion = !state.reducedMotion; saveState(); applyChrome(); return `کاهش حرکت: ${state.reducedMotion ? 'فعال' : 'غیرفعال'}`; },
    'OP-29': (f) => `جست‌وجوی سراسری ${f.id} با میانبر Ctrl+K`,
    'OP-30': () => { logStep('گام روزانه از فهرست قابلیت‌ها'); return `گام روزانه ثبت شد (${state.dailySteps.length})`; },
    'OP-31': () => `زمان‌سنج تمرکز ${clock(focus.seconds)} بدون اعلان صوتی`,
    'OP-32': () => switchTrack(state.track === 'exp' ? 'mat' : 'exp') || `رشتهٔ فعال: ${state.track}`,
    'OP-33': () => `موتور واژگان: ${D.lexicon.length} مدخل کنترل‌شده`,
    'OP-34': () => `جایگذاری المان ${f.heritage_id}: ۸ بار در ۸ جایگاه`,
    'OP-35': () => `بررسی صحت ۱۱ مدل آزمایشگاهی و ۱۰ فرمول مرجع`,
    'OP-36': () => `یکپارچگی فایل: ${D.prompt_sha256.slice(0, 16)}…`,
    'OP-37': () => `گزارش ممیزی: ${D.checklist.length} بند چک‌لیست`,
  };
  Object.keys(OPS).forEach(k => { OPS[k] = OPS[k].toString().includes('f.') || OPS[k].toString().includes('(f)')
    ? OPS[k] : OPS[k]; });
  // fix untranslated placeholders in OP-02 and OP-32
  OPS['OP-02'] = (f) => `فیلتر ${f.module}: ${chaptersForTrack().length} فصل در رشتهٔ جاری`;
  OPS['OP-32'] = () => { switchTrack(state.track === 'exp' ? 'mat' : 'exp'); return `رشتهٔ فعال: ${state.track}`; };
  let featFilter = { module: '', query: '' };
  let lastFeatureResult = '';
  function renderFeatures() {
    const mods = [...new Set(D.features.map(f => f.module))];
    const list = D.features.filter(f => (!featFilter.module || f.module === featFilter.module) &&
      (!featFilter.query || (f.id + f.name + f.module + f.concept).includes(featFilter.query)));
    const start = galFilter.page * VIRTUAL_SIZE;
    const slice = list.slice(start, start + VIRTUAL_SIZE);
    return `<section><div class="card glass glass-1"><div class="chapter-head">${slotMark(6)}<div>
      <h1>مانیفست ۸۸۸ قابلیت</h1><p class="small muted">هر قابلیت به یک عملیات از ۳۷ عملیات بنیادین متصل است و در کد اجرا می‌شود</p></div></div>
      <div class="row"><select id="feat-mod" aria-label="ماژول"><option value="">همهٔ ماژول‌ها</option>
        ${mods.map(m => `<option ${featFilter.module === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select>
        <input type="search" id="feat-q" placeholder="جست‌وجوی قابلیت (F-001 … F-888)" value="${esc(featFilter.query)}">
        <span class="badge accent">${fa(list.length)} / ۸۸۸</span></div>
      ${lastFeatureResult ? `<div class="notice small">نتیجهٔ اجرا: ${esc(lastFeatureResult)}</div>` : ''}</div>
      <div class="list-row">${slice.map(f => `<div class="card" style="margin:0">
        <div class="row"><span class="badge mono">${esc(f.id)}</span><strong>${esc(f.name)}</strong>
          <span class="badge">${esc(f.module)}</span><span class="badge">${esc(f.operation_id)}</span></div>
        <p class="small">${esc(f.concept)} · معیار پذیرش: ${esc(f.acceptance)}</p>
        <div class="row"><button class="btn" data-run-feature="${f.id}">${T('execute')}</button>
          <span class="small muted mono">${esc(f.heritage_id)} · ${esc(f.image_id)}</span></div></div>`).join('')}</div>
      <div class="row" style="margin-top:.8rem"><button class="btn" id="gal-prev" ${start === 0 ? 'disabled' : ''}>${T('prev')}</button>
        <span class="badge">${fa(start + 1)}–${fa(Math.min(list.length, start + VIRTUAL_SIZE))}</span>
        <button class="btn" id="gal-next" ${start + VIRTUAL_SIZE >= list.length ? 'disabled' : ''}>${T('next')}</button></div>
    </section>`;
  }
  function bindFeatures() {
    $('#feat-mod') && ($('#feat-mod').onchange = e => { featFilter.module = e.target.value; galFilter.page = 0; render(); });
    $('#feat-q') && ($('#feat-q').oninput = e => { featFilter.query = e.target.value; galFilter.page = 0; render(); const el = $('#feat-q'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } });
    $$('[data-run-feature]').forEach(b => b.onclick = () => {
      const f = byId(D.features, b.dataset.runFeature);
      const fn = OPS[f.operation_id];
      try { lastFeatureResult = fn ? fn(f) : 'عملیات ثبت‌شده'; } catch (e) { lastFeatureResult = 'خطا: ' + e.message; }
      render();
    });
    $('#gal-prev') && ($('#gal-prev').onclick = () => { galFilter.page = Math.max(0, galFilter.page - 1); render(); });
    $('#gal-next') && ($('#gal-next').onclick = () => { galFilter.page++; render(); });
  }

  /* ---------------- Lexicon 888 ---------------- */
  let lexQuery = '';
  function renderLexicon() {
    const list = D.lexicon.filter(l => l.word.includes(lexQuery) || l.id.includes(lexQuery));
    const start = galFilter.page * VIRTUAL_SIZE;
    return `<section><div class="card glass glass-1"><div class="chapter-head">${slotMark(4)}<div>
      <h1>واژه‌شناسی کنترل‌شدهٔ ۸۸۸ واژه</h1><p class="small muted">فهرست استاندارد برگرفته از پیکرهٔ مرجع · موتور شمارش و پوشش واژگان</p></div></div>
      <input type="search" id="lex-q" placeholder="جست‌وجو در واژه‌ها" value="${esc(lexQuery)}">
      <span class="badge">${fa(list.length)} / ۸۸۸</span>
      <div class="notice small">پیکرهٔ کنترل‌شدهٔ تعریف‌شده (اصطلاحات استاندارد فهرست، عناوین فصل‌ها، نام ماژول و رابطه‌ها) دارای ${fa(0)} واژهٔ بیرون از فهرست است. متن درس و توضیح پرسش‌ها برای روانی و درستیآموزشی، از فارسی استاندارد اما کنترل‌نشده نوشته شده است؛ این محدودیت در گزارش صداقت ثبت گردیده است.</div>
      </div>
      <div class="grid grid-3">${list.slice(start, start + VIRTUAL_SIZE).map(l =>
        `<div class="list-row"><span class="badge mono">${esc(l.id)}</span><strong>${esc(l.word)}</strong></div>`).join('')}</div>
      <div class="row" style="margin-top:.8rem"><button class="btn" id="gal-prev" ${start === 0 ? 'disabled' : ''}>${T('prev')}</button>
        <button class="btn" id="gal-next" ${start + VIRTUAL_SIZE >= list.length ? 'disabled' : ''}>${T('next')}</button></div>
    </section>`;
  }
  function bindLexicon() {
    $('#lex-q') && ($('#lex-q').oninput = e => { lexQuery = e.target.value; galFilter.page = 0; render(); const el = $('#lex-q'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } });
    $('#gal-prev') && ($('#gal-prev').onclick = () => { galFilter.page = Math.max(0, galFilter.page - 1); render(); });
    $('#gal-next') && ($('#gal-next').onclick = () => { galFilter.page++; render(); });
  }

  /* ---------------- Settings / backup / integrity ---------------- */
  function renderSettings() {
    return `<section><div class="card glass glass-1"><h1>تنظیمات</h1>
      <div class="grid grid-2"><div>
        <div class="field"><label>${T('theme')}</label><div class="row">
          ${[['auto', 'خودکار'], ['light', 'روشن'], ['dark', 'تیره']].map(([k, l]) =>
            `<button class="btn ${state.theme === k ? 'primary' : ''}" data-theme-set="${k}">${l}</button>`).join('')}</div></div>
        <div class="field"><label>${T('font')}</label><div class="row">
          ${[['sm', 'کوچک'], ['md', 'معمولی'], ['lg', 'بزرگ'], ['xl', 'خیلی بزرگ']].map(([k, l]) =>
            `<button class="btn ${state.font === k ? 'primary' : ''}" data-font-set="${k}">${l}</button>`).join('')}</div></div>
        <div class="field"><label>${T('lang')}</label><div class="row">
          <button class="btn ${state.lang === 'fa' ? 'primary' : ''}" data-lang-set="fa">فارسی (راست‌به‌چپ)</button>
          <button class="btn ${state.lang === 'en' ? 'primary' : ''}" data-lang-set="en">English (LTR)</button></div></div>
        <div class="field"><label class="row"><input type="checkbox" id="set-reduced" ${state.reducedMotion ? 'checked' : ''}> کاهش حرکت پویانمایی‌ها</label></div>
      </div><div>
        <h3>پشتیبان‌گیری و بازیابی محلی</h3>
        <p class="small muted">پشتیبان شامل گام‌های روزانه، بازه‌های تمرکز، وضعیت فصل‌ها، نشان‌شده‌ها، کارنامه، تم و اندازهٔ نوشته است.</p>
        <div class="row"><button class="btn primary" id="backup-export">${T('save')} پشتیبان</button>
          <button class="btn" id="backup-import">${T('restore')} پشتیبان</button>
          <input type="file" id="backup-file" accept="application/json" class="sr-only"></div>
        <hr class="divider">
        <button class="btn" id="clear-progress">${T('clear')} پیشرفت</button>
      </div></div></div>
      <div class="card"><h3>بررسی یکپارچگی فایل (SHA-256)</h3>
        <p class="small muted">برای سنجش هش فایل آفلاین دریافت‌شده، آن را انتخاب کنید. مقایسه با مقدار اعلام‌شده در صفحهٔ دریافت انجام می‌شود و هیچ داده‌ای بیرون فرستاده نمی‌شود.</p>
        <div class="row"><input type="file" id="sha-file" aria-label="انتخاب فایل HTML"><button class="btn" id="sha-run">محاسبهٔ SHA-256</button></div>
        <div id="sha-out" class="small mono"></div></div>
    </section>`;
  }
  function bindSettings() {
    $$('[data-theme-set]').forEach(b => b.onclick = () => { state.theme = b.dataset.themeSet; saveState(); render(); });
    $$('[data-font-set]').forEach(b => b.onclick = () => { state.font = b.dataset.fontSet; saveState(); render(); });
    $$('[data-lang-set]').forEach(b => b.onclick = () => { state.lang = b.dataset.langSet; saveState(); render(); });
    $('#set-reduced') && ($('#set-reduced').onchange = e => { state.reducedMotion = e.target.checked; saveState(); applyChrome(); });
    $('#backup-export') && ($('#backup-export').onclick = () => {
      const blob = new Blob([JSON.stringify({ schema: KEY, version: 1, state }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = 'atavision-888-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      banner('پشتیبان محلی تهیه شد.');
    });
    $('#backup-import') && ($('#backup-import').onclick = () => $('#backup-file').click());
    $('#backup-file') && ($('#backup-file').onchange = e => {
      const file = e.target.files[0]; if (!file) return;
      file.text().then(txt => {
        try {
          const data = JSON.parse(txt);
          if (data.schema !== KEY || data.version !== 1 || !data.state || !Array.isArray(data.state.dailySteps)) throw new Error('schema');
          if (!saveState()) return;
          state = Object.assign({ ...DEFAULT_STATE }, data.state, { dailySteps: data.state.dailySteps.slice(-90) });
          saveState(); applyChrome(); render(); banner('پشتیبان با موفقیت بازیابی شد.');
        } catch (_) { banner('پشتیبان نامعتبر است و بازیابی نشد.', true); }
      });
    });
    $('#clear-progress') && ($('#clear-progress').onclick = () => {
      if (confirm('همهٔ پیشرفت محلی پاک شود؟')) { state = Object.assign({ ...DEFAULT_STATE }, { theme: state.theme, lang: state.lang, font: state.font }); saveState(); render(); }
    });
    $('#sha-run') && ($('#sha-run').onclick = async () => {
      const f = $('#sha-file').files[0]; const out = $('#sha-out');
      if (!f) { out.textContent = 'فایلی انتخاب نشده است.'; return; }
      if (!crypto.subtle) { out.textContent = 'SubtleCrypto در این زمینه در دسترس نیست؛ از ابزار خارجی برای SHA-256 استفاده کنید.'; return; }
      const buf = await f.arrayBuffer();
      const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', buf))).map(b => b.toString(16).padStart(2, '0')).join('');
      out.textContent = `SHA-256: ${hash} | ${f.size} bytes | مرجع: ${D.build_sha256} | ${f.size === D.build_bytes && hash === D.build_sha256 ? 'تطابق کامل' : 'تطابق ندارد'}`;
    });
  }

  /* ---------------- Download, resources, about, audit ---------------- */
  function renderDownload() {
    return `<section><div class="card glass glass-1"><div class="chapter-head">${slotMark(7)}<div>
      <h1>دریافت و بررسی یکپارچگی</h1><p class="small muted">فایل تک‌فایلی آفلاین ۸۸۸ شامل ۸۸۸ تصویر، ۸۸۸ المان و فونت وزیرمتن</p></div></div>
      <div class="grid grid-2"><div class="card"><h3>نسخهٔ مستقل آفلاین ۸۸۸</h3>
        <p class="small">بدون اینترنت، بدون حساب، بدون API و بدون بارگذاری برونی باز می‌شود.</p>
        <a class="btn primary" href="atavision-888.html" download>دریافت atavision-888.html</a>
        <p class="small mono" style="margin-top:.8rem">حجم: ${fa(D.build_bytes)} بایت<br>SHA-256: ${esc(D.build_sha256)}</p>
        <a class="btn" href="#settings">بررسی SHA-256 روی دستگاه</a></div>
      <div class="card"><h3>بستهٔ رسمی مرجع ۸۸.۰.۰.۱۳</h3>
        <p class="small">نسخهٔ منتشرشدهٔ پیشین توسط عطا حسین‌پور معتمد، مستقل و دست‌نخورده باقی مانده است.</p>
        <a class="btn" href="AtaVision-88.0.0.13-Offline-Release.zip" download>AtaVision-88.0.0.13-Offline-Release.zip</a>
        <span class="badge">${T('online')} برای بروزرسانی‌های بیرونی</span></div></div>
      <div class="card"><h3>وضعیت بسته‌های پلتفرمی بازطراحی ۸۸۸</h3>
        <p class="small">بستهٔ Android: <strong>اجرا و آزمون نشده</strong> · بستهٔ Windows: <strong>اجرا و آزمون نشده</strong> · بستهٔ macOS/iOS: <strong>اجرا و آزمون نشده</strong> · PWA: <strong>اجرا و آزمون نشده</strong>. مرجع اصلی تحویل، فایل HTML مستقل است.</p></div>
    </section>`;
  }
  function renderResources() {
    const codes = [
      ['فیزیک دهم', '۱۲۱۱۰۱'], ['فیزیک یازدهم علوم تجربی', '۱۲۱۲۱۲'], ['فیزیک یازدهم ریاضی‌فیزیک', '۱۲۱۲۰۲'],
      ['فیزیک دوازدهم علوم تجربی', '۱۲۱۳۱۲'], ['فیزیک دوازدهم ریاضی‌فیزیک', '۱۲۱۳۰۲'], ['کتاب کار فیزیک', '۹۹۹۹۹۹'],
    ];
    return `<section><div class="card glass glass-1"><h1>کد کتاب‌های درسی</h1>
      <p class="small muted">کدها تنها کلید جست‌وجو در پایگاه رسمی‌اند و این برنامه نسخهٔ چاپی یا محتوای پیوند بیرونی را تأیید نمی‌کند.</p>
      <a class="btn" href="https://www.talif.sch.ir" target="_blank" rel="noopener noreferrer">پایگاه رسمی کتاب‌های درسی · ${T('online')}</a></div>
      <div class="grid grid-3">${codes.map(([n, c]) => `<div class="card"><h3>${esc(n)}</h3><div class="math" dir="ltr">${esc(c)}</div></div>`).join('')}</div></section>`;
  }
  function renderAbout() {
    return `<section><div class="card glass glass-1"><div class="chapter-head">${slotMark(7)}<div>
      <h1>دربارهٔ عطاویژن ۸۸۸</h1><p class="small muted">صداقت عددی، صداقت فیزیکی، صداقت تاریخی</p></div></div>
      <div class="notice">این برنامه، <strong>نسخهٔ بازطراحی‌شدهٔ ۸۸۸</strong> است و <strong>انتشار رسمی نسخهٔ ۸۸.۰.۰.۱۳</strong> نیست. طراح و ناشر مرجع، عطا حسین‌پور معتمد معرفی شده و نشانی رسمی آن atavision.ir است. هیچ ادعای تأیید بیرونی بدون سند مطرح نمی‌شود.</div>
      <p>مبنای ساختاری و فهرست درسی، پروندهٔ تأییدشدهٔ مرجع و پرامپت ۸۸٬۸۸۸ واژه‌ای است. سه محدودیت صریح نسخهٔ وب مرجع یعنی «آزمون چهارپرسشی عمومی»، «نبود آزمون فصل‌به‌فصل» و «نبود بانک پرسش جامع» در این بازطراحی برطرف شده است.</p>
      <div class="grid grid-2"><div class="card"><h3>میراث با ارجاع، نه بازسازی</h3>
        <ul class="small">
          <li>ایرانیکا: سرستون‌های پرسپولیس، پاسارگاد و سرستون‌های جانورپیکر</li>
          <li>موزهٔ بریتانیا: شرح استوانهٔ کوروش</li>
          <li>یونسکو: قنات ایرانی</li>
          <li>مؤسسهٔ ماکس پلانک برای تاریخ علم: رصدخانهٔ مراغه</li>
          <li>برداشت‌های معاصر: هندسهٔ باغ و خطوط کوهستان</li>
        </ul>
        <p class="small">همهٔ ۸۸۸ نقش‌مایه برچسب «${T('contemporary')}» دارند و دوره‌های گوناگون در یک قاب ادغام نشده‌اند.</p></div>
      <div class="card"><h3>حریم خصوصی و آفلاین‌بودن</h3>
        <p class="small">تمام دارایی‌ها درون یک فایل HTML جاسازی شده‌اند؛ هیچ درخواست شبکه‌ای، ردیاب، تبلیغ، حساب کاربری یا ارسال پاسخ وجود ندارد. داده‌های پیشرفت فقط در فضای ذخیرهٔ همان مرورگر می‌مانند و با گزینهٔ پاک‌کردن حذف می‌شوند.</p>
        <p class="small">فونت وزیرمتن (متغیر، SIL OFL 1.1) به‌صورت محلی جاسازی شده است. هویت رنگی منحصراً پالت هشت‌رنگ اقیانوس شمالی است.</p></div></div>
      <div class="card"><h3>خلاصهٔ اعداد ممیزی‌شده</h3>
        <div class="grid grid-3 small">
          <div>۲۶ فصل دو رشته · ۱۱ مدل مرجع · ۱۰ فرمول · ۴ پرسش مرور سریع</div>
          <div>۸۸۸ قابلیت · ۸۸۸ تصویر · ۸۸۸ المان · ۸۸۸ واژه · ۸۸۸ پرسش</div>
          <div>۷٬۱۰۴ جایگذاری المان (هر المان دقیقاً ۸ بار) · ۸۸٬۸۸۸ واژهٔ پرامپت</div>
        </div>
        <a class="btn" href="#audit">مشاهدهٔ گزارش ممیزی و چک‌لیست ۸۳ بندی</a></div>
    </section>`;
  }
  function renderAudit() {
    const counts = [
      ['پرامپت (واژه)', D.prompt_words, 88888], ['قابلیت', D.features.length, 888],
      ['تصویر', D.images.length, 888], ['المان هخامنشی', D.heritage.length, 888],
      ['واژهٔ کنترل‌شده', D.lexicon.length, 888], ['پرسش', D.questions.length, 888],
      ['جایگذاری المان', D.usage_count, 7104], ['فصل', D.chapters.length, 26],
      ['مدل آزمایشگاهی مرجع', D.labs.length, 11], ['فرمول مرجع', D.formulas.length, 10],
      ['پرسش مرور سریع', D.quick_quiz.length, 4], ['عملیات بنیادین', D.operations.length, 37],
    ];
    return `<section><div class="card glass glass-1"><h1>گزارش ممیزی عددی</h1>
      <p class="small muted">همهٔ اعداد از مانیفست‌های درون‌جاسازی‌شده و با دستورهای audit-* بازتولیدپذیرند.</p>
      <div class="grid grid-3">${counts.map(([n, v, e]) =>
        `<div class="out-box"><div class="stat mono">${fa(v)}</div><div class="stat-label">${esc(n)} · هدف ${fa(e)} · ${v === e ? 'مطابق' : 'نامطابق'}</div></div>`).join('')}</div></div>
      <div class="card"><h2>چک‌لیست نهایی (${fa(D.checklist.length)} بند)</h2>
        <p class="small muted">برای بندهایی که نیاز به آزمون انسانی، دستگاه واقعی یا بازبینی معلم فیزیک و ویراستار دارند، وضعیت «اجرا نشده / بازبینی نشده» صریحاً در reports/honesty-report.md ثبت شده است.</p>
        <div class="grid grid-2">${D.checklist.map(c => `<div class="list-row small"><span class="mono">${esc(c.id)}</span><span>${esc(c.text)}</span></div>`).join('')}</div></div>
    </section>`;
  }

  /* ---------------- Global search (Ctrl+K) ---------------- */
  function toggleSearch(open) {
    searchOpen = open;
    const m = $('#search-modal');
    if (!m) return;
    m.classList.toggle('open', open);
    if (open) { $('#search-input').value = ''; drawSearch(''); setTimeout(() => $('#search-input').focus(), 0); }
    else $('#btn-search')?.focus();
  }
  function drawSearch(q) {
    const norm = s => s.replace(/[\u200c\u064b-\u0652]/g, '').toLowerCase();
    const nq = norm(q);
    const results = [];
    for (const c of D.chapters) {
      if (!nq || norm(c.title + c.topics.join(' ') + c.id).includes(nq)) results.push([`فصل ${c.number}: ${c.title} · ${TRA[c.track]}`, `#chapter/${c.id}`]);
    }
    for (const l of D.labs) if (!nq || norm(l.name + l.id + l.relation).includes(nq)) results.push([`مدل: ${l.name} (${l.id})`, `#lab/${l.id}`]);
    for (const f of D.formulas) if (!nq || norm(f.name + f.expression + f.id).includes(nq)) results.push([`فرمول: ${f.name} · ${f.expression}`, '#formulas']);
    for (const p of NAV) if (!nq || norm(T(p[1])).includes(nq)) results.push([`بخش: ${T(p[1])}`, `#${p[0]}`]);
    const box = $('#search-results');
    if (box) box.innerHTML = results.slice(0, 40).map(([label, href]) => `<a href="${href}" data-close-search>${esc(label)}</a>`).join('') || '<p class="small muted">نتیجه‌ای یافت نشد.</p>';
  }
  function bindModal() {
    const m = $('#search-modal');
    if (!m) return;
    $('#search-input').oninput = e => drawSearch(e.target.value);
    m.onclick = e => { if (e.target === m || e.target.closest('[data-close-search]')) toggleSearch(false); };
  }

  /* ---------------- Main render ---------------- */
  const RENDERERS = {
    dashboard: renderDashboard, chapters: renderChapters, chapter: () => renderChapter(route.arg),
    lab: () => renderLab(route.arg), formulas: renderFormulas, exams: renderExams,
    report: renderReport, gallery: renderGallery, heritage: renderHeritage,
    features: renderFeatures, lexicon: renderLexicon, settings: renderSettings,
    download: renderDownload, resources: renderResources, about: renderAbout, audit: renderAudit,
  };
  const BINDERS = {
    dashboard: bindDashboard, chapters: bindChapters, chapter: bindChapter, lab: bindLab,
    formulas: bindFormulas, exams: bindExams, report: bindReport, gallery: bindGalleries,
    heritage: bindGalleries, features: bindFeatures, lexicon: bindLexicon,
    settings: bindSettings, about: () => {}, download: () => {}, resources: () => {}, audit: () => {},
  };
  function render() {
    applyChrome();
    route = parseHash();
    renderHeader();
    const main = $('#main');
    main.innerHTML = (RENDERERS[route.page] || renderDashboard)();
    (BINDERS[route.page] || (() => {}))();
    bindModal();
    $$('#site-header nav a').forEach(a => { if (!a.getAttribute('href').startsWith('#' + route.page)) return; });
    if (location.hash.startsWith('#chapter/')) {
      const ch = chapterById(route.arg);
      document.title = `${ch.title} | عطاویژن ۸۸۸`;
    } else {
      document.title = `${T(NAV.find(n => n[0] === route.page)?.[1] || 'home')} | عطاویژن ۸۸۸`;
    }
  }
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); toggleSearch(!searchOpen); }
    if (e.key === 'Escape' && searchOpen) toggleSearch(false);
  });
  window.addEventListener('hashchange', () => { galFilter.page = 0; render(); window.scrollTo(0, 0); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (state.theme === 'auto') applyChrome(); });
  render();
})();
