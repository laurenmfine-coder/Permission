/* Live chat (tawk.to) for laurenfine.com.
   Loaded on every page by js/attribution.js, so no page needs its own tag.

   Placement: bottom LEFT. The "More reads" card (js/more-reads.js) already
   slides in at bottom right, so a right-side bubble would sit on top of it.

   It also steps out of the way of the site's own overlays: the bubble hides
   while the exit popup (#pf-exit-overlay.open) or the mobile "More reads"
   card is showing, and comes back when they close.

   The welcome message, its delay and the away-hours form are set in the
   tawk.to dashboard (Administration > Triggers / Chat Widget), not here. */
(function () {
  var PROPERTY_ID = '6b04ebec52d49d3cf685711b';
  var WIDGET_ID = '1k85jj4nc';
  if (PROPERTY_ID.indexOf('PASTE_') === 0) return;

  var path = location.pathname;
  if (/template/.test(path)) return;

  // Pages with a bar pinned to the bottom of the phone screen need the
  // bubble lifted above it.
  var hasMobileBar = path === '/' || /^\/(index|deals|coaching)(\.html)?$/.test(path);

  // The welcome-message preview is drawn in a fixed iframe about 360x384px,
  // much larger than the visible bubble. Its transparent area swallowed clicks
  // on whatever sat behind it (sign-up buttons, booking links), so let clicks
  // pass through it. Visitors open the chat from the "Chat with Lauren" button.
  try {
    var st = document.createElement('style');
    st.textContent = '#message-preview, #message-preview iframe { pointer-events: none !important; }';
    document.head.appendChild(st);
  } catch (e) {}

  window.Tawk_API = window.Tawk_API || {};
  window.Tawk_LoadStart = new Date();
  Tawk_API.customStyle = {
    visibility: {
      desktop: { position: 'bl', xOffset: 20, yOffset: 20 },
      mobile: { position: 'bl', xOffset: 12, yOffset: hasMobileBar ? 76 : 12 }
    }
  };

  function overlayOpen() {
    var exit = document.getElementById('pf-exit-overlay');
    if (exit && exit.classList.contains('open')) return true;
    var card = document.querySelector('.lf-mr.on');
    return !!(card && window.innerWidth <= 640);
  }

  var hidden = false;
  function sync() {
    if (typeof Tawk_API.hideWidget !== 'function') return;
    var shouldHide = overlayOpen();
    if (shouldHide === hidden) return;
    hidden = shouldHide;
    try { shouldHide ? Tawk_API.hideWidget() : Tawk_API.showWidget(); } catch (e) {}
  }

  Tawk_API.onLoad = function () {
    sync();
    try {
      new MutationObserver(sync).observe(document.body, {
        attributes: true, attributeFilter: ['class'], subtree: true, childList: true
      });
    } catch (e) {}
  };

  // Count chats in Google Analytics next to the other lead events.
  Tawk_API.onChatStarted = function () {
    try { if (typeof gtag === 'function') gtag('event', 'chat_started', { page: path }); } catch (e) {}
  };
  Tawk_API.onOfflineSubmit = function () {
    try { if (typeof gtag === 'function') gtag('event', 'chat_offline_message', { page: path }); } catch (e) {}
  };

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://embed.tawk.to/' + PROPERTY_ID + '/' + WIDGET_ID;
  s.charset = 'UTF-8';
  s.setAttribute('crossorigin', '*');
  document.head.appendChild(s);
})();
