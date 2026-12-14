'use strict';
/* حتى لا يُهجر — ورد القرآن اليومي */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const AR = '٠١٢٣٤٥٦٧٨٩';
const ar = n => String(n).replace(/[0-9]/g, d => AR[+d]);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LINK = 'https://mgkaas2020.github.io/quran/';
const SHARE_TEXT = 'ورد اليوم من «حتى لا يُهجر» — ' + LINK;
const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

const today = () => new Date().toISOString().slice(0, 10);

const S = {
  surahs: window.SURAHS || [],
  cache: {}, tafsirCache: {},
  surah: 1,
  settings: store.get('w.settings', { pages: 4, time: '20:00', fontSize: 34, theme: 'light' }),
  wird: store.get('w.wird', { date: today(), pages: [], streak: 0, lastDone: '', total: 0 }),
  view: 'wird'
};

function applyTheme() {
  document.documentElement.setAttribute('data-theme', S.settings.theme === 'dark' ? 'dark' : 'light');
  document.documentElement.style.setProperty('--qfs', S.settings.fontSize + 'px');
}
function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toast._x); toast._x = setTimeout(() => t.hidden = true, 2000); }

/* ---------- الورد ---------- */
function rollWird() {
  if (S.wird.date !== today()) {
    const done = S.wird.pages.length >= S.settings.pages;
    S.wird = { date: today(), pages: [], streak: done ? S.wird.streak : 0, lastDone: done ? S.wird.date : S.wird.lastDone, total: S.wird.total || 0 };
    store.set('w.wird', S.wird);
  }
}
function addPage(p) {
  rollWird();
  if (!p || S.wird.pages.includes(p)) return;
  S.wird.pages.push(p);
  S.wird.total = (S.wird.total || 0) + 1;
  if (S.wird.pages.length >= S.settings.pages && S.wird.lastDone !== today()) {
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    S.wird.streak = (S.wird.lastDone === y || S.wird.streak === 0) ? S.wird.streak + 1 : 1;
    S.wird.lastDone = today();
    toast('تمّ ورد اليوم ✔');
  }
  store.set('w.wird', S.wird);
  renderWird();
}
function renderWird() {
  rollWird();
  const done = S.wird.pages.length, target = S.settings.pages;
  $('#pagesDone').textContent = ar(done);
  $('#pagesOf').textContent = 'من ' + ar(target) + ' صفحات';
  $('#streak').textContent = ar(S.wird.streak || 0);
  $('#totalPages').textContent = ar(S.wird.total || 0);
  $('#nextTime').textContent = S.settings.time || '—';
  const pct = Math.min(1, done / target);
  $('#ringFg').style.strokeDashoffset = String(408 * (1 - pct));
  try {
    $('#hijri').textContent = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  } catch (e) { $('#hijri').textContent = new Date().toLocaleDateString('ar-EG'); }
  const left = Math.max(0, target - done);
  $('#wirdHint').textContent = left === 0
    ? 'أتممت ورد اليوم. تقبّل الله 🤍'
    : 'باقي ' + ar(left) + ' صفحة' + (S.wird.lastRead ? ' — آخر موضع: سورة ' + S.wird.lastRead.name : '') + '.';
  $('#continue').textContent = left === 0 ? 'اقرأ زيادة' : 'أكمل وردي';
}

/* ---------- المصحف ---------- */
async function fetchSurah(n) {
  if (S.cache[n]) return S.cache[n];
  const r = await fetch('https://api.alquran.cloud/v1/surah/' + n + '/editions/quran-uthmani,ar.muyassar');
  const j = await r.json();
  const uth = j.data[0].ayahs, muy = j.data[1].ayahs;
  // النص يُعرض كما هو دون أي تغيير (شرط ترخيص مشروع تنزيل)
  S.cache[n] = uth.map((a, i) => ({ t: a.text.trim(), page: a.page, juz: a.juz, n: i + 1 }));
  S.tafsirCache[n] = muy.map(a => a.text.trim());
  return S.cache[n];
}

