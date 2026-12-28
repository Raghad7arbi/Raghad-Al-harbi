/* ينحقن في صفحة الموقع داخل تطبيق أندرويد: WebView ما فيه navigator.share، فنوصّلها بمشاركة أندرويد */
(function () {
  if (window.__shabbahBack || !window.ShabbahAndroid) return;
  var app = window.ShabbahAndroid;

  var toBase64 = function (file) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { res(String(r.result).split(',')[1] || ''); };
      r.onerror = function () { rej(r.error); };
      r.readAsDataURL(file);
    });
  };
  var share = function (d) {
    d = d || {};
    var file = d.files && d.files[0];
    var text = [d.text, d.url].filter(Boolean).join('\n');
    return (file ? toBase64(file) : Promise.resolve('')).then(function (data) {
      app.share(d.title || 'شبّة', text, data, file ? file.name : '');
    });
  };
  Object.defineProperty(navigator, 'share', { configurable: true, value: share });
  Object.defineProperty(navigator, 'canShare', { configurable: true, value: function () { return true; } });

  /* زر الرجوع في الجوال. ترجّع true لو تصرّفت، وfalse عشان التطبيق يقفل */
  window.__shabbahBack = function () {
    var modals = document.querySelectorAll('.modal:not(.out)');
    if (modals.length) {
      var m = modals[modals.length - 1], btns = m.querySelectorAll('button');
      if (btns.length) btns[btns.length - 1].click(); else m.remove();
      return true;
    }
    var leave = document.querySelector('.topbar button');
    if (leave) { leave.click(); return true; }
    return false;
  };
})();
