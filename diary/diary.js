// Diary sign-up: join the list without leaving the page. BLAS RAMOS also gets the usual notice by email.
(function () {
  function notice(email, saved) {
    return fetch('https://api.web3forms.com/submit', {method: 'POST', headers: {'Content-Type': 'application/json', 'Accept': 'application/json'}, body: JSON.stringify({access_key: '5b9ac742-6b07-48b2-a9c2-1c6726c777d0', subject: 'BLAS RAMOS | Diary subscriber' + (saved ? '' : ' (NOT on the list, add manually)'), from_name: 'BLAS RAMOS Website', email: email})})
      .then(function (r) { return r.json(); }).then(function (j) { if (!j.success) throw new Error('not sent'); });
  }
  function join(email) {
    return fetch('/api/diary/', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({email: email})})
      .then(function (r) { return r.json().then(function (j) { return {status: r.status, ok: !!j.ok, welcome: j.welcome}; }); })
      .catch(function () { return {status: 0}; });
  }
  function wire(form, msg) {
    if (!form || !msg) return;
    var button = form.querySelector('button'), dark = form.id === 'diary-form';
    function say(text, bad) { msg.className = bad ? 'error' : ''; if (dark) msg.style.color = bad ? '#FF6B7A' : '#7CE3A0'; msg.textContent = text; }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = form.querySelector('[name=email]').value.trim();
      if (!email) return;
      button.disabled = true; say('Sending...'); if (dark) msg.style.color = '#fff';
      join(email).then(function (r) {
        if (r.status === 400) { say('Please check your email address and try again.', true); return; }
        if (r.status === 429) { say('Too many tries. Please try again later.', true); return; }
        var sent = notice(email, r.ok);
        if (r.ok) { sent.catch(function () {}); form.reset(); say(r.welcome === false ? 'Thank you. You are on the list.' : 'Thank you. You are on the list. If you are new here, a welcome email is on its way.'); return; }
        return sent.then(function () { form.reset(); say('Thank you. Your sign-up was received.'); });
      }).catch(function () { say('Could not sign you up. Please email blas@optimapraxis.com.', true); })
        .finally(function () { button.disabled = false; });
    });
  }
  wire(document.getElementById('diaryForm'), document.getElementById('diaryMsg'));
  wire(document.getElementById('diary-form'), document.getElementById('diary-msg'));
})();