function renderList() {
  const q = ($('#q').value || '').trim();
  const norm = s => s.replace(/[أإآ]/g, 'ا').replace(/[ىي]/g, 'ي').replace(/ة/g, 'ه');
  const items = S.surahs.filter(s => !q || norm(s.name).includes(norm(q)) || s.en.toLowerCase().includes(q.toLowerCase()) || String(s.n) === q);
  $('#slist').innerHTML = items.map(s => `<li data-s="${s.n}">
    <div class="snum">${ar(s.n)}</div>
    <div class="sname">${esc(s.name)}<div class="ssub">${esc(s.type)} • ${ar(s.ayahs)} آية</div></div>
    <div class="muted">${ar(s.n)}</div></li>`).join('');
}

async function openSurah(n, scrollAyah) {
  S.surah = n;
  const s = S.surahs[n - 1];
  show('read', 'سورة ' + s.name);
  $('#sh').innerHTML = `<div class="muted">${esc(s.type)} • ${ar(s.ayahs)} آية</div><div class="t">سورة ${esc(s.name)}</div>`;
  if (!S.cache[n]) {
    $('#mushaf').innerHTML = '<p class="note">جارٍ تحميل السورة…</p>';
    try { await fetchSurah(n); } catch (e) { $('#mushaf').innerHTML = '<p class="note">تعذّر تحميل السورة — تحقّق من الاتصال.</p>'; return; }
  }
  const ayahs = S.cache[n];
  $('#mushaf').innerHTML = ayahs.map(a => `<span class="ay" data-a="${a.n}" data-p="${a.page}">${esc(a.t)}<span class="anum">${ar(a.n)}</span></span> `).join('');
  const prev = n > 1 ? S.surahs[n - 2] : null, next = n < 114 ? S.surahs[n] : null;
  $('#readNav').innerHTML = (prev ? `<button class="btn" data-go="${prev.n}">‹ ${esc(prev.name)}</button>` : '') + (next ? `<button class="btn" data-go="${next.n}">${esc(next.name)} ›</button>` : '');
  S.wird.lastRead = { s: n, name: s.name, a: scrollAyah || 1 };
  store.set('w.wird', S.wird);
  window.scrollTo(0, 0);
  trackPages(n);
}

let tt = null;
function trackPages(n) {
  const el = $('#mushaf');
  if (el._h) window.removeEventListener('scroll', el._h);
  el._h = () => {
    clearTimeout(tt);
    tt = setTimeout(() => {
      if (S.view !== 'read') return;
      const nodes = $$('#mushaf .ay');
      const y = 120;
      let maxPage = 0;
      for (const nd of nodes) { const r = nd.getBoundingClientRect(); if (r.top < y + 200) maxPage = Math.max(maxPage, +nd.dataset.p); }
      if (maxPage) { S.currentPage = maxPage; addPage(maxPage); }
    }, 400);
  };
  window.addEventListener('scroll', el._h, { passive: true });
}

/* ---------- التفسير ---------- */
function openTafsir(ayahEl) {
  const n = S.surah, a = +ayahEl.dataset.a;
  const t = (S.tafsirCache[n] || [])[a - 1] || 'لا يوجد تفسير.';
  $('#sheet').innerHTML = `<h3>التفسير الميسر — سورة ${esc(S.surahs[n - 1].name)}، الآية ${ar(a)}</h3><div class="taf">${esc(t)}</div><p class="note">المصدر: التفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف، عبر AlQuran Cloud.</p>`;
  $('#sheet').hidden = false; $('#sbg').hidden = false;
}
function closeSheet() { $('#sheet').hidden = true; $('#sbg').hidden = true; }

