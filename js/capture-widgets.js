/* Site-wide email capture: exit-intent popup, plus a homepage-only
   scroll-triggered newsletter test.
   Posts to /api/subscribe, the site's single Flodesk signup endpoint (same one
   resources.html posts to), tagged with a distinct source per widget so leads
   can be told apart in Flodesk without touching the backend. */
(function () {
  // Loaded by the page itself or by attribution.js; run once either way.
  if (window.__pfCaptureLoaded) return;
  window.__pfCaptureLoaded = true;
  var SIGNUP_ENDPOINT = '/api/subscribe';
  // Physician pages send people to the women-in-medicine group. Every other page
  // sends them to the open group, Make Room For It: Talk It Through.
  var IS_PHYS_PAGE = /physician|non-clinical/.test(window.location.pathname);
  var FB_GROUP_URL = IS_PHYS_PAGE
    ? 'https://www.facebook.com/groups/physicianmomsatacrossroads'
    : 'https://www.facebook.com/groups/permissiontochange';
  var FB_GROUP_BLURB = IS_PHYS_PAGE
    ? 'Physician Women at a Crossroads is a free private group for women in medicine. No coaching pitch, no program, nothing for sale inside it.'
    : 'Make Room For It: Talk It Through is a free private group for anyone who needs a place to think out loud. Leave with your next step. Nothing for sale inside it.';
  var FB_LINK_HTML = '<a class="pf-fb-link" href="' + FB_GROUP_URL + '" target="_blank" rel="noopener">Or join our free Facebook community &rarr;</a>';
  var STICKY_KEY = 'pf_sticky_dismissed';
  var EXIT_KEY = 'pf_exit_seen';
  var NEWSLETTER_KEY = 'pf_newsletter_seen';
  var SESSION_GUARD_KEY = 'pf_popup_shown_session';
  var STICKY_DAYS = 14;
  var EXIT_DAYS = 30;
  var NEWSLETTER_DAYS = 14;
  var SUBSCRIBED_KEY = 'pf_subscribed';
  // The signup popup comes back at most once every two weeks after it is
  // shown, and never again once the visitor signs up anywhere on the site.
  var WELCOME_DAYS = 14;
  var WELCOME_DELAY_MS = 20000;
  var WELCOME_SCROLL = 0.4;

  function daysAgo(key) {
    var v = localStorage.getItem(key);
    if (!v) return Infinity;
    return (Date.now() - parseInt(v, 10)) / 86400000;
  }
  function mark(key) {
    try { localStorage.setItem(key, String(Date.now())); } catch (e) {}
  }
  function popupAlreadyShownThisSession() {
    try { return sessionStorage.getItem(SESSION_GUARD_KEY) === '1'; } catch (e) { return false; }
  }
  function markPopupShownThisSession() {
    try { sessionStorage.setItem(SESSION_GUARD_KEY, '1'); } catch (e) {}
  }
  function isSubscribed() {
    try { return !!localStorage.getItem(SUBSCRIBED_KEY); } catch (e) { return false; }
  }
  (function watchSignups() {
    var orig = window.fetch;
    if (!orig) return;
    window.fetch = function (input, init) {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var method = ((init && init.method) || 'GET').toUpperCase();
      var p = orig.apply(this, arguments);
      if (method === 'POST' && /\/api\/(subscribe|download)/.test(url)) {
        p.then(function (r) { if (r && r.ok) mark(SUBSCRIBED_KEY); }).catch(function () {});
      }
      return p;
    };
  })();
  function emailValid(v) {
    return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
  }
  function isHomepage() {
    var p = window.location.pathname;
    return p === '/' || p === '' || /\/index\.html$/.test(p);
  }
  function utmNotes() {
    var params = (window.lfParams ? window.lfParams() : new URLSearchParams(window.location.search));
    return 'utm_source=' + (params.get('utm_source') || '') +
      '; utm_medium=' + (params.get('utm_medium') || '') +
      '; utm_campaign=' + (params.get('utm_campaign') || '') +
      '; referrer=' + (document.referrer || '');
  }
  // Spam trap: a field people never see. Bots fill it in, and /api/subscribe
  // then quietly drops the signup. LOADED_AT lets it drop instant submissions too.
  var LOADED_AT = Date.now();
  var TRAP_HTML = '<label aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden;">Company <input type="text" name="company" tabindex="-1" autocomplete="off"></label>';
  function submitLead(email, name, source, extra, onDone, audience, trap) {
    var formBody = 'firstName=' + encodeURIComponent(name || '') +
      '&company=' + encodeURIComponent(trap || '') +
      '&elapsed=' + (Date.now() - LOADED_AT) +
      (audience ? '&audience=' + encodeURIComponent(audience) : '') +
      '&email=' + encodeURIComponent(email) +
      '&source=' + encodeURIComponent(source) +
      '&userGroup=' + encodeURIComponent('CoachingLead') +
      '&leadStage=' + encodeURIComponent(extra || source) +
      '&notes=' + encodeURIComponent(utmNotes());
    fetch(SIGNUP_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formBody
    }).then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function () { onDone(true); })
      .catch(function () { onDone(false); });
  }

  var CSS = '.pf-widget-css{}' +
    '.pf-overlay{position:fixed;inset:0;background:rgba(26,26,26,0.55);z-index:9998;display:none;align-items:center;justify-content:center;padding:20px;}' +
    '.pf-overlay.open{display:flex;}' +
    '.pf-modal{background:#FFFFFF;max-width:440px;width:100%;padding:40px 32px;position:relative;box-shadow:0 20px 60px rgba(0,0,0,0.25);font-family:inherit;}' +
    '.pf-modal-close{position:absolute;top:14px;right:16px;background:none;border:none;font-size:1.4rem;cursor:pointer;color:#8C8580;line-height:1;}' +
    '.pf-modal-eyebrow{font-size:0.72rem;letter-spacing:0.14em;text-transform:uppercase;color:#B8975A;font-weight:600;margin-bottom:10px;}' +
    '.pf-modal-title{font-size:1.5rem;line-height:1.25;margin-bottom:12px;color:#1A1A1A;font-weight:600;}' +
    '.pf-modal-body{font-size:0.92rem;line-height:1.6;color:#5A5450;margin-bottom:20px;}' +
    '.pf-modal input[type=text],.pf-modal input[type=email]{width:100%;padding:12px 14px;border:1px solid #E5E0DA;margin-bottom:10px;font-size:0.92rem;font-family:inherit;background:#FFFFFF;}' +
    '.pf-modal input:focus{outline:none;border-color:#23406E;}' +
    '.pf-modal textarea{width:100%;padding:12px 14px;border:1px solid #E5E0DA;margin-bottom:10px;font-size:0.92rem;font-family:inherit;background:#FFFFFF;min-height:96px;resize:vertical;line-height:1.6;}' +
    '.pf-modal textarea:focus{outline:none;border-color:#23406E;}' +
    '.pf-modal-alt{display:block;margin-top:12px;font-size:0.8rem;color:#8C8580;text-decoration:underline;background:none;border:none;cursor:pointer;font-family:inherit;width:100%;}' +
    '.pf-modal-submit{width:100%;padding:13px;background:#23406E;color:#fff;border:none;font-size:0.9rem;letter-spacing:0.02em;cursor:pointer;font-family:inherit;margin-top:4px;}' +
    '.pf-modal-submit:hover{background:#182D4E;}' +
    '.pf-modal-submit:disabled{opacity:0.6;cursor:default;}' +
    '.pf-modal-note{font-size:0.72rem;color:#8C8580;margin-top:12px;text-align:center;}' +
    '.pf-fb-link{display:block;margin-top:10px;font-size:0.78rem;text-align:center;color:#23406E;text-decoration:underline;text-underline-offset:3px;}' +
    '.pf-modal-head{display:flex;align-items:center;gap:14px;margin-bottom:14px;padding-right:24px;}' +
    '.pf-modal-photo{width:58px;height:58px;border-radius:50%;object-fit:cover;object-position:50% 20%;flex:0 0 58px;border:2px solid #EDE9E4;}' +
    '.pf-modal-head .pf-modal-eyebrow{margin:0;}' +
    '.pf-modal-from{font-size:0.82rem;color:#5A5450;margin:4px 0 0;}' +
    '.pf-modal-nothanks{display:block;margin:12px auto 0;background:none;border:none;font-family:inherit;font-size:0.8rem;color:#8C8580;text-decoration:underline;text-underline-offset:3px;cursor:pointer;}' +
    '@media(max-width:640px){' +
      '.pf-overlay{align-items:flex-end;padding:0;background:rgba(26,26,26,0.35);}' +
      '.pf-modal{max-width:none;padding:26px 20px 20px;border-top:3px solid #B8975A;box-shadow:0 -10px 40px rgba(0,0,0,0.2);animation:pfUp .35s ease;}' +
      '.pf-modal-title{font-size:1.3rem;margin-bottom:8px;}' +
      '.pf-modal-body{font-size:0.9rem;margin-bottom:14px;}' +
      '.pf-modal-photo{width:48px;height:48px;flex-basis:48px;}' +
    '}' +
    '@keyframes pfUp{from{transform:translateY(100%);}to{transform:translateY(0);}}';

  var INLINE_CSS =
    '.pf-modal-input{display:block;width:100%;box-sizing:border-box;padding:12px 14px;margin:0 0 10px;border:1px solid #D9D3CC;background:#fff;font-family:inherit;font-size:1rem;color:#1A1A1A;}' +
    '.pf-inline{background:#EDE9E4;border-top:3px solid #B8975A;padding:32px 34px;margin:48px 0;font-family:"DM Sans",sans-serif;}' +
    '.pf-inline-eyebrow{font-size:0.68rem !important;letter-spacing:0.2em;text-transform:uppercase;color:#23406E !important;margin:0 0 10px !important;line-height:1.4 !important;}' +
    '.pf-inline-title{font-family:"Playfair Display",serif;font-size:1.6rem !important;font-weight:400;line-height:1.25 !important;color:#1A1A1A !important;margin:0 0 12px !important;}' +
    '.pf-inline-text{font-size:1rem !important;line-height:1.7 !important;color:#4A4540 !important;margin:0 0 18px !important;}' +
    '.pf-inline form{display:flex;gap:10px;flex-wrap:wrap;}' +
    '.pf-inline input{flex:1 1 180px;min-width:0;padding:13px 14px;border:1px solid #D9D3CC;background:#fff;font-family:inherit;font-size:1rem;color:#1A1A1A;}' +
    '.pf-inline button{padding:13px 22px;background:#23406E;color:#fff;border:0;cursor:pointer;font-family:inherit;font-size:0.7rem;letter-spacing:0.16em;text-transform:uppercase;}' +
    '.pf-inline button:hover{background:#182D4E;}' +
    '.pf-inline-note{font-size:0.85rem !important;color:#6E6863 !important;margin:14px 0 0 !important;line-height:1.6 !important;}' +
    '.pf-inline-note a{color:#23406E !important;}' +
    '.pf-inline-msg{font-size:1rem !important;color:#1A1A1A !important;margin:0 !important;}' +
    '@media (max-width:600px){.pf-inline{padding:26px 22px;}.pf-inline button{width:100%;}}';

  // Inline signup placed partway through article pages. Readers arriving from
  // search get a small next step (a worksheet plus The Sunday Letter) at the
  // moment they are most engaged, plus a quiet link to the free session.
  function inlineOffer() {
    var p = window.location.pathname;
    if (isShoppingPage()) {
      return { tool: '', url: '', deals: true,
        title: 'The week\'s best deals, every Friday.',
        text: 'Friday Finds: the sales and codes worth your time, checked by hand, with the picks I actually buy. One email before the weekend. Free.' };
    }
    if (/boundar|say-no|people-pleasing|guilt/.test(p)) {
      return { tool: 'Is This One Worth It?', url: '/worth-it',
        title: 'Not sure this one is worth the fight?',
        text: 'Get the free two-minute worksheet that helps you decide whether to let it go or hold the line, with scripts. Plus The Sunday Letter: one short letter and one tool you can use, every Sunday morning.' };
    }
    if (/mental-load|overwhelm|make-time|make-room|work-life/.test(p)) {
      return { tool: 'The Invisible List', url: '/invisible-list',
        title: 'Get the list out of your head.',
        text: 'Get the free Invisible List worksheet to see everything you are carrying and hand off two things. Plus The Sunday Letter: one short letter and one tool you can use, every Sunday morning.' };
    }
    return { tool: '', url: '',
      title: 'One short letter. One tool you can use.',
      text: 'The Sunday Letter lands Sunday mornings with one essay, one exercise you can actually do, and a few links worth your time. Free.' };
  }

  function initInlineSignup() {
    var art = document.querySelector('article.post-body');
    if (!art || document.querySelector('.pf-inline')) return;
    if (isShoppingPage() && document.querySelector('.lf-kit[data-audience="shopping"], .dz-form')) return; // page already has a deals signup
    if (/worth-it|invisible-list|free-session|booking-confirmed|join-emails|template/.test(window.location.pathname)) return;
    var ps = Array.prototype.filter.call(art.children, function (el) { return el.tagName === 'P'; });
    if (ps.length < 6) return;
    var slot = art.querySelector('[data-signup-slot]');
    var anchor = slot || ps[Math.floor(ps.length * 0.4)];
    var o = inlineOffer();
    var box = document.createElement('aside');
    box.className = 'pf-inline';
    box.setAttribute('aria-label', 'Free worksheet and newsletter signup');
    box.innerHTML =
      '<p class="pf-inline-eyebrow">Free' + (o.tool ? ' worksheet &middot; ' + o.tool : (o.deals ? ' &middot; Friday Finds' : ' &middot; The Sunday Letter')) + '</p>' +
      '<p class="pf-inline-title">' + o.title + '</p>' +
      '<p class="pf-inline-text">' + o.text + '</p>' +
      '<form novalidate>' + TRAP_HTML +
        '<input type="text" name="name" placeholder="First name" autocomplete="given-name" aria-label="First name">' +
        '<input type="email" name="email" placeholder="Email" autocomplete="email" aria-label="Email" required>' +
        '<button type="submit">' + (o.tool ? 'Send it to me' : (o.deals ? 'Send me Friday Finds' : 'Get the letter')) + '</button>' +
      '</form>' +
      '<p class="pf-inline-note">' + (o.deals ? 'Unsubscribe anytime. <a href="/deals">See today\'s deals</a>.' : 'Unsubscribe anytime. Rather talk it through? <a href="/free-session?utm_source=site&amp;utm_content=inline_article">Your first coaching session is free</a>.') + '</p>';
    anchor.parentNode.insertBefore(box, anchor.nextSibling);
    var form = box.querySelector('form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = form.email.value.trim(), name = form.name.value.trim();
      if (!emailValid(email)) { form.email.focus(); form.email.style.borderColor = '#B5654A'; return; }
      form.querySelector('button').disabled = true;
      submitLead(email, name, o.deals ? 'inline_deals' : 'inline_article', 'inline_' + window.location.pathname, function () {
        mark(EXIT_KEY);
        try { if (typeof gtag === 'function') gtag('event', 'generate_lead', { source: o.deals ? 'inline_deals' : 'inline_article', page: window.location.pathname }); } catch (err) {}
        var msg;
        if (o.deals) {
          msg = '<p class="pf-inline-msg"><strong>You are on the list.</strong> Your first Friday Finds lands this Friday. <a href="/deals" style="color:#23406E;">See today\'s deals &rarr;</a>';
        } else {
          msg = '<p class="pf-inline-msg"><strong>You are on the list.</strong> The next letter lands Sunday morning.';
          if (o.url) msg += ' <a href="' + o.url + '" style="color:#23406E;">Open ' + o.tool + ' now &rarr;</a>';
          msg += '<br>Want to talk it through? <a href="https://calendly.com/reasondxcoaching/free-session" style="color:#23406E;">Book your free session &rarr;</a>';
        }
        form.outerHTML = msg + '</p>';
      }, o.deals ? 'shopping' : '', form.company.value);
    });
    if (typeof gtag === 'function') {
      try {
        var seen = false;
        new IntersectionObserver(function (en, obs) {
          if (!seen && en[0].isIntersecting) { seen = true; gtag('event', 'inline_signup_view', { page: window.location.pathname }); obs.disconnect(); }
        }).observe(box);
      } catch (err) {}
    }
  }

  function injectCSS() {
    if (document.getElementById('pf-widget-style')) return;
    var s = document.createElement('style');
    s.id = 'pf-widget-style';
    s.textContent = CSS + INLINE_CSS;
    document.head.appendChild(s);
  }

  // The popup offers The Sunday Letter, or Friday Finds on shopping pages. It
  // stays off pages where interrupting a conversion in progress would hurt.
  function isShoppingPage() {
    var p = window.location.pathname.replace(/\.html$/, '');
    if (/boundar/.test(p)) return false; // boundary-vs-ultimatum is a coaching page
    return /\/(deals|clinique|grove|recommendations|is-grove-worth-it|quiet-morning-coffee-setup)$/.test(p) ||
      /(discount-code|promo-code|^\/gifts-|^\/best-(?!books)|^\/clinique-|^\/post-why-i-trust-clinique|hypoallergenic|fragrance-free|mascara-|non-toxic|cleaning-products|dish-soap|laundry|dryer-sheets|sensitive-skin|skin-care|perfume|camp-snap|camera-for-kids|screen-free-camera)/.test(p) ||
      // Product and gift pages: shoppers get the deals email too.
      /(black-friday|gift-card|gift-guide|gift-sets|-gifts|^\/gifts$|what-to-buy-with|-review$|-vs-|pajama|mattress|^\/hotel-|^\/sleep$|favorites-under|doodle-essentials|home-office-setup|january-home-reset|relaxing-home-ideas|winter-trip-packing-list|washable-travel-gear|what-to-wear-on-a-plane|machine-washable-luxuries|teak-patio-furniture|cruise-packing-list|business-trip-packing-list|percale-vs-sateen-sheets|belated-christmas-gifts|new-years-gifts|work-bag-essentials|walking-weightlifting|^\/pilates$|home-coffee-bar|professional-wardrobe|-sale$)/.test(p);
  }

  function exitVariant() {
    var p = window.location.pathname;
    if (/\/(free-session|booking-confirmed|quiz|join-emails|coaching-gift-certificate)(\.html)?$/.test(p)) return null; // never interrupt a conversion
    if (/expert-witness/.test(p)) return null; // attorney pages stand alone
    // Worksheet and self-check pages already ask for the email on the page.
    if (/\/(yes-invoice|ikigai-reset|how-full-is-your-plate|stuck|physician-women|worth-it|invisible-list)(\.html)?$/.test(p)) return null;
    // Shopping pages offer Friday Finds, the weekly deals email, instead.
    if (isShoppingPage()) return 'deals';
    return 'sunday_letter';
  }

  function buildExitModal(variant) {
    if (variant === 'deals') return buildDealsExitModal();
    var overlay = document.createElement('div');
    overlay.className = 'pf-overlay';
    overlay.id = 'pf-exit-overlay';
    overlay.innerHTML =
      '<div class="pf-modal" role="dialog" aria-modal="true" aria-labelledby="pf-exit-title">' +
        '<button class="pf-modal-close" aria-label="Close" onclick="window.__pfCloseExit()">&times;</button>' +
        '<div class="pf-modal-head"><img class="pf-modal-photo" src="/headshot.jpg" alt="Lauren Fine" width="58" height="58" loading="lazy">' +
          '<div><p class="pf-modal-eyebrow">The Sunday Letter</p><p class="pf-modal-from">From Lauren Fine, MD</p></div></div>' +
        '<h3 class="pf-modal-title" id="pf-exit-title">One short letter. One tool you can use.</h3>' +
        '<p class="pf-modal-body">Every Sunday morning: one essay, one exercise you can actually do that week, and a few links worth your time. Free.</p>' +
        '<form id="pf-exit-form" novalidate>' + TRAP_HTML +
          '<input class="pf-modal-input" type="text" name="name" placeholder="First name" autocomplete="given-name" aria-label="First name">' +
          '<input class="pf-modal-input" type="email" name="email" placeholder="Email" autocomplete="email" aria-label="Email" required>' +
          '<button class="pf-modal-submit" type="submit" style="width:100%;">Send me the Sunday Letter</button>' +
        '</form>' +
        '<p class="pf-modal-note">Unsubscribe anytime. ' + FB_LINK_HTML + '</p>' +
        '<button class="pf-modal-nothanks" type="button" onclick="window.__pfCloseExit()">No thanks</button>' +
      '</div>';
    document.body.appendChild(overlay);
    var form = overlay.querySelector('#pf-exit-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = form.email.value.trim(), name = form.name.value.trim();
      if (!emailValid(email)) { form.email.focus(); form.email.style.borderColor = '#B5654A'; return; }
      form.querySelector('button').disabled = true;
      submitLead(email, name, 'exit_popup', 'exit_popup_sunday_letter', function () {
        mark(EXIT_KEY);
        try { if (typeof gtag === 'function') gtag('event', 'generate_lead', { source: 'exit_popup', page: window.location.pathname }); } catch (err) {}
        form.outerHTML = '<p class="pf-modal-body"><strong>You are on the list.</strong> The next letter lands Sunday morning.</p><a class="pf-modal-submit" href="https://calendly.com/reasondxcoaching/free-session" style="display:block;text-align:center;text-decoration:none;">Book your free session</a>';
      }, '', form.company.value);
    });
  }

  function buildDealsExitModal() {
    var overlay = document.createElement('div');
    overlay.className = 'pf-overlay';
    overlay.id = 'pf-exit-overlay';
    overlay.innerHTML =
      '<div class="pf-modal" role="dialog" aria-modal="true" aria-labelledby="pf-exit-title">' +
        '<button class="pf-modal-close" aria-label="Close" onclick="window.__pfCloseExit()">&times;</button>' +
        '<div class="pf-modal-head"><img class="pf-modal-photo" src="/headshot.jpg" alt="Lauren Fine" width="58" height="58" loading="lazy">' +
          '<div><p class="pf-modal-eyebrow">Friday Finds</p><p class="pf-modal-from">Weekly deals from Lauren Fine</p></div></div>' +
        '<h3 class="pf-modal-title" id="pf-exit-title">The week\'s best deals, every Friday.</h3>' +
        '<p class="pf-modal-body">Sales and codes worth your time, checked by hand, with the picks I actually buy. One email before the weekend. Free.</p>' +
        '<form id="pf-exit-form" novalidate>' + TRAP_HTML +
          '<input class="pf-modal-input" type="email" name="email" placeholder="Email" autocomplete="email" aria-label="Email" required>' +
          '<input type="hidden" name="name" value="">' +
          '<button class="pf-modal-submit" type="submit" style="width:100%;">Send me Friday Finds</button>' +
        '</form>' +
        '<p class="pf-modal-note">Unsubscribe anytime.</p>' +
        '<button class="pf-modal-nothanks" type="button" onclick="window.__pfCloseExit()">No thanks</button>' +
      '</div>';
    document.body.appendChild(overlay);
    var form = overlay.querySelector('#pf-exit-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = form.email.value.trim();
      if (!emailValid(email)) { form.email.focus(); form.email.style.borderColor = '#B5654A'; return; }
      form.querySelector('button').disabled = true;
      submitLead(email, '', 'exit_popup_deals', 'deals', function () {
        mark(EXIT_KEY);
        try { if (typeof gtag === 'function') gtag('event', 'generate_lead', { source: 'exit_popup_deals', page: window.location.pathname }); } catch (err) {}
        form.outerHTML = '<p class="pf-modal-body"><strong>You are on the list.</strong> Your first Friday Finds lands this Friday.</p><a class="pf-modal-submit" href="/deals" style="display:block;text-align:center;text-decoration:none;">See today\'s deals</a>';
      }, 'shopping', form.company.value);
    });
  }

  function buildNewsletterModal() {
    var overlay = document.createElement('div');
    overlay.className = 'pf-overlay';
    overlay.id = 'pf-newsletter-overlay';
    overlay.innerHTML =
      '<div class="pf-modal">' +
        '<button class="pf-modal-close" aria-label="Close" onclick="window.__pfCloseNewsletter()">&times;</button>' +
        '<p class="pf-modal-eyebrow">Permission to Change</p>' +
        '<h3 class="pf-modal-title">Let\'s talk, or join the conversation.</h3>' +
        '<p class="pf-modal-body">A free 55-minute coaching session is the easiest way to see if this is a fit. Or, if you\'re not ready for that yet, join a free community of people working through the same questions.</p>' +
        '<a class="pf-modal-submit" href="free-session.html" style="display:block;text-align:center;text-decoration:none;margin-bottom:10px;" onclick="window.__pfNewsletterCtaClick(\'booking\')">Book a Free Coaching Session</a>' +
        '<a class="pf-modal-submit" href="' + FB_GROUP_URL + '" target="_blank" rel="noopener" style="display:block;text-align:center;text-decoration:none;background:#fff;color:#23406E;border:1px solid #23406E;" onclick="window.__pfNewsletterCtaClick(\'facebook\')">Join the Free Facebook Group</a>' +
        '<p class="pf-modal-note" style="margin-top:14px;">Not ready for either? <a href="resources.html" style="color:#8C8580;text-decoration:underline;">Grab the free Pivot Decision Framework worksheet</a> instead.</p>' +
      '</div>';
    document.body.appendChild(overlay);
  }

  window.__pfCloseExit = function () {
    var el = document.getElementById('pf-exit-overlay');
    if (el && el.classList.contains('open')) {
      el.classList.remove('open');
      try { if (typeof gtag === 'function') gtag('event', 'exit_popup_closed', { page: window.location.pathname }); } catch (e) {}
    }
  };
  window.__pfCloseNewsletter = function () {
    var el = document.getElementById('pf-newsletter-overlay');
    if (el) el.classList.remove('open');
    mark(NEWSLETTER_KEY);
  };
  window.__pfExitFbClick = function () {
    mark(EXIT_KEY);
    if (typeof gtag === 'function') {
      gtag('event', 'exit_popup_click', { variant: 'facebook', page: window.location.pathname });
    }
  };
  window.__pfNewsletterCtaClick = function (which) {
    mark(NEWSLETTER_KEY);
    if (typeof gtag === 'function') {
      gtag('event', 'newsletter_popup_click', { variant: which, page: window.location.pathname });
    }
  };

  function isTouchDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }

  // One newsletter popup, on every page and every device. It opens after the
  // visitor has spent 20 seconds on the page or read 40% of it, whichever
  // comes first. On desktop, moving the mouse toward the browser tabs opens
  // it early. On phones it slides up from the bottom instead of covering the
  // page, which keeps it inside Google's rules for mobile popups.
  // It waits while a booking button is on screen or while the visitor is
  // typing in a form, shows at most once per visit and once every two weeks,
  // and never again after a signup anywhere on the site.
  function initPopup() {
    if (isSubscribed()) return;
    if (daysAgo(EXIT_KEY) < WELCOME_DAYS) return;
    if (popupAlreadyShownThisSession()) return;
    var variant = exitVariant();
    if (!variant) return;
    buildExitModal(variant);
    var overlay = document.getElementById('pf-exit-overlay');
    var triggered = false, retryId = null, typing = false;

    overlay.addEventListener('click', function (e) { if (e.target === overlay) window.__pfCloseExit(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && overlay.classList.contains('open')) window.__pfCloseExit(); });
    document.addEventListener('focusin', function (e) {
      var t = e.target;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !overlay.contains(t)) typing = true;
    });

    function blocked() {
      if (typing || bookingCtaInView()) return true;
      var other = document.querySelector('.pf-overlay.open');
      return !!(other && other !== overlay);
    }
    function open(how) {
      if (triggered || popupAlreadyShownThisSession()) return;
      triggered = true;
      markPopupShownThisSession();
      mark(EXIT_KEY);
      overlay.classList.add('open');
      if (typeof gtag === 'function') {
        gtag('event', 'exit_popup_shown', { variant: variant, trigger: how, page: window.location.pathname });
      }
    }
    function fire(how) {
      if (triggered) return;
      if (!blocked()) { open(how); return; }
      if (how === 'exit' || retryId !== null) return;
      retryId = setInterval(function () {
        if (triggered) { clearInterval(retryId); return; }
        if (!blocked()) { clearInterval(retryId); open(how + '_deferred'); }
      }, 2500);
    }

    var timerId = setTimeout(function () { fire('timer'); }, WELCOME_DELAY_MS);
    function onScroll() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 0 && window.scrollY / h >= WELCOME_SCROLL) {
        window.removeEventListener('scroll', onScroll);
        clearTimeout(timerId);
        fire('scroll');
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    if (!isTouchDevice()) {
      document.addEventListener('mouseout', function (e) {
        if (e.clientY <= 0 && !e.relatedTarget) fire('exit');
      });
    }
  }

  // True when a "book a free session" call to action is currently on screen.
  // The nav CTA is excluded: it is sticky, so it is always in view and would
  // suppress the popup permanently.
  function isPinned(el) {
    for (var n = el; n && n !== document.body; n = n.parentElement) {
      var pos = getComputedStyle(n).position;
      if (pos === 'fixed' || pos === 'sticky') return true;
    }
    return false;
  }
  function bookingCtaInView() {
    var ctas = document.querySelectorAll('a[href*="free-session"]');
    for (var i = 0; i < ctas.length; i++) {
      if (ctas[i].classList.contains('nav-cta')) continue;
      if (isPinned(ctas[i])) continue; // bars pinned to the screen are always in view
      var r = ctas[i].getBoundingClientRect();
      if (r.height > 0 && r.top < window.innerHeight && r.bottom > 0) return true;
    }
    return false;
  }

  // Homepage-only: newsletter modal fires on a timer or scroll depth,
  // whichever comes first. Shares the same one-popup-per-session guard as
  // exit-intent, so a visitor never sees both in one visit. Suppressed for
  // 14 days once seen, dismissed or not.
  //
  // The modal never opens while a booking CTA is on screen. The old 13s timer
  // routinely fired just as the reader reached "Book a free coaching session"
  // and covered it, interrupting people at the exact moment of intent. When a
  // trigger lands during that window the popup is deferred and retried rather
  // than cancelled, so lead capture still happens once the CTA scrolls away.
  function initNewsletterTest() {
    if (!isHomepage()) return;
    if (daysAgo(NEWSLETTER_KEY) < NEWSLETTER_DAYS) return;
    buildNewsletterModal();
    var triggered = false;
    var pendingType = null;
    var retryId = null;

    function open(triggerType) {
      triggered = true;
      markPopupShownThisSession();
      mark(NEWSLETTER_KEY);
      document.getElementById('pf-newsletter-overlay').classList.add('open');
      if (typeof gtag === 'function') gtag('event', 'newsletter_popup_shown', { source: 'homepage_' + triggerType });
    }

    function fire(triggerType) {
      if (triggered || popupAlreadyShownThisSession()) return;
      if (bookingCtaInView()) {
        // Hold it. Re-check shortly; the reader is looking at the CTA.
        pendingType = pendingType || triggerType;
        if (retryId === null) {
          retryId = setInterval(function () {
            if (triggered || popupAlreadyShownThisSession()) { clearInterval(retryId); retryId = null; return; }
            if (!bookingCtaInView()) {
              clearInterval(retryId); retryId = null;
              open(pendingType || 'deferred');
            }
          }, 2000);
        }
        return;
      }
      open(triggerType);
    }

    var timerId = setTimeout(function () { fire('timer'); }, 45000);
    window.addEventListener('scroll', function () {
      var scrollDepth = (window.scrollY + window.innerHeight) / document.documentElement.scrollHeight;
      if (scrollDepth >= 0.55) {
        clearTimeout(timerId);
        fire('scroll');
      }
    });
  }

  function initStickyBar() {
    // Removed site-wide: risked surfacing "not ready to book?" language next to
    // trust-building content (e.g. the certification FAQ), which read as the
    // site echoing doubt back at the reader. Exit-intent popup remains as the
    // passive-capture mechanism instead.
  }


  // Count every click that leads to the Facebook group, on any page, unless
  // the link already reports itself through trackGroupJoin().
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href*="physicianmomsatacrossroads"], a[href*="groups/permissiontochange"]') : null;
    if (!a || typeof gtag !== 'function') return;
    if ((a.getAttribute('onclick') || '').indexOf('trackGroupJoin') !== -1) return;
    var grp = a.href.indexOf('physicianmomsatacrossroads') !== -1 ? 'physician-women-at-a-crossroads' : 'make-room-for-it';
    gtag('event', 'group_join_click', { group: grp, source: window.location.pathname });
  }, true);

  function init() {
    injectCSS();
    initPopup();
    // Homepage timed modal disabled: the homepage hero now carries an inline
    // Sunday Letter signup next to the booking CTA, so a timed popup only
    // interrupts. initNewsletterTest() is left defined but is not called.
    initStickyBar();
    initInlineSignup();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
