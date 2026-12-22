// Diary sign-up: send without leaving the page, then clear the field
(function () {
  var f = document.getElementById('diaryForm'), m = document.getElementById('diaryMsg');
  if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var b = f.querySelector('button'), data = {};
    new FormData(f).forEach(function (v, k) { data[k] = v; });
    b.disabled = true; m.className = ''; m.textContent = 'Sending...';
    fetch('https://api.web3forms.com/submit', {method: 'POST', headers: {'Content-Type': 'application/json', 'Accept': 'application/json'}, body: JSON.stringify(data)})
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j.success) throw new Error('not sent'); f.reset(); m.textContent = 'Thank you. Your sign-up was received.'; })
      .catch(function () { m.className = 'error'; m.textContent = 'Could not sign you up. Please email blas@optimapraxis.com.'; })
      .finally(function () { b.disabled = false; });
  });
})();
