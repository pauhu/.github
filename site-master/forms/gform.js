/* gform.js: posts a native form to a form response address. No dependencies.
   Without JS the form posts by itself (action and method in the markup, no target, so the browser lands on the confirmation page). */
(function () {
  if (window.__gform) return;
  window.__gform = 1;
  function $(r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); }
  function show(el, on) { if (el) { el.hidden = !on; if (on) el.focus(); } }
  function syncGroup(fs) {
    var boxes = $(fs, 'input[type=checkbox]');
    var any = boxes.some(function (b) { return b.checked; });
    if (boxes[0]) boxes[0].setCustomValidity(any ? '' : 'Choose at least one');
  }
  function body(f) {
    var p = new URLSearchParams();
    $(f, 'input,select,textarea').forEach(function (el) {
      var n = el.name;
      if (!n || n === 'website' || el.disabled) return;
      if ((el.type === 'radio' || el.type === 'checkbox') && !el.checked) return;
      if (el.value === '' && el.type !== 'hidden') return;
      p.append(n, el.value);
    });
    return p;
  }
  var SZ = /(?:^|[^a-z0-9])\d+(?:[.,]\d+)?\s*(?:million|billion|m|b)(?![a-z0-9])/i;
  function sizeOk(v) { var l = String(v).split(/\r?\n/).filter(function (x) { return x.trim(); }); return l.length > 0 && l.every(function (x) { return SZ.test(x); }); }
  window.__gformSizeOk = sizeOk;
  function initSize(f) {
    var ta = f.querySelector('textarea[data-size]'); if (!ta) return;
    var msg = document.getElementById(ta.id + '-m');
    function check(show) { var ok = sizeOk(ta.value); ta.setCustomValidity(ok ? '' : 'Add a unit to each size, for example 8 billion.'); if (msg) msg.hidden = ok || !show; return ok; }
    ta.addEventListener('input', function () { check(!msg.hidden); }); ta.addEventListener('blur', function () { if (ta.value) check(true); });
    ta.addEventListener('invalid', function () { if (msg) msg.hidden = sizeOk(ta.value); });
    check(false);
  }
  function datesOk(f) {
    var bad = false;
    $(f, 'fieldset.date').forEach(function (fs) {
      var s = fs.querySelectorAll('select'), d = +s[0].value, m = +s[1].value, y = +s[2].value, msg = fs.querySelector('.gf-msg'), ok = true;
      if (d && m && y) { var t = new Date(y, m - 1, d); ok = t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d; }
      if (msg) msg.hidden = ok; if (!ok) { bad = true; s[0].focus(); }
    });
    return !bad;
  }
  function init(f) {
    initSize(f);
    var done = document.getElementById(f.getAttribute('data-done'));
    var err = f.querySelector('.gf-error');
    var btn = f.querySelector('button[type=submit]'), busy = false;
    $(f, 'fieldset[data-req]').forEach(function (fs) {
      syncGroup(fs);
      fs.addEventListener('change', function () { syncGroup(fs); });
    });
    f.addEventListener('submit', function (e) {
      if (!window.fetch || !window.URLSearchParams || !window.AbortController) return; // do not intercept: plain post goes
      e.preventDefault();
      show(err, false);
      if (!datesOk(f)) return;
      if (!f.checkValidity()) { f.reportValidity(); return; }
      function ok() { f.hidden = true; show(done, true); }
      if (f.elements.website && f.elements.website.value) { ok(); return; } // honeypot: say nothing
      if (busy) return; // double submit
      busy = true; btn.disabled = true;
      var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, +f.getAttribute('data-timeout') || 15000);
      fetch(f.action, { method: 'POST', mode: 'no-cors', body: body(f), keepalive: true, signal: ac.signal }).then(function () {
        clearTimeout(t); busy = false; ok();
      }, function () {
        clearTimeout(t); busy = false; btn.disabled = false; show(err, true);
      });
    });
  }
  function start() { $(document, 'form[data-gform]').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
