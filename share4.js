/* طبقة المشاركة النهائية: كارت فيه اللينك وصياغة واضحة + واتساب/فيسبوك */
(function () {
  var LINK = 'https://mgkaas2020.github.io/quran/';
  var TXT = 'ورد اليوم من «حتى لا يُهجر» — ' + LINK;
  var KIND = 'page';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function S() { return window.S; }

  function base(W, H, title, sub) {
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0e4131'); g.addColorStop(1, '#04180f');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(220,187,116,.45)'; x.lineWidth = 5; x.strokeRect(44, 44, W - 88, H - 88);
    x.textAlign = 'center'; x.fillStyle = '#dcbb74'; x.font = '700 46px "Quran", serif';
    x.fillText(title, W / 2, 150);
    if (sub) { x.fillStyle = '#9fb6aa'; x.font = '400 32px system-ui, sans-serif'; x.fillText(sub, W / 2, 202); }
    // اللينك جوّه الصورة
    x.fillStyle = '#6b7a70'; x.font = '400 26px system-ui, sans-serif';
    x.fillText('حتى لا يُهجر', W / 2, H - 96);
    x.direction = 'ltr'; x.fillStyle = '#dcbb74'; x.font = '400 25px system-ui, sans-serif';
    x.fillText('mgkaas2020.github.io/quran', W / 2, H - 58);
    x.direction = 'rtl';
    return { c: c, x: x };
  }

  function makeWirdCard() {
    return (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
      var s = S(); if (window.rollWird) window.rollWird();
      var done = s.wird.pages.length, target = s.settings.pages;
      var W = 1080, H = 1350, b = base(W, H, 'حتى لا يُهجر', 'وِردُ اليوم'), x = b.x, c = b.c;
      x.fillStyle = '#dcbb74'; x.font = '700 120px system-ui, sans-serif';
      x.fillText('خلّصت ' + num(done), W / 2, 470);
      x.fillStyle = '#f2eee3'; x.font = '400 46px system-ui, sans-serif';
      x.fillText('ورد النهاردة: ' + num(target) + (target === 1 ? ' صفحة' : ' صفحات'), W / 2, 555);
      if (done >= target) {
        x.fillStyle = '#8fd6b0'; x.font = '700 40px system-ui, sans-serif';
        x.fillText('تمّ ورد اليوم ✔', W / 2, 630);
      }
      x.strokeStyle = 'rgba(220,187,116,.35)'; x.lineWidth = 3;
      x.beginPath(); x.moveTo(240, 700); x.lineTo(W - 240, 700); x.stroke();
      x.fillStyle = '#f2eee3'; x.font = '700 58px system-ui, sans-serif';
      x.fillText(num(s.wird.streak || 0) + ' يوم متتابع', W / 2, 800);
      x.fillStyle = '#9fb6aa'; x.font = '400 34px system-ui, sans-serif';
      var hij = '';
      try { hij = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); } catch (e) {}
      x.fillText(hij, W / 2, 862);
      x.fillStyle = '#dcbb74'; x.font = '400 40px "Quran", serif';
      x.fillText('﴿ وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا ﴾', W / 2, 1050);
      return new Promise(function (res) { c.toBlob(function (bl) { res(bl); }, 'image/png'); });
    });
  }


  function wrapWords(ctx, words, maxW) {
    var lines = [], cur = [], curW = 0, sp = ctx.measureText(' ').width;
    for (var i = 0; i < words.length; i++) {
      var w = words[i], ww = ctx.measureText(w).width;
      if (cur.length && curW + sp + ww > maxW) { lines.push(cur); cur = [w]; curW = ww; }
      else { curW += (cur.length ? sp : 0) + ww; cur.push(w); }
    }
    if (cur.length) lines.push(cur);
    return lines;
  }

  function drawLine(ctx, words, y, maxW, xRight, justify) {
    var widths = words.map(function (w) { return ctx.measureText(w).width; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0);
    var gaps = words.length > 1 ? (justify ? (maxW - total) / (words.length - 1) : ctx.measureText(' ').width) : 0;
    if (gaps < 0) gaps = ctx.measureText(' ').width;
    var x = xRight;
    ctx.textAlign = 'right';
    for (var i = 0; i < words.length; i++) { ctx.fillText(words[i], x, y); x -= widths[i] + gaps; }
  }

  function makePageCard() {
    return (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
      var s = S();
      var n = s.surah, ayahs = (s.cache && s.cache[n]) || [];
      if (!ayahs.length) return null;
      var page = s.currentPage || (s.wird.lastRead && s.wird.lastRead.page) || ayahs[0].page;
      var list = ayahs.filter(function (a) { return a.page === page; });
      if (!list.length) list = ayahs.slice(0, 10);
      var meta = s.surahs[n - 1];

      var W = 1080, PAD = 72, MAXW = W - PAD * 2;
      var FONT = '400 48px "Quran", serif', LH = 86;
      var head = 210, foot = 250;

      var probe = document.createElement('canvas').getContext('2d');
      probe.font = FONT;
      var words = [];
      list.forEach(function (a) {
        a.t.split(/\s+/).forEach(function (w) { if (w) words.push(w); });
        words.push('﴿' + num(a.n) + '﴾');
      });
      var lines = wrapWords(probe, words, MAXW);
      var H = head + lines.length * LH + foot;

      var c = document.createElement('canvas'); c.width = W; c.height = H;
      var x = c.getContext('2d');
      var g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0e4131'); g.addColorStop(1, '#04180f');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.strokeStyle = 'rgba(220,187,116,.45)'; x.lineWidth = 4;
      x.strokeRect(28, 28, W - 56, H - 56);

      x.textAlign = 'center'; x.fillStyle = '#dcbb74'; x.font = '700 52px "Quran", serif';
      x.fillText('سورة ' + meta.name, W / 2, 118);
      x.fillStyle = '#9fb6aa'; x.font = '400 34px system-ui, sans-serif';
      x.fillText('صفحة ' + num(page) + ' من المصحف', W / 2, 172);
      x.strokeStyle = 'rgba(220,187,116,.35)'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(PAD + 40, 196); x.lineTo(W - PAD - 40, 196); x.stroke();

      x.fillStyle = '#f2eee3'; x.font = FONT; x.direction = 'rtl';
      var y = head + 40;
      for (var i = 0; i < lines.length; i++) {
        drawLine(x, lines[i], y, MAXW, W - PAD, i < lines.length - 1);
        y += LH;
      }

      var fy = H - 150;
      x.strokeStyle = 'rgba(220,187,116,.3)'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(PAD + 40, fy - 54); x.lineTo(W - PAD - 40, fy - 54); x.stroke();
      x.textAlign = 'center';
      x.fillStyle = '#9fb6aa'; x.font = '400 27px system-ui, sans-serif';
      x.fillText('النص القرآني: Tanzil Quran Text © Tanzil Project — tanzil.net (CC BY 3.0)', W / 2, fy - 14);
      x.fillStyle = '#dcbb74'; x.font = '700 32px system-ui, sans-serif';
      x.direction = 'ltr';
      x.fillText('mgkaas2020.github.io/quran', W / 2, fy + 34);
      x.direction = 'rtl';
      x.fillStyle = '#6b7a70'; x.font = '400 24px system-ui, sans-serif';
      x.fillText('نزّل التطبيق واقرأ معانا', W / 2, fy + 76);

      return new Promise(function (res) { c.toBlob(function (bl) { res(bl); }, 'image/png'); });
    });
  }
  window.makePageCard = makePageCard;

  function ui(kind) {
    if (kind) KIND = kind;
    var sheet = document.getElementById('sheet'), sbg = document.getElementById('sbg');
    sheet.innerHTML = '<h3>مشاركة</h3>'
      + '<div class="row" style="margin-bottom:.6rem"><button class="btn" id="tkWird">كارت الورد</button><button class="btn" id="tkPage">صفحة المصحف</button></div>'
      + '<img class="share-img" id="shImg" alt="معاينة الصورة" hidden>'
      + '<p class="note" id="shWhat">جارٍ تجهيز الصورة…</p>'
      + '<button class="btn btn-gold btn-block" id="shWa" disabled>واتساب — يفتح مشاركة الصورة</button>'
      + '<button class="btn btn-block" id="shFb" disabled>فيسبوك — ينزّل الصورة ويفتح فيسبوك</button>'
      + '<p class="note" id="shNote"></p>';
    sheet.hidden = false; sbg.hidden = false;
    var tw = document.getElementById('tkWird'), tp = document.getElementById('tkPage');
    tw.classList.toggle('btn-gold', KIND === 'wird');
    tp.classList.toggle('btn-gold', KIND === 'page');
    tw.onclick = function () { ui('wird'); };
    tp.onclick = function () { ui('page'); };
    var maker = (KIND === 'page') ? makePageCard : makeWirdCard;
    Promise.resolve(maker()).then(function (blob) {
      if (!blob) { document.getElementById('shWhat').textContent = 'افتح سورة من المصحف الأول، وبعدين اضغط مشاركة عشان ناخد صفحتك الحالية.'; return; }
      var url = URL.createObjectURL(blob);
      var img = document.getElementById('shImg'); img.src = url; img.hidden = false;
      var name = (KIND === 'page' ? 'mushaf-page' : 'wird') + '.png';
      var file = new File([blob], name, { type: 'image/png' });
      var canFiles = !!(navigator.canShare && navigator.canShare({ files: [file] }));
      function dl() { var a = document.createElement('a'); a.href = url; a.download = name; a.click(); }
      document.getElementById('shWhat').innerHTML = 'اللي هيتبعت: <b>الصورة دي</b> (PNG ' + Math.round(blob.size / 1024) + ' كيلوبايت) + نص قصير فيه لينك التطبيق:<br><span dir="ltr" style="font-size:.76rem">' + TXT + '</span>';
      document.getElementById('shNote').textContent = canFiles
        ? 'واتساب: يفتح شيت المشاركة — اختار واتساب وبتتبعت الصورة مع النص. فيسبوك: مفيش رفع صورة مباشر من المتصفح، فبننزّل الصورة ونفتح فيسبوك ترفعها بنفسك.'
        : 'متصفحك ما بيدعمش مشاركة الصور: واتساب هينزّل الصورة ويفتح واتساب برسالة فيها اللينك.';
      document.getElementById('shWa').disabled = false;
      document.getElementById('shFb').disabled = false;
      document.getElementById('shWa').onclick = function () {
        if (canFiles) {
          navigator.share({ files: [file], text: TXT }).catch(function () { dl(); window.open('https://wa.me/?text=' + encodeURIComponent(TXT), '_blank'); });
          return;
        }
        dl();
        setTimeout(function () { window.open('https://wa.me/?text=' + encodeURIComponent(TXT), '_blank'); }, 600);
      };
      document.getElementById('shFb').onclick = function () {
        dl();
        setTimeout(function () { window.open('https://www.facebook.com/', '_blank'); }, 600);
      };
    });
  }

  window.makeWirdCard = makeWirdCard;
  window.shareSheetUI = ui;
  window.shareMenu = function () { ui('page'); };

  function relabel() {
    var b = document.getElementById('shareBtn');
    if (b) { b.textContent = 'مشاركة'; b.onclick = function () { ui('page'); }; }
    var sp = document.getElementById('sharePageBtn');
    if (sp) sp.textContent = 'صفحة المصحف';
    var of = document.getElementById('pagesOf');
    if (of) { try { of.textContent = 'من أصل ' + num(S().settings.pages); } catch (e) {} }
  }
  document.addEventListener('DOMContentLoaded', function () { setTimeout(relabel, 300); });
  setTimeout(relabel, 1200);
})();