/* ---------- الصور والمشاركة ---------- */
function canvasBase(W, H, title, sub) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0e4131'); g.addColorStop(1, '#04180f');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(220,187,116,.45)'; x.lineWidth = 5; x.strokeRect(44, 44, W - 88, H - 88);
  x.textAlign = 'center'; x.fillStyle = '#dcbb74'; x.font = '700 46px "Quran", serif';
  x.fillText(title, W / 2, 150);
  if (sub) { x.fillStyle = '#9fb6aa'; x.font = '400 34px system-ui, sans-serif'; x.fillText(sub, W / 2, 205); }
  x.fillStyle = '#6b7a70'; x.font = '400 26px system-ui, sans-serif';
  x.fillText('حتى لا يُهجر', W / 2, H - 96);
  x.fillStyle = '#dcbb74'; x.font = '400 24px system-ui, sans-serif';
  x.direction = 'ltr';
  x.fillText('mgkaas2020.github.io/quran', W / 2, H - 58);
  x.direction = 'rtl';
  return { c, x };
}

async function makeWirdCard() {
  await (document.fonts ? document.fonts.ready : Promise.resolve());
  rollWird();
  const W = 1080, H = 1350;
  const { c, x } = canvasBase(W, H, 'حتى لا يُهجر', 'وِردُ اليوم');
  x.fillStyle = '#dcbb74'; x.font = '700 190px system-ui, sans-serif';
  x.fillText(ar(S.wird.pages.length), W / 2, 560);
  x.fillStyle = '#9fb6aa'; x.font = '400 44px system-ui, sans-serif';
  x.fillText('من ' + ar(S.settings.pages) + ' صفحات', W / 2, 630);
  x.strokeStyle = 'rgba(220,187,116,.35)'; x.lineWidth = 3;
  x.beginPath(); x.moveTo(240, 720); x.lineTo(W - 240, 720); x.stroke();
  x.fillStyle = '#f2eee3'; x.font = '700 60px system-ui, sans-serif';
  x.fillText(ar(S.wird.streak || 0) + ' يوم متتابع', W / 2, 830);
  x.fillStyle = '#9fb6aa'; x.font = '400 36px system-ui, sans-serif';
  let hij = '';
  try { hij = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); } catch (e) {}
  x.fillText(hij, W / 2, 895);
  x.font = '400 40px "Quran", serif'; x.fillStyle = '#dcbb74';
  x.fillText('﴿ وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا ﴾', W / 2, 1090);
  return await new Promise(res => c.toBlob(b => res(b), 'image/png'));
}

function wrapAyahs(ctx, ayahs, maxW) {
  const lines = [];
  for (const a of ayahs) {
    const words = a.t.split(/\s+/).filter(Boolean);
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
      else line = test;
    }
    if (line) lines.push(line);
    lines.push('\u200F');  // فاصل بين الآيات
  }
  return lines;
}

async function makePageCard() {
  await (document.fonts ? document.fonts.ready : Promise.resolve());
  const n = S.surah;
  const ayahs = (S.cache[n] || []).slice();
  const page = S.currentPage || (S.wird.lastRead && S.wird.lastRead.page) || (ayahs[0] && ayahs[0].page) || 1;
  let pageAyahs = ayahs.filter(a => a.page === page);
  if (!pageAyahs.length) pageAyahs = ayahs.slice(0, 8);
  const W = 1080, H = 1350;
  const { c, x } = canvasBase(W, H, 'سورة ' + S.surahs[n - 1].name, 'صفحة ' + ar(page) + ' من المصحف');
  x.fillStyle = '#f2eee3';
  x.direction = 'rtl';
  x.textAlign = 'center';
  x.font = '400 46px "Quran", serif';
  const lines = wrapAyahs(x, pageAyahs, W - 200);
  const lh = 78;
  const startY = 300;
  let y = startY;
  for (const ln of lines) {
    if (y > H - 160) { x.fillStyle = '#9fb6aa'; x.font = '400 30px system-ui'; x.fillText('…', W / 2, y); break; }
    if (ln === '\u200F') { x.fillStyle = '#dcbb74'; x.font = '400 30px "Quran", serif'; x.fillText('۞', W / 2, y); x.fillStyle = '#f2eee3'; x.font = '400 46px "Quran", serif'; y += lh * 0.7; continue; }
    x.fillText(ln, W / 2, y);
    y += lh;
  }
  return await new Promise(res => c.toBlob(b => res(b), 'image/png'));
}

