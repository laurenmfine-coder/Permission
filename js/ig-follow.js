/* Instagram follow band. Loaded on every page from attribution.js.
   Adds a prominent "Follow on Instagram" band above the footer on every page,
   and a second one near the top of the homepage. */
(function () {
  if (window.__igFollowLoaded) return;
  window.__igFollowLoaded = true;
  if (/expert-witness/.test(location.pathname)) return;

  var HANDLE = 'make_room_for_it';
  var URL = 'https://www.instagram.com/' + HANDLE + '/';
  var ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16M12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.9 5.9 0 0 0-2.13 1.38A5.9 5.9 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.13a5.9 5.9 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.9 5.9 0 0 0 2.13-1.38 5.9 5.9 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.9 5.9 0 0 0-1.38-2.13A5.9 5.9 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z"/></svg>';

  var css = '' +
    '.igf-band{background:var(--cream,#EDE9E4);border-top:1px solid rgba(0,0,0,.06);border-bottom:1px solid rgba(0,0,0,.06);padding:44px 24px;text-align:center;}' +
    '.igf-inner{max-width:720px;margin:0 auto;}' +
    '.igf-kicker{font-size:.72rem;letter-spacing:.18em;text-transform:uppercase;color:var(--terracotta,#B5654A);margin:0 0 10px;font-weight:600;}' +
    '.igf-title{font-family:"Playfair Display",Georgia,serif;font-size:clamp(1.5rem,3.2vw,2.1rem);line-height:1.2;margin:0 0 10px;color:var(--black,#1a1a1a);font-weight:500;}' +
    '.igf-title em{font-style:italic;}' +
    '.igf-text{font-size:1rem;line-height:1.65;color:var(--black,#1a1a1a);font-weight:300;margin:0 auto 22px;max-width:560px;}' +
    '.igf-btn{display:inline-flex;align-items:center;gap:10px;background:linear-gradient(45deg,#f09433,#dc2743 50%,#bc1888);color:#fff !important;text-decoration:none !important;padding:14px 26px;font-size:.95rem;font-weight:600;letter-spacing:.02em;border-radius:2px;box-shadow:0 6px 18px rgba(188,24,136,.22);transition:transform .15s ease,box-shadow .15s ease;}' +
    '.igf-btn:hover{transform:translateY(-1px);box-shadow:0 8px 22px rgba(188,24,136,.3);}' +
    '.igf-handle{display:block;margin-top:12px;font-size:.85rem;color:var(--gray,#6b6b6b);}' +
    '.igf-band--top{background:#fff;padding:36px 24px;}' +
    '.igf-float{position:fixed;right:0;top:46%;z-index:9990;display:flex;align-items:center;gap:8px;background:linear-gradient(45deg,#f09433,#dc2743 50%,#bc1888);color:#fff !important;text-decoration:none !important;padding:12px 14px 12px 12px;border-radius:28px 0 0 28px;box-shadow:0 6px 20px rgba(0,0,0,.18);font:600 .9rem/1 "DM Sans",system-ui,sans-serif;transform:translateX(110%);transition:transform .35s ease;}' +
    '.igf-float.show{transform:translateX(0);}' +
    '.igf-float .igf-ftext{white-space:nowrap;}' +
    '.igf-fx{position:fixed;right:6px;z-index:9991;width:20px;height:20px;border-radius:50%;border:0;background:#fff;color:#555;font:700 13px/20px system-ui;box-shadow:0 2px 6px rgba(0,0,0,.2);cursor:pointer;padding:0;opacity:0;pointer-events:none;transition:opacity .35s ease;}' +
    '.igf-fx.show{opacity:1;pointer-events:auto;}' +
    '@media (max-width:640px){.igf-float{padding:11px 12px 11px 11px;top:58%;}.igf-float .igf-ftext{display:none;}}';

  function track(where) {
    try { if (window.gtag) window.gtag('event', 'instagram_follow_click', { placement: where }); } catch (e) {}
  }

  var path = location.pathname.toLowerCase();
  function isShopPage() {
    if (/\/(about|coaching|free-session)(\.html)?$/.test(path)) return false;
    var n = document.querySelectorAll('a[href^="/shop/"]').length;
    return n >= 4 || /(discount-code|deals|black-friday|sale|gift|review|best-|clinique|grove|eberjey|pajama|finds|camp-snap|camera)/.test(path);
  }

  function band(where) {
    var shop = where.indexOf('shop') === 0;
    var s = document.createElement('section');
    s.className = 'igf-band' + (where === 'home-top' ? ' igf-band--top' : '');
    s.setAttribute('aria-label', 'Follow on Instagram');
    s.innerHTML =
      '<div class="igf-inner">' +
        '<p class="igf-kicker">Follow along</p>' +
        (shop
          ? '<h2 class="igf-title">See my favorite finds on <em>Instagram</em></h2>' +
            '<p class="igf-text">The products I actually use, new favorites, and deals as I find them.</p>'
          : '<h2 class="igf-title">Find me on <em>Instagram</em></h2>' +
            '<p class="igf-text">Short, practical ideas on boundaries, big decisions, and making room for what matters.</p>') +
        '<a class="igf-btn" href="' + URL + '" target="_blank" rel="noopener">' + ICON + '<span>Follow on Instagram</span></a>' +
        '<span class="igf-handle">@' + HANDLE + '</span>' +
      '</div>';
    s.querySelector('a').addEventListener('click', function () { track(where); });
    return s;
  }


  function floatButton(shop) {
    try { if (sessionStorage.getItem('igf-closed')) return; } catch (e) {}
    var a = document.createElement('a');
    a.className = 'igf-float';
    a.href = URL; a.target = '_blank'; a.rel = 'noopener';
    a.setAttribute('aria-label', 'Follow @' + HANDLE + ' on Instagram');
    a.innerHTML = ICON + '<span class="igf-ftext">' + (shop ? 'Follow for my finds' : 'Follow on Instagram') + '</span>';
    a.addEventListener('click', function () { track(shop ? 'shop-float' : 'float'); });
    var x = document.createElement('button');
    x.className = 'igf-fx'; x.type = 'button'; x.setAttribute('aria-label', 'Hide Instagram button'); x.textContent = '\u00d7';
    document.body.appendChild(a); document.body.appendChild(x);

    function place() { var r = a.getBoundingClientRect(); x.style.top = (r.top - 12) + 'px'; }
    var footerVisible = false;
    var bands = document.querySelectorAll('.igf-band');
    if ('IntersectionObserver' in window) {
      var seen = new Set();
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
        footerVisible = seen.size > 0; update();
      });
      bands.forEach(function (b) { io.observe(b); });
    }
    function update() {
      var y = window.scrollY || document.documentElement.scrollTop;
      var on = y > 500 && !footerVisible;
      a.classList.toggle('show', on); x.classList.toggle('show', on);
      if (on) place();
    }
    x.addEventListener('click', function () {
      a.remove(); x.remove();
      try { sessionStorage.setItem('igf-closed', '1'); } catch (e) {}
    });
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  function init() {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    var shop = isShopPage();
    var footer = document.querySelector('footer');
    var fb = band(shop ? 'shop-footer' : 'footer');
    if (footer && footer.parentNode) footer.parentNode.insertBefore(fb, footer);
    else document.body.appendChild(fb);

    // On product pages, also show it about halfway down the page's product links.
    if (shop) {
      var links = document.querySelectorAll('a[href^="/shop/"]');
      var anchor = links[Math.max(1, Math.floor(links.length / 2))] || links[links.length - 1];
      var block = anchor;
      while (block && block.parentNode && block.parentNode !== document.body && !/^(SECTION|ARTICLE|MAIN)$/.test(block.parentNode.tagName)) block = block.parentNode;
      if (block && block.parentNode && !block.closest('footer, nav')) {
        var mid = band('shop-mid');
        mid.style.margin = '36px 0';
        block.parentNode.insertBefore(mid, block.nextSibling);
      }
    }
    floatButton(shop);

    var p = location.pathname.replace(/\/index\.html$/, '/');
    if (p === '/' || p === '') {
      var hero = document.querySelector('section.hero') || document.querySelector('main section, body > section');
      if (hero && hero.parentNode) hero.parentNode.insertBefore(band('home-top'), hero.nextSibling);
    }
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.reel-follow a')) track('reel');
  }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
