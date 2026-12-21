(function (window, document) {
  var endpoint = 'https://script.google.com/macros/s/AKfycbwyc8F54LOwfBptiM_qqVQThGr25n8hpznCFd6S1TBZrC02WWGWJTMwUm07C9bRNB4s/exec';

  function trackPageView() {
    var params = new URLSearchParams(window.location.search);
    // Grabs the value of the FIRST query parameter, regardless of its name (?utm=instagram, ?from=tiktok, ?x=newsletter, etc.)
    var firstParamValue = params.values().next().value;

    // Clean page path with ?whatever completely removed
    var cleanPage = window.location.pathname;

    fetch(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      body: JSON.stringify({
        page: cleanPage,
        referrer: firstParamValue || document.referrer || 'direct'
      })
    }).catch(function () {});

    // Optional: Also removes ?whatever from the visitor's browser address bar so the URL looks clean
    if (window.location.search && window.history.replaceState) {
      window.history.replaceState({}, document.title, cleanPage + window.location.hash);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', trackPageView);
  } else {
    trackPageView();
  }
})(window, document);
