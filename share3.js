/* طبقة المشاركة النهائية: كارت فيه اللينك وصياغة واضحة + واتساب/فيسبوك */
(function () {
  var LINK = 'https://mgkaas2020.github.io/quran/';
  var TXT = 'ورد اليوم من «حتى لا يُهجر» — ' + LINK;
  var KIND = 'wird';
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
    var maker = (KIND === 'page' && window.makePageCard) ? window.makePageCard : makeWirdCard;
    Promise.resolve(maker()).then(function (blob) {
      if (!blob) { document.getElementById('shWhat').textContent = 'تعذّر توليد الصورة.'; return; }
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
  window.shareMenu = function () { ui('wird'); };

  function relabel() {
    var b = document.getElementById('shareBtn');
    if (b) { b.textContent = 'مشاركة'; b.onclick = function () { ui('wird'); }; }
    var sp = document.getElementById('sharePageBtn');
    if (sp) sp.textContent = 'صفحة المصحف';
    var of = document.getElementById('pagesOf');
    if (of) { try { of.textContent = 'من أصل ' + num(S().settings.pages); } catch (e) {} }
  }
  document.addEventListener('DOMContentLoaded', function () { setTimeout(relabel, 300); });
  setTimeout(relabel, 1200);
})();
