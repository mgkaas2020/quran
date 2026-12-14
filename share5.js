/* المشاركة النهائية: صور صفحات الورد فقط (فيسبوك / واتساب) */
(function () {
  var LINK = 'https://mgkaas2020.github.io/quran/';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function cur() { try { return S; } catch (e) { return null; } }

  function wrapWords(ctx, words, maxW) {
    var lines = [], cw = [], w = 0, sp = ctx.measureText(' ').width;
    for (var i = 0; i < words.length; i++) {
      var t = words[i], tw = ctx.measureText(t).width;
      if (cw.length && w + sp + tw > maxW) { lines.push(cw); cw = [t]; w = tw; }
      else { w += (cw.length ? sp : 0) + tw; cw.push(t); }
    }
    if (cw.length) lines.push(cw);
    return lines;
  }
  function drawLine(ctx, words, y, maxW, xRight, justify) {
    var ws = words.map(function (t) { return ctx.measureText(t).width; });
    var total = ws.reduce(function (a, b) { return a + b; }, 0);
    var sp = ctx.measureText(' ').width;
    var gaps = words.length > 1 ? (justify ? (maxW - total) / (words.length - 1) : sp) : sp;
    if (gaps < 0) gaps = sp;
    var x = xRight; ctx.textAlign = 'right';
    for (var i = 0; i < words.length; i++) { ctx.fillText(words[i], x, y); x -= ws[i] + gaps; }
  }

  // يجمع آيات صفحة معيّنة من أي سورة محمّلة
  function ayahsOfPage(p) {
    var s = cur(), out = [], surah = null;
    if (!s) return null;
    var keys = Object.keys(s.cache || {});
    for (var i = 0; i < keys.length; i++) {
      var arr = s.cache[keys[i]] || [];
      for (var j = 0; j < arr.length; j++) {
        if (arr[j].page === p) { out.push(arr[j]); if (surah === null) surah = +keys[i]; }
      }
(function () {
  var LINK = 'https://mgkaas2020.github.io/quran/';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function cur() { try { return S; } catch (e) { return null; } }

  function wrapWords(ctx, words, maxW) {
    var lines = [], cw = [], w = 0, sp = ctx.measureText(' ').width;
    for (var i = 0; i < words.length; i++) {
      var t = words[i], tw = ctx.measureText(t).width;
      if (cw.length && w + sp + tw > maxW) { lines.push(cw); cw = [t]; w = tw; }
      else { w += (cw.length ? sp : 0) + tw; cw.push(t); }
    }
    if (cw.length) lines.push(cw);
    return lines;
  }
  function drawLine(ctx, words, y, maxW, xRight, justify) {
    var ws = words.map(function (t) { return ctx.measureText(t).width; });
    var total = ws.reduce(function (a, b) { return a + b; }, 0);
    var sp = ctx.measureText(' ').width;
    var gaps = words.length > 1 ? (justify ? (maxW - total) / (words.length - 1) : sp) : sp;
    if (gaps < 0) gaps = sp;
(function () {
  var LINK = 'https://mgkaas2020.github.io/quran/';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function cur() { try { return S; } catch (e) { return null; } }

  function wrapWords(ctx, words, maxW) {
    var lines = [], cw = [], w = 0, sp = ctx.measureText(' ').width;
    for (var i = 0; i < words.length; i++) {
      var t = words[i], tw = ctx.measureText(t).width;
      if (cw.length && w + sp + tw > maxW) { lines.push(cw); cw = [t]; w = tw; }
      else { w += (cw.length ? sp : 0) + tw; cw.push(t); }
    }
    if (cw.length) lines.push(cw);
    return lines;
  }
  function drawLine(ctx, words, y, maxW, xRight, justify) {
    var ws = words.map(function (t) { return ctx.measureText(t).width; });
    var total = ws.reduce(function (a, b) { return a + b; }, 0);
    var sp = ctx.measureText(' ').width;
    var gaps = words.length > 1 ? (justify ? (maxW - total) / (words.length - 1) : sp) : sp;
    if (gaps < 0) gaps = sp;
    var x = xRight; ctx.textAlign = 'right';
    for (var i = 0; i < words.length; i++) { ctx.fillText(words[i], x, y); x -= ws[i] + gaps; }
  }

  // يجمع آيات صفحة معيّنة من أي سورة محمّلة
  function ayahsOfPage(p) {
    var s = cur(), out = [], surah = null;
    if (!s) return null;
    var keys = Object.keys(s.cache || {});
    for (var i = 0; i < keys.length; i++) {
      var arr = s.cache[keys[i]] || [];
      for (var j = 0; j < arr.length; j++) {
        if (arr[j].page === p) { out.push(arr[j]); if (surah === null) surah = +keys[i]; }
      }
    }
    if (!out.length) return null;
    return { ayahs: out, surah: surah };
  }

  function card(p) {
    return (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
      var s = cur(); if (!s) return null;
      var got = ayahsOfPage(p);
      if (!got) return null;
      var meta = s.surahs[got.surah - 1];
      var W = 1080, PAD = 72, MAXW = W - PAD * 2;
      var FONT = '400 52px "Quran", serif', LH = 92;
      var head = 216, foot = 250;
      var probe = document.createElement('canvas').getContext('2d');
      probe.font = FONT;
      var words = [];
      got.ayahs.forEach(function (a) {
        a.t.split(/\s+/).forEach(function (w) { if (w) words.push(w); });
        words.push('﴿' + num(a.n) + '﴾');
      });
      var lines = wrapWords(probe, words, MAXW);
      var H = Math.max(1350, head + lines.length * LH + foot);
      var c = document.createElement('canvas'); c.width = W; c.height = H;
      var x = c.getContext('2d');
      var g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0e4131'); g.addColorStop(1, '#04180f');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.strokeStyle = 'rgba(220,187,116,.45)'; x.lineWidth = 4;
      x.strokeRect(28, 28, W - 56, H - 56);
      x.textAlign = 'center'; x.fillStyle = '#dcbb74'; x.font = '700 54px "Quran", serif';
      x.fillText('سورة ' + meta.name, W / 2, 120);
      x.fillStyle = '#9fb6aa'; x.font = '400 34px system-ui, sans-serif';
      x.fillText('صفحة ' + num(p) + ' من المصحف', W / 2, 174);
      x.strokeStyle = 'rgba(220,187,116,.35)'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(PAD + 40, 198); x.lineTo(W - PAD - 40, 198); x.stroke();
      x.fillStyle = '#f2eee3'; x.font = FONT; x.direction = 'rtl';
      var y = head + 40;
      for (var i = 0; i < lines.length; i++) { drawLine(x, lines[i], y, MAXW, W - PAD, i < lines.length - 1); y += LH; }
      var fy = H - 150;
      x.strokeStyle = 'rgba(220,187,116,.3)'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(PAD + 40, fy - 56); x.lineTo(W - PAD - 40, fy - 56); x.stroke();
      x.textAlign = 'center';
      x.fillStyle = '#9fb6aa'; x.font = '400 26px system-ui, sans-serif';
      x.fillText('النص القرآني: Tanzil Quran Text © Tanzil Project — tanzil.net (CC BY 3.0)', W / 2, fy - 16);
      x.fillStyle = '#dcbb74'; x.font = '700 32px system-ui, sans-serif'; x.direction = 'ltr';
      x.fillText('mgkaas2020.github.io/quran', W / 2, fy + 32); x.direction = 'rtl';
      x.fillStyle = '#6b7a70'; x.font = '400 24px system-ui, sans-serif';
      x.fillText('نزّل التطبيق واقرأ معانا', W / 2, fy + 74);
      return new Promise(function (res) { c.toBlob(function (b) { res(b); }, 'image/png'); });
    });
  }

  function startPage() {
    var s = cur();
    if (!s) return 1;
    return s.currentPage || (s.wird && s.wird.lastRead && s.wird.lastRead.page) || 1;
  }
  function pagesList() {
    var s = cur(), n = Math.max(1, Math.min(20, (s && s.settings && s.settings.pages) || 1));
    var first = startPage(), out = [];
    for (var p = first; p < first + n; p++) if (ayahsOfPage(p)) out.push(p);
    if (!out.length) out = [first];
    return out;
  }

  function files() {
    var ps = pagesList();
    return ps.reduce(function (acc, p) {
      return acc.then(function (list) { return card(p).then(function (b) { if (b) list.push({ page: p, blob: b }); return list; }); });
    }, Promise.resolve([]));
  }

  function dl(blob, name) {
    var u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 20000);
  }

  function ui() {
    var sheet = document.getElementById('sheet'), sbg = document.getElementById('sbg');
    if (!sheet) return;
    sheet.innerHTML = '<h3>مشاركة</h3>'
      + '<div class="row" style="margin-bottom:.6rem"><button class="btn btn-gold" id="shWa" disabled>واتساب</button>'
      + '<button class="btn" id="shFb" disabled>فيسبوك</button></div>'
      + '<div id="shPrev" class="share-prev"></div>';
    if (sbg) sbg.classList.add('on');
    sheet.classList.add('on');
    var wa = document.getElementById('shWa'), fb = document.getElementById('shFb'), prev = document.getElementById('shPrev');
    files().then(function (list) {
      if (!list.length) { prev.textContent = 'تعذّر تجهيز الصورة، حاول تاني.'; return; }
      list.forEach(function (it) {
        var img = document.createElement('img');
        img.className = 'share-img';
        img.src = URL.createObjectURL(it.blob);
        img.alt = 'صفحة ' + it.page;
        prev.appendChild(img);
      });
      wa.disabled = false; fb.disabled = false;
      wa.onclick = function () {
        var fs = list.map(function (it) { return new File([it.blob], 'quran-page-' + it.page + '.png', { type: 'image/png' }); });
        if (navigator.canShare && navigator.canShare({ files: fs }) && navigator.share) {
          navigator.share({ files: fs }).catch(function () {});
        } else {
          list.forEach(function (it) { dl(it.blob, 'quran-page-' + it.page + '.png'); });
          setTimeout(function () { window.open('https://wa.me/', '_blank'); }, 1200);
        }
      };
      fb.onclick = function () {
        list.forEach(function (it) { dl(it.blob, 'quran-page-' + it.page + '.png'); });
        setTimeout(function () { window.open('https://www.facebook.com/', '_blank'); }, 1500);
      };
    });
  }


  function hook() {
    ['shareBtn', 'sharePageBtn'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.addEventListener('click', function () { setTimeout(ui, 0); });
    });
  }
  hook();
  window.shareSheetUI = ui;
  window.shareMenu = ui;
  window.makePageCard = function () { return files().then(function (l) { return l[0] ? l[0].blob : null; }); };
})();
