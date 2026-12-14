/* طبقة مشاركة محدّثة: صورة + لينك، اختيار واتساب/فيسبوك */
(function () {
  var LINK = 'https://mgkaas2020.github.io/quran/';
  var TXT = 'ورد اليوم من «حتى لا يُهجر» — ' + LINK;
  var KIND = 'wird';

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

    (KIND === 'page' ? window.makePageCard() : window.makeWirdCard()).then(function (blob) {
      if (!blob) { document.getElementById('shWhat').textContent = 'تعذّر توليد الصورة.'; return; }
      var url = URL.createObjectURL(blob);
      var img = document.getElementById('shImg'); img.src = url; img.hidden = false;
      var name = (KIND === 'page' ? 'mushaf-page' : 'wird') + '.png';
      var file = new File([blob], name, { type: 'image/png' });
      var canFiles = !!(navigator.canShare && navigator.canShare({ files: [file] }));
      function dl() { var a = document.createElement('a'); a.href = url; a.download = name; a.click(); }
      document.getElementById('shWhat').innerHTML = 'اللي هيتبعت: <b>الصورة دي</b> (PNG ' + Math.round(blob.size / 1024) + ' كيلوبايت) + نص قصير فيه لينك التطبيق:<br><span dir="ltr" style="font-size:.78rem">' + TXT + '</span><br>واللينك مكتوب كمان جوه الصورة.';
      document.getElementById('shNote').textContent = canFiles
        ? 'واتساب: يفتح شيت المشاركة — اختار واتساب وبتتبعت الصورة نفسها مع النص. فيسبوك: مفيش رفع صورة مباشر من المتصفح، فبننزّل الصورة ونفتح فيسبوك ترفعها بنفسك.'
        : 'متصفحك ما بيدعمش مشاركة الصور: واتساب هينزّل الصورة ويفتح واتساب برسالة فيها اللينك، وفيسبوك هينزّل الصورة ويفتحه.';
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
  window.shareSheetUI = ui;
  window.shareMenu = function () { ui('wird'); };
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.getElementById('shareBtn');
    if (b) { b.textContent = 'مشاركة'; b.onclick = function () { ui('wird'); }; }
  });
})();
