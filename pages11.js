/* قراءة صفحة صفحة: نخفي كل الآيات ما عدا الصفحة الحالية، مع تنقّل بين الصفحات */
(function () {
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function S_() { try { return S; } catch (e) { return null; } }
  var PAGE = null, SU = null, NODES = [], expected = -1;

  function ayahs() { return Array.prototype.slice.call(document.querySelectorAll('#mushaf .ay')); }
  function orderNodes() { NODES = ayahs(); }
  function pagesNow() {
    var seen = [], out = [];
    (NODES.length ? NODES : ayahs()).forEach(function (a) { var p = +a.dataset.p; if (p && seen.indexOf(p) === -1) { seen.push(p); out.push(p); } });
    return out;
  }

  function bar(p, total) {
    var el = document.getElementById('pgbar');
    if (!el) {
      el = document.createElement('div');
      el.id = 'pgbar';
      el.setAttribute('style', 'display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin:.6rem 0;font-family:system-ui,sans-serif');
      var m = document.getElementById('mushaf');
      m.parentNode.insertBefore(el, m);
    }
    var sh = document.getElementById('sh');
    var t = sh && sh.querySelector('.t');
    el.innerHTML = '<button class="btn" id="pgPrev" style="flex:1">‹ السابقة</button>'
      + '<div style="flex:1.3;text-align:center;line-height:1.3"><b style="color:#a8863f;font-size:1rem">صفحة ' + num(p) + '</b>'
      + '<div style="font-size:.68rem;opacity:.75">' + (t ? t.textContent.replace(/\s+/g, ' ').trim() : '') + '</div></div>'
      + '<button class="btn" id="pgNext" style="flex:1">التالية ›</button>';
    document.getElementById('pgPrev').onclick = function () { step(-1); };
    document.getElementById('pgNext').onclick = function () { step(1); };
  }

  function show(p) {
    var s = S_(); if (!s) return;
    if (!NODES.length) orderNodes();
    if (!NODES.length) return;
    var m = document.getElementById('mushaf');
    while (m.firstChild) m.removeChild(m.firstChild);
    var shown = 0;
    NODES.forEach(function (n) { if (+n.dataset.p === p) { m.appendChild(n); shown++; } });
    expected = shown;
    var list = NODES;
    PAGE = p; s.currentPage = p;
    var firstOn = list.filter(function (a) { return +a.dataset.p === p; })[0];
    if (firstOn) {
      s.wird.lastRead = { s: s.surah, name: s.surahs[s.surah - 1].name, a: +firstOn.dataset.a, page: p };
      try { localStorage.setItem('w.wird', JSON.stringify(s.wird)); } catch (e) {}
    }
    if (window.addPage) window.addPage(p);
    bar(p);
    window.scrollTo(0, 0);
  }

  function step(d) {
    var s = S_(); if (!s) return;
    var ps = pagesNow();
    if (!ps.length) return;
    var i = ps.indexOf(PAGE);
    if (i === -1) { show(ps[0]); return; }
    var j = i + d;
    if (j >= 0 && j < ps.length) { show(ps[j]); return; }
    // تعدّينا آخر/أول صفحة في السورة
    var target = s.surah + (d > 0 ? 1 : -1);
    if (target < 1 || target > 114) return;
    var pending = d > 0 ? 'first' : 'last';
    window.__pgPending = pending;
    if (window.openSurah) window.openSurah(target);
  }

  function startPage(s, ps) {
    if (s.currentPage && ps.indexOf(s.currentPage) > -1) return s.currentPage;
    if (s.wird && s.wird.lastRead && s.wird.lastRead.page && ps.indexOf(s.wird.lastRead.page) > -1) return s.wird.lastRead.page;
    return ps[0];
  }

  function watch() {
    var m = document.getElementById('mushaf');
    if (!m) { setTimeout(watch, 400); return; }
    new MutationObserver(function () {
      var m2 = document.getElementById('mushaf');
      if (m2 && expected > -1 && m2.querySelectorAll('.ay').length === expected) return;
      var s = S_(); if (!s) return;
      orderNodes();
      var ps = pagesNow();
      if (!ps.length) return;
      var pend = window.__pgPending; window.__pgPending = null;
      SU = s.surah;
      if (pend === 'last') { show(ps[ps.length - 1]); return; }
      if (pend === 'first') { show(ps[0]); return; }
      if (PAGE != null && ps.indexOf(PAGE) > -1 && !pend) { show(PAGE); return; }
      show(startPage(s, ps));
    }).observe(m, { childList: true });
  }

  // سحب بالإصبع
  function swipe() {
    var m = document.getElementById('mushaf');
    if (!m) { setTimeout(swipe, 400); return; }
    var x0 = null, y0 = null;
    m.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    }, { passive: true });
    m.addEventListener('touchend', function (e) {
      if (x0 == null) return;
      var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 70 && Math.abs(dy) < 60) step(dx > 0 ? -1 : 1);
    }, { passive: true });
  }

  watch(); swipe();
  window.pagesGo = function (p) { orderNodes(); show(p); };
})();
