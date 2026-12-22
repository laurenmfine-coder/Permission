/* Sends a GA4 affiliate_click event for every ShopMy or Amazon link.
   ShopMy links go through branded /shop/<name> redirects defined in vercel.json.
   click_page     the page the link was clicked on
   click_product  the product (the /shop/ name)
   click_channel  how the visitor arrived this visit (google, pinterest, friday-finds, direct...)
   Links in emails and social posts use /shop/<name>?from=<label>, which passes
   through go.html and sends the same event. */
(function () {
  var KEY = 'lf_visit_channel';
  function channel() {
    try {
      var q = new URLSearchParams(location.search);
      var c = q.get('utm_source') ? [q.get('utm_source'), q.get('utm_campaign')].filter(Boolean).join(' / ') : '';
      if (!c && document.referrer) {
        var h = new URL(document.referrer).hostname.replace(/^www\./, '');
        if (h && h !== location.hostname.replace(/^www\./, '')) c = h;
      }
      if (c) sessionStorage.setItem(KEY, c.slice(0, 90));
      return sessionStorage.getItem(KEY) || 'direct or unknown';
    } catch (e) { return 'direct or unknown'; }
  }
  var visit = channel();
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="/shop/"], a[href*="laurenfine.com/shop/"], a[href*="shopmy.us"], a[href*="amazon.com"], a[href*="amzn.to"], a[href*="grove.co"], a[href*="rstyle.me"]');
    if (!a || typeof window.gtag !== 'function') return;
    var card = a.closest('[id]');
    var brand = (a.querySelector('.shop-brand') || {}).textContent || (a.textContent || '').trim().slice(0, 60);
    var m = a.href.match(/\/shop\/([a-z0-9-]+)/i);
    try {
      gtag('event', 'affiliate_click', {
        source: location.pathname,
        click_page: location.pathname.replace(/\.html$/, ''),
        click_product: m ? m[1] : a.hostname,
        click_channel: visit,
        brand: brand,
        link_url: a.href,
        placement: a.getAttribute('data-placement') || (card ? card.id : '')
      });
    } catch (err) {}
  }, true);
})();