let SHARE_KIND = 'wird';

function shareSheetUI(kind) {
  if (kind) SHARE_KIND = kind;
  $('#sheet').innerHTML = `
    <h3>مشاركة</h3>
    <div class="row" style="margin-bottom:.6rem">
      <button class="btn" id="tkWird">كارت الورد</button>
      <button class="btn" id="tkPage">صفحة المصحف</button>
    </div>
    <img class="share-img" id="shImg" alt="معاينة الصورة" hidden>
    <p class="note" id="shWhat">جارٍ تجهيز الصورة…</p>
    <button class="btn btn-gold btn-block" id="shWa" disabled>واتساب — يفتح مشاركة الصورة</button>
    <button class="btn btn-block" id="shFb" disabled>فيسبوك — ينزّل الصورة ويفتح فيسبوك</button>
    <p class="note" id="shNote"></p>`;
  $('#sheet').hidden = false; $('#sbg').hidden = false;
  $('#tkWird').classList.toggle('btn-gold', SHARE_KIND === 'wird');
  $('#tkPage').classList.toggle('btn-gold', SHARE_KIND === 'page');
  $('#tkWird').onclick = () => shareSheetUI('wird');
  $('#tkPage').onclick = () => shareSheetUI('page');

  (async () => {
    const isPage = SHARE_KIND === 'page';
    const blob = isPage ? await makePageCard() : await makeWirdCard();
    if (!blob) { $('#shWhat').textContent = 'تعذّر توليد الصورة.'; return; }
    const url = URL.createObjectURL(blob);
    const img = $('#shImg'); img.src = url; img.hidden = false;
    const name = (isPage ? 'mushaf-page' : 'wird') + '.png';
    const file = new File([blob], name, { type: 'image/png' });
    const canFiles = !!(navigator.canShare && navigator.canShare({ files: [file] }));
    const dl = () => { const a = document.createElement('a'); a.href = url; a.download = name; a.click(); };

    $('#shWhat').innerHTML = 'اللي هيتبعت: <b>الصورة دي</b> (PNG ' + Math.round(blob.size / 1024) + ' كيلوبايت) + نص قصير فيه لينك التطبيق:<br><span dir="ltr" style="font-size:.78rem">' + esc(SHARE_TEXT) + '</span><br>واللينك مكتوب كمان جوه الصورة نفسها.';
    $('#shNote').textContent = canFiles
      ? 'واتساب: هيفتح شيت المشاركة بتاع الموبايل — اختار واتساب وهتتبعت الصورة نفسها. فيسبوك: مفيش رفع صورة مباشر من المتصفح، فبننزّل الصورة ونفتح فيسبوك ترفعها بنفسك.'
      : 'متصفحك ما بيدعمش مشاركة الصور مباشرة: واتساب هينزّل الصورة ويفتح واتساب برسالة قصيرة تبعتها مع الصورة، وفيسبوك هينزّل الصورة ويفتحه.';
    $('#shWa').disabled = false;
    $('#shFb').disabled = false;

    $('#shWa').onclick = async () => {
      if (canFiles) {
        try { await navigator.share({ files: [file], text: SHARE_TEXT }); return; }
        catch (e) { if (e && e.name === 'AbortError') return; }
      }
      dl();
      setTimeout(() => { window.open('https://wa.me/?text=' + encodeURIComponent(SHARE_TEXT), '_blank'); }, 600);
      toast('الصورة اتنزّلت — ارفقها في واتساب');
    };
    $('#shFb').onclick = () => {
      dl();
      setTimeout(() => { window.open('https://www.facebook.com/', '_blank'); }, 600);
      toast('الصورة اتنزّلت — ارفعها في فيسبوك');
    };
  })();
}

function shareMenu() { shareSheetUI('wird'); }

