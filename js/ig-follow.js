/* Instagram follow band. Loaded on every page from attribution.js.
   Adds a prominent "Follow on Instagram" band above the footer on every page,
   and a second one near the top of the homepage. */
(function () {
  if (window.__igFollowLoaded) return;
  window.__igFollowLoaded = true;
  if (/expert-witness/.test(location.pathname)) return;

  var HANDLE = 'permission_to_change';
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
    '.igf-band--top{background:#fff;padding:36px 24px;}';

  function track(where) {
    try { if (window.gtag) window.gtag('event', 'instagram_follow_click', { placement: where }); } catch (e) {}
  }

  var path = location.pathname.toLowerCase();
  function isShopPage() {
    if (/\/(about|coaching|free-session)(\.html)?$/.test(path)) return false;
    var n = document.querySelectorAll('a[href^="/shop/"]').length;
    return n >= 4 || /(discount-code|deals|black-friday|sale|gift|review|best-|clinique|grove|eberjey|pajama|finds)/.test(path);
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

  function init() {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    var shop = isShopPage();
    var footer = document.querySelector('footer');
    var fb = band(shop ? 'shop-footer' : 'footer');
    if (footer && footer.parentNode) footer.parentNode.insertBefore(fb, footer);
    else document.body.appendChild(fb);

    // On product pages, also show it partway down, after the second product link's block.
    if (shop) {
      var links = document.querySelectorAll('a[href^="/shop/"]');
      var anchor = links[Math.min(1, links.length - 1)];
      var block = anchor;
      while (block && block.parentNode && block.parentNode !== document.body && !/^(SECTION|ARTICLE|MAIN)$/.test(block.parentNode.tagName)) block = block.parentNode;
      if (block && block.parentNode && !block.closest('footer, nav')) {
        var mid = band('shop-mid');
        mid.style.margin = '36px 0';
        block.parentNode.insertBefore(mid, block.nextSibling);
      }
    }

    var p = location.pathname.replace(/\/index\.html$/, '/');
    if (p === '/' || p === '') {
      var hero = document.querySelector('section.hero') || document.querySelector('main section, body > section');
      if (hero && hero.parentNode) hero.parentNode.insertBefore(band('home-top'), hero.nextSibling);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
