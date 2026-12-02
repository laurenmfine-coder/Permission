/* Handles every .lf-kit signup on a page.
   With data-file: delivers the worksheet through /api/download, which also adds
   the person to Flodesk (The Sunday Letter). Without it: Sunday Letter only,
   through /api/subscribe. */
(function () {
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function notes() {
    var p = window.lfParams ? window.lfParams() : new URLSearchParams(window.location.search);
    return 'utm_source=' + (p.get('utm_source') || '') + '; utm_medium=' + (p.get('utm_medium') || '') +
      '; utm_campaign=' + (p.get('utm_campaign') || '') + '; referrer=' + (document.referrer || '') +
      '; page=' + window.location.pathname;
  }
  function saveBlob(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  Array.prototype.forEach.call(document.querySelectorAll('.lf-kit'), function (box) {
    var form = box.querySelector('form');
    if (!form) return;
    var btn = form.querySelector('button');
    var status = box.querySelector('.lf-kit-status');
    var done = box.querySelector('.lf-kit-done');
    var label = btn.textContent;
    var sheet = box.getAttribute('data-sheet');
    var file = box.getAttribute('data-file');
    var source = box.getAttribute('data-source') || 'site-kit';
    var audience = box.getAttribute('data-audience') || '';
    function fail(msg) {
      status.textContent = msg;
      status.classList.add('show');
      btn.disabled = false;
      btn.textContent = label;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.classList.remove('show');
      var name = (form.querySelector('[name=firstName]') || {}).value || '';
      var email = ((form.querySelector('[name=email]') || {}).value || '').trim();
      var hp = (form.querySelector('[name=company]') || {}).value || '';
      if (!EMAIL_RE.test(email)) { fail('Please enter a valid email address.'); return; }
      btn.disabled = true;
      btn.textContent = 'Sending...';
      var req;
      if (file) {
        req = fetch('/api/download', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ firstName: name.trim(), email: email, worksheet: sheet, source: source, audience: audience, company: hp, notes: notes() })
        }).then(function (r) { if (!r.ok) throw new Error('bad'); return r.blob(); })
          .then(function (b) { saveBlob(b, file); });
      } else {
        req = fetch('/api/subscribe', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ firstName: name.trim(), email: email, source: source, audience: audience, company: hp, notes: notes() })
        }).then(function (r) { if (!r.ok) throw new Error('bad'); });
      }
      req.then(function () {
        if (typeof gtag === 'function') {
          gtag('event', file ? 'generate_lead' : 'mailing_list_signup', { source: source, audience: audience, worksheet: sheet || '', page: window.location.pathname });
        }
        form.style.display = 'none';
        var note = box.querySelector('.lf-kit-note');
        if (note) note.style.display = 'none';
        done.classList.add('show');
        if (file) { try { localStorage.setItem('lf_kit_done', String(Date.now())); } catch (e) {} }
        var pill = document.querySelector('.lf-kit-pill');
        if (pill) pill.remove();
      }).catch(function () {
        fail('Something went wrong. Please try again, or email ReasonDxCoaching@gmail.com.');
      });
    });
  });

  /* Mobile-only floating pill: "Free: <worksheet>". Tapping scrolls to the
     nearest worksheet signup on the page. Sits bottom right so the chat bubble
     (bottom left) stays usable. Hidden while a signup box or a free-session
     button is on screen, for 14 days after it is closed, and for good once the
     visitor has downloaded any worksheet. */
  (function () {
    var DISMISS_KEY = 'lf_kit_pill_dismissed';
    function since(key) {
      try { var v = localStorage.getItem(key); return v ? (Date.now() - parseInt(v, 10)) / 86400000 : Infinity; } catch (e) { return Infinity; }
    }
    if (!window.matchMedia || !window.matchMedia('(max-width: 760px)').matches) return;
    if (document.querySelector('.mobile-book-bar, [data-scripts-box]')) return; // page has its own bar
    var kits = Array.prototype.filter.call(document.querySelectorAll('.lf-kit[data-file][data-sheet]'), function (k) { return !!k.querySelector('form'); });
    if (!kits.length) return;
    if (since('lf_kit_done') < 3650 || since('lf_scripts_done') < 3650 || since(DISMISS_KEY) < 14) return;
    function ga(n, p) { try { if (typeof gtag === 'function') gtag('event', n, p); } catch (e) {} }
    var sheet = kits[0].getAttribute('data-sheet');
    var css = document.createElement('style');
    css.textContent =
      '.lf-kit-pill{position:fixed;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:940;display:flex;align-items:stretch;max-width:calc(100% - 96px);background:#23406E;box-shadow:0 6px 22px rgba(0,0,0,.22);transform:translateY(160%);transition:transform .3s ease;}' +
      '.lf-kit-pill.show{transform:translateY(0);}' +
      '.lf-kit-pill-go{flex:1;min-width:0;padding:13px 14px;background:none;border:0;color:#fff;font-family:"DM Sans",sans-serif;font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;text-align:left;line-height:1.35;cursor:pointer;}' +
      '.lf-kit-pill-x{width:40px;background:none;border:0;border-left:1px solid rgba(255,255,255,.22);color:#fff;font-size:1.3rem;line-height:1;cursor:pointer;}' +
      'body.lf-kit-pill-on .lf-mr{bottom:86px !important;}' +
      '@media (prefers-reduced-motion:reduce){.lf-kit-pill{transition:none;}}';
    document.head.appendChild(css);
    var pill = document.createElement('div');
    pill.className = 'lf-kit-pill';
    pill.setAttribute('role', 'region');
    pill.setAttribute('aria-label', 'Free worksheet');
    pill.innerHTML = '<button type="button" class="lf-kit-pill-go">Free: ' + sheet.replace(/[<>&]/g, '') + ' <span aria-hidden="true">&rarr;</span></button><button type="button" class="lf-kit-pill-x" aria-label="Dismiss">&times;</button>';
    document.body.appendChild(pill);
    var avoid = kits.concat(Array.prototype.filter.call(document.querySelectorAll('a[href*="free-session"]'), function (a) { return !a.classList.contains('nav-cta'); }));
    function inView(n) { var r = n.getBoundingClientRect(); return r.height > 0 && r.top < window.innerHeight && r.bottom > 0; }
    var shown = false, ticking = false;
    function check() {
      ticking = false;
      if (!pill.parentNode) { document.body.classList.remove('lf-kit-pill-on'); return; }
      var show = window.scrollY > window.innerHeight * 0.8 && !avoid.some(inView);
      pill.classList.toggle('show', show);
      document.body.classList.toggle('lf-kit-pill-on', show);
      if (show && !shown) { shown = true; ga('kit_pill_shown', { worksheet: sheet, page: location.pathname }); }
    }
    pill.querySelector('.lf-kit-pill-go').addEventListener('click', function () {
      ga('kit_pill_click', { worksheet: sheet, page: location.pathname });
      var target = kits[0];
      for (var i = 0; i < kits.length; i++) { if (kits[i].getBoundingClientRect().top > 0) { target = kits[i]; break; } }
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      var input = target.querySelector('input[type="email"], input[name="email"]');
      if (input) setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) {} }, 650);
    });
    pill.querySelector('.lf-kit-pill-x').addEventListener('click', function () {
      try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch (e) {}
      ga('kit_pill_dismiss', { worksheet: sheet, page: location.pathname });
      pill.remove(); document.body.classList.remove('lf-kit-pill-on');
    });
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(check); } }, { passive: true });
    check();
  })();
})();
