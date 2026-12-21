(function (window, document) {
  var endpoint = 'https://script.google.com/macros/s/AKfycbwyc8F54LOwfBptiM_qqVQThGr25n8hpznCFd6S1TBZrC02WWGWJTMwUm07C9bRNB4s/exec';

  function trackPageView() {
    var params = new URLSearchParams(window.location.search);
    // Grabs whatever value is in ?utm=, ?from=, or ?ref=
    var tag = params.get('utm') || params.get('from') || params.get('ref');

    fetch(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      body: JSON.stringify({
        page: window.location.pathname,
        referrer: tag || document.referrer || 'direct'
      })
    }).catch(function () {});
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', trackPageView);
  } else {
    trackPageView();
  }
})(window, document);
