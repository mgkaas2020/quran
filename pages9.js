/* القراءة صفحة صفحة زي المصحف: صفحة واحدة في الشاشة، تنقّل، والورد بيتحسب بالصفحات */
(function () {
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function S_() { try { return S; } catch (e) { return null; } }
  function ayahsOf(n) { var s = S_(); return (s && s.cache && s.cache[n]) || []; }
  function range(n) { var a = ayahsOf(n); return a.length ? { min: a[0].page, max: a[a.length - 1].page } : null; }

  async function ensure(n) {
    if (n < 1 || n > 114) return false;
    if (ayahsOf(n).length) return true;
    try { await fetchSurah(n); return ayahsOf(n).length > 0; } catch (e) { return false; }
  }

  var PAGE = null, SU = null, ticket = 0;

  function bar(p) {
    var el = document.getElementById('pgbar');
    if (!el) {
      el = document.createElement('div');
      el.id = 'pgbar';
      el.setAttribute('style', 'display:flex;align-items:center;justify-content:space-between;gap:.4rem;margin:.6rem 0;font-family:system-ui,sans-serif');
      var mushaf = document.getElementById('mushaf');
      mushaf.parentNode.insertBefore(el, mushaf);
    }
    el.innerHTML = '<button class="btn" id="pgPrev" style="flex:1">‹ السابقة</button>'
      + '<div style="flex:1.2;text-align:center"><b id="pgNum" style="color:#a8863f">صفحة ' + num(p) + '</b><div id="pgSub" style="font-size:.7rem;opacity:.7">من المصحف</div></div>'
      + '<button class="btn" id="pgNext" style="flex:1">التالية ›</button>';
    document.getElementById('pgPrev').onclick = function () { step(-1); };
    document.getElementById('pgNext').onclick = function () { step(1); };
    var sh = document.getElementById('sh');
    var sub = document.getElementById('pgSub');
    if (sh && sub) {
      var t = sh.querySelector('.t');
      if (t) sub.textContent = t.textContent.replace(/\s+/g, ' ').trim();
    }
  }

  function paint(p, parts) {
    var html = '';
    parts.forEach(function (part) {
      var meta = S.surahs[part.n - 1];
      if (part.ayahs[0].n === 1) {
        html += '<div style="text-align:center;margin:.4rem 0 .8rem"><div style="font-family:\'Quran\',serif;font-size:calc(var(--qfs) * 1.05);color:#a8863f">سورة ' + esc(meta.name) + '</div></div>';
      }
      part.ayahs.forEach(function (a) {
        html += '<span class="ay" data-a="' + a.n + '" data-p="' + a.page + '">' + esc(a.t) + '<span class="anum">' + num(a.n) + '</span></span> ';
      });
    });
    var m = document.getElementById('mushaf');
    if (m) m.innerHTML = html;
    bar(p);
  }

  async function go(p, opts) {
    var my = ++ticket;
    {
      var s = S_(); if (!s) return;
      if (p < 1) p = 1;
      var parts = [];
      for (var n = 1; n <= 114; n++) {
        var arr = ayahsOf(n); if (!arr.length) continue;
        var sel = arr.filter(function (a) { return a.page === p; });
        if (sel.length) parts.push({ n: n, ayahs: sel });
      }
      if (!parts.length) {
        var cur = SU || s.surah || 1, r = range(cur);
        document.getElementById('mushaf').innerHTML = '<p class="note">جارٍ تحميل الصفحة…</p>';
        if (!r || p > r.max) { if (await ensure(cur + 1)) { SU = cur + 1; } }
        else if (p < r.min) { if (await ensure(cur - 1)) { SU = cur - 1; } }
        if (my !== ticket) return;
        for (var k = 1; k <= 114; k++) {
          var a2 = ayahsOf(k); if (!a2.length) continue;
          var s2 = a2.filter(function (a) { return a.page === p; });
          if (s2.length) parts.push({ n: k, ayahs: s2 });
        }
      }
      if (!parts.length) { document.getElementById('mushaf').innerHTML = '<p class="note">تعذّر تحميل الصفحة — تحقّق من الاتصال.</p>'; return; }
      if (my !== ticket) return;
      // تأمين حدود الصفحة: صفحة مشتركة بين سورتين
      var first = parts[0].n, last = parts[parts.length - 1].n;
      if (range(last) && p === range(last).max && last < 114 && !ayahsOf(last + 1).length) await ensure(last + 1);
      if (range(first) && p === range(first).min && first > 1 && !ayahsOf(first - 1).length) await ensure(first - 1);
      if (my !== ticket) return;
      if (!opts || !opts.skipPaint) {
        var parts2 = [];
        for (var j = 1; j <= 114; j++) {
          var a3 = ayahsOf(j); if (!a3.length) continue;
          var s3 = a3.filter(function (a) { return a.page === p; });
          if (s3.length) parts2.push({ n: j, ayahs: s3 });
        }
        parts = parts2.length ? parts2 : parts;
      }
      PAGE = p; s.currentPage = p; SU = parts[0].n;
      s.wird.lastRead = { s: SU, name: s.surahs[SU - 1].name, a: parts[0].ayahs[0].n, page: p };
      try { localStorage.setItem('w.wird', JSON.stringify(s.wird)); } catch (e) {}
      if (window.addPage) window.addPage(p);
      paint(p, parts);
      window.scrollTo(0, 0);
    }
  }

  function step(d) { if (PAGE == null) return; go(PAGE + d); }

  function startPage(s) {
    if (s.currentPage) return s.currentPage;
    if (s.wird && s.wird.lastRead && s.wird.lastRead.page) return s.wird.lastRead.page;
    var r = range(s.surah || 1);
    return r ? r.min : 1;
  }

  function watch() {
    var mushaf = document.getElementById('mushaf');
    if (!mushaf) { setTimeout(watch, 400); return; }
    if (!mushaf.__p9) {
      var fresh = mushaf.cloneNode(false);
      fresh.__p9 = 1;
      mushaf.parentNode.replaceChild(fresh, mushaf);
      fresh.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('.ay') : null;
        if (a && window.openTafsir) window.openTafsir(a);
      });
      mushaf = fresh;
    }
    new MutationObserver(function () {
      var s = S_(); if (!s) return;
      if (PAGE == null) { SU = s.surah; go(startPage(s)); return; }
      if (s.surah !== SU) { SU = s.surah; var r = range(SU); go(r ? r.min : startPage(s)); return; }
    }).observe(mushaf, { childList: true });

    // سحب بالإصبع
    var x0 = null, y0 = null;
    mushaf.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    }, { passive: true });
    mushaf.addEventListener('touchend', function (e) {
      if (x0 == null) return;
      var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 70 && Math.abs(dy) < 60) step(dx > 0 ? -1 : 1);
    }, { passive: true });

    // لو المستخدم فتح سورة من القائمة، نبدأ من أول صفحة فيها
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-go]');
      if (b) { var n = +b.dataset.go; SU = n; setTimeout(function () { var r = range(n); if (r) go(r.min); }, 60); }
    }, true);
  }
  watch();

  window.pagesGo = go;
})();
