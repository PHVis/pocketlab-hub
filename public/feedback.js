// The feedback form: picks the lab the visitor came from (?lab=16s), offers browser
// details for problem reports, and sends without leaving the page. Without
// JavaScript the form still posts to /api/feedback and comes back with ?sent=1.
(function () {
  var form = document.getElementById('feedback-form');
  if (!form) return;
  var done = document.getElementById('feedback-done');
  var status = document.getElementById('feedback-status');
  var submit = document.getElementById('feedback-submit');
  var share = document.getElementById('feedback-share');
  var context = document.getElementById('feedback-context');
  var contextText = document.getElementById('feedback-context-text');
  var params = new URLSearchParams(location.search);
  var messages = {
    kind: 'Please choose what your message is about.',
    lab: 'Please choose a lab.',
    message: 'Please write a message (at least a few words).',
    long: 'That message is too long. Please keep it under 5,000 characters.',
    email: 'That email address doesn’t look right. Check it, or leave it empty.',
    busy: 'Too many messages from here in the last minute. Please wait a moment and try again.',
    origin: 'The message couldn’t be sent from this page. Please reload and try again.',
    offline: 'Sending isn’t working right now. Please try again later.',
  };

  var lab = (params.get('lab') || '').toLowerCase();
  var select = form.elements.lab;
  if (lab && select.querySelector('option[value="' + CSS.escape(lab) + '"]')) select.value = lab;
  else if (!lab && /^https:\/\/pocketlab\.fyi\/?($|#)/.test(document.referrer)) select.value = 'hub';
  var kind = (params.get('kind') || '').toLowerCase();
  if (form.querySelector('input[name="kind"][value="' + CSS.escape(kind) + '"]')) form.querySelector('input[name="kind"][value="' + CSS.escape(kind) + '"]').checked = true;

  var details = navigator.userAgent + ' · screen ' + screen.width + '×' + screen.height + ' · window ' + innerWidth + '×' + innerHeight;
  contextText.textContent = '(' + details + ')';
  function syncContext() { context.value = share.checked ? details : ''; }
  share.addEventListener('change', syncContext);
  syncContext();

  function showDone() {
    form.hidden = true;
    done.hidden = false;
    done.focus();
  }
  if (params.get('sent') === '1') showDone();
  else if (messages[params.get('error')]) status.textContent = messages[params.get('error')];

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    syncContext();
    submit.disabled = true;
    status.textContent = 'Sending…';
    fetch(form.action, { method: 'POST', body: new URLSearchParams(new FormData(form)), headers: { Accept: 'application/json' } })
      .then(function (res) { return res.json().catch(function () { return { ok: false, error: 'offline' }; }); })
      .then(function (data) {
        if (data.ok) { form.reset(); status.textContent = ''; showDone(); }
        else status.textContent = messages[data.error] || messages.offline;
      })
      .catch(function () { status.textContent = 'Couldn’t reach pocketlab. Check your connection and try again.'; })
      .then(function () { submit.disabled = false; });
  });
})();
