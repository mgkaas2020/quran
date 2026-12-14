/* زرار مشاركة الصفحة جوّه شاشة القراءة */
(function () {
  function add() {
    var read = document.getElementById('v-read');
    if (!read) { setTimeout(add, 400); return; }
    if (document.getElementById('pgShare')) return;
    var b = document.createElement('button');
    b.id = 'pgShare';
    b.className = 'btn btn-gold btn-block';
    b.textContent = 'مشاركة';
    b.setAttribute('style', 'margin:.8rem 0 1.4rem');
    b.onclick = function () {
      var t = document.getElementById('sharePageBtn');
      if (t) t.click();
    };
    read.appendChild(b);
  }
  add();
})();
