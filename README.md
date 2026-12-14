# قرآن كريم — المرحلة الأولى

تطبيق ويب (PWA) للقرآن الكريم: قراءة المصحف كاملًا، تفسير، استماع لأشهر القراء،
مواقيت الصلاة، اتجاه القبلة، والسبحة. لا إعلانات، لا تتبّع، ولا حسابات.

## المصادر
- النص القرآني (الرسم العثماني): Tanzil Quran Text — https://tanzil.net — CC BY 3.0
- بيانات السور والأجزاء: https://tanzil.net/res/text/metadata/quran-data.xml
- التفسير الميسر (مجمع الملك فهد لطباعة المصحف الشريف) وتفسير الجلالين: عبر https://alquran.cloud/api
- التلاوات: CDN islamic.network عبر AlQuran Cloud
- حساب المواقيت والقبلة: adhan-js (MIT) — طريقة الهيئة المصرية العامة للمساحة
- الخطوط: Amiri Quran و Noto Naskh Arabic — SIL OFL 1.1

## التشغيل محليًا
`python3 -m http.server` ثم افتح `index.html` عبر http://localhost:8000