/* ---------- الإشعارات ---------- */
let notifTimer = null;
async function enableNotif() {
  if (!('Notification' in window)) return toast('الجهاز لا يدعم الإشعارات');
  const p = await Notification.requestPermission();
  if (p !== 'granted') return toast('لم يُسمح بالإشعارات');
  store.set('w.notif', true);
  toast('تم تفعيل التذكير اليومي');
  scheduleNotif();
}
function scheduleNotif() {
  clearInterval(notifTimer);
  notifTimer = setInterval(() => {
    if (!store.get('w.notif', false)) return;
    const now = new Date();
    const hm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    const key = 'w.notified.' + today();
    if (hm === S.settings.time && !store.get(key, false)) {
      store.set(key, true);
      rollWird();
      if (S.wird.pages.length < S.settings.pages) {
        new Notification('حتى لا يُهجر', { body: 'باقي ' + (S.settings.pages - S.wird.pages.length) + ' صفحة من ورد اليوم.' });
      }
    }
  }, 30000);
}

/* ---------- تنقّل ---------- */
function show(v, title) {
  S.view = v;
  ['wird', 'list', 'read', 'set'].forEach(k => { const el = document.getElementById('v-' + k); if (el) el.hidden = k !== v; });
  $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === (v === 'read' ? 'list' : v)));
  $('#title').textContent = title || (v === 'wird' ? 'حتى لا يُهجر' : v === 'list' ? 'المصحف' : v === 'set' ? 'الإعدادات' : '');
  $('#back').hidden = v !== 'read';
  $('#gear').hidden = v === 'set';
  window.scrollTo(0, 0);
  if (v === 'wird') renderWird();
  if (v === 'list') renderList();
  if (v === 'set') syncSettings();
}

function syncSettings() {
  $('#target').value = S.settings.pages;
  $('#rtime').value = S.settings.time;
  $('#fs').value = S.settings.fontSize;
}

/* ---------- الأحداث ---------- */
function bind() {
  $('.tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.v); });
  $('#gear').addEventListener('click', () => show('set'));
  $('#back').addEventListener('click', () => show('list'));
  $('#q').addEventListener('input', renderList);
  $('#slist').addEventListener('click', e => { const li = e.target.closest('li'); if (li) openSurah(+li.dataset.s); });
  $('#mushaf').addEventListener('click', e => { const a = e.target.closest('.ay'); if (a) openTafsir(a); });
  $('#readNav').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) openSurah(+b.dataset.go); });
  $('#sbg').addEventListener('click', closeSheet);
  $('#continue').addEventListener('click', () => { const lr = S.wird.lastRead; if (lr) openSurah(lr.s, lr.a); else show('list'); });
  $('#shareBtn').addEventListener('click', shareMenu);
  $('#sharePageBtn').addEventListener('click', () => shareSheetUI('page'));
  $('#notif').addEventListener('click', enableNotif);
  $('#target').addEventListener('change', e => { S.settings.pages = Math.max(1, Math.min(20, +e.target.value || 1)); store.set('w.settings', S.settings); renderWird(); });
  $('#rtime').addEventListener('change', e => { S.settings.time = e.target.value || '20:00'; store.set('w.settings', S.settings); renderWird(); });
  $('#fs').addEventListener('input', e => { S.settings.fontSize = +e.target.value; store.set('w.settings', S.settings); applyTheme(); });
  $('#v-set').addEventListener('click', e => { const b = e.target.closest('[data-theme]'); if (b) { S.settings.theme = b.dataset.theme; store.set('w.settings', S.settings); applyTheme(); } });
  $('#resetWird').addEventListener('click', () => { S.wird = { date: today(), pages: [], streak: 0, lastDone: '', total: 0 }; store.set('w.wird', S.wird); renderWird(); toast('تمت إعادة الضبط'); });
}

function init() {
  applyTheme();
  bind();
  show('wird');
  scheduleNotif();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
}
document.addEventListener('DOMContentLoaded', init);
