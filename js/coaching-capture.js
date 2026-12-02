/* Coaching-page email capture.
   Every form with [data-scripts-form] delivers the Say No Scripts PDF through
   /api/download, which adds the person to Flodesk (The Sunday Letter) first and
   only returns the file once that succeeds. data-source on each form tells the
   signup spots apart in Flodesk and in GA4 (event: generate_lead).
   Also runs a mobile-only sticky bar that scrolls to the nearest form. */
(function () {
  var WORKSHEET = 'Say No Scripts';
  var FILE = 'say-no-scripts.pdf';
  var DONE_KEY = 'lf_scripts_done';
  var BAR_KEY = 'lf_scripts_bar_dismissed';
  var BAR_DAYS = 14;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function store(key) { try { localStorage.setItem(key, String(Date.now())); } catch (e) {} }
  function daysSince(key) {
    try { var v = localStorage.getItem(key); return v ? (Date.now() - parseInt(v, 10)) / 86400000 : Infinity; } catch (e) { return Infinity; }
  }
  function ga(name, params) { try { if (typeof gtag === 'function') gtag('event', name, params || {}); } catch (e) {} }
  function notes() {
    var q = new URLSearchParams(location.search);
    return 'utm_source=' + (q.get('utm_source') || '') + '; utm_medium=' + (q.get('utm_medium') || '') +
      '; utm_campaign=' + (q.get('utm_campaign') || '') + '; referrer=' + (document.referrer || '');
  }
  function saveBlob(blob) {
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = FILE; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  function wire(form) {
    var source = form.getAttribute('data-source') || 'coaching-page';
    var btn = form.querySelector('button[type="submit"]');
    var label = btn.textContent;
    var status = form.parentNode.querySelector('.lfc-status');
    var done = form.parentNode.querySelector('.lfc-done');
    function fail(msg) {
      if (status) { status.textContent = msg; status.style.display = 'block'; }
      btn.disabled = false; btn.textContent = label;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (status) status.style.display = 'none';
      var email = form.email.value.trim();
      if (!EMAIL_RE.test(email)) { fail('Please enter a valid email address.'); form.email.focus(); return; }
      btn.disabled = true; btn.textContent = 'Sending...';
      fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: form.firstName ? form.firstName.value.trim() : '',
          email: email, worksheet: WORKSHEET, source: source, notes: notes(),
          company: form.company ? form.company.value : ''
        })
      }).then(function (r) {
        if (!r.ok) {
          return r.json().catch(function () { return {}; }).then(function (b) {
            throw new Error(b.error || 'Something went wrong. Please try again, or email reasondxcoaching@gmail.com.');
          });
        }
        return r.blob();
      }).then(function (blob) {
        saveBlob(blob);
        store(DONE_KEY); store('lf_kit_done');
        ga('generate_lead', { source: source, page: location.pathname });
        ga('mailing_list_signup', { source: source });
        form.style.display = 'none';
        if (done) done.style.display = 'block';
        hideBar(true);
      }).catch(function (err) { fail(err.message); });
    });
  }

  /* Mobile sticky bar */
  var bar = null;
  function hideBar(permanent) {
    if (!bar) return;
    bar.classList.remove('show');
    document.body.classList.remove('lfc-bar-on');
    if (permanent) { bar.remove(); bar = null; }
  }
  function anyInView(nodes) {
    for (var i = 0; i < nodes.length; i++) {
      var r = nodes[i].getBoundingClientRect();
      if (r.height > 0 && r.top < window.innerHeight && r.bottom > 0) return true;
    }
    return false;
  }
  function initBar() {
    if (!window.matchMedia('(max-width: 760px)').matches) return;
    if (daysSince(DONE_KEY) < 3650 || daysSince('lf_kit_done') < 3650 || daysSince(BAR_KEY) < BAR_DAYS) return;
    var hero = document.querySelector('.coaching-hero');
    var forms = document.querySelectorAll('[data-scripts-box]');
    if (!hero || !forms.length) return;
    // Hide the bar while a signup box or a free-session button is on screen,
    // so it never sits on top of the thing it is pointing to.
    var avoid = Array.prototype.slice.call(forms).concat(
      Array.prototype.filter.call(document.querySelectorAll('a[href*="free-session"]'), function (a) { return !a.classList.contains('nav-cta'); }));

    bar = document.createElement('div');
    bar.className = 'lfc-bar mobile-book-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Free Say No Scripts');
    bar.innerHTML = '<button type="button" class="lfc-bar-go">Free: 12 Say No Scripts <span aria-hidden="true">&rarr;</span></button>' +
      '<button type="button" class="lfc-bar-x" aria-label="Dismiss">&times;</button>';
    document.body.appendChild(bar);

    bar.querySelector('.lfc-bar-go').addEventListener('click', function () {
      ga('scripts_bar_click', { page: location.pathname });
      // Scroll to the closest signup box below the reader, else the first one.
      var target = forms[0], y = window.scrollY;
      for (var i = 0; i < forms.length; i++) {
        if (forms[i].getBoundingClientRect().top + y > y) { target = forms[i]; break; }
      }
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      var input = target.querySelector('input[type="email"]');
      if (input) setTimeout(function () { input.focus({ preventScroll: true }); }, 600);
    });
    bar.querySelector('.lfc-bar-x').addEventListener('click', function () {
      store(BAR_KEY); ga('scripts_bar_dismiss', { page: location.pathname }); hideBar(true);
    });

    var shown = false, ticking = false;
    function check() {
      ticking = false;
      if (!bar) return;
      var pastHero = hero.getBoundingClientRect().bottom < 0;
      var show = pastHero && !anyInView(avoid);
      bar.classList.toggle('show', show);
      document.body.classList.toggle('lfc-bar-on', show);
      if (show && !shown) { shown = true; ga('scripts_bar_shown', { page: location.pathname }); }
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(check); } }, { passive: true });
    check();
  }

  document.addEventListener('DOMContentLoaded', function () {
    Array.prototype.forEach.call(document.querySelectorAll('form[data-scripts-form]'), wire);
    initBar();
  });
})();
