(function (window, document) {
  var endpoint = 'https://script.google.com/macros/s/AKfycbxmjhpcUDTmLegvDSCJIxUP7LTy65t7cX0TB22RWtDW9SRZ1rQebwiF5drg4yBZsWN9/exec';

  function sendAnalytics(locationData) {
    var rawSearch = window.location.search;
    var tag = '';

    if (rawSearch) {
      var params = new URLSearchParams(rawSearch);
      params.forEach(function (value, key) {
        if (!tag) {
          tag = value || key;
        }
      });
    }

    fetch(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      body: JSON.stringify({
        page: window.location.pathname,
        referrer: tag || document.referrer || 'direct',
        country: locationData.country || 'unknown',
        city: locationData.city || 'unknown',
        lat: locationData.latitude || 'unknown',
        lng: locationData.longitude || 'unknown'
      })
    }).catch(function () {});
  }

  function trackPageView() {
    fetch('https://ipwho.is')
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        if (data && data.success) {
          sendAnalytics(data);
        } else {
          sendAnalytics({});
        }
      })
      .catch(function () {
        sendAnalytics({});
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', trackPageView);
  } else {
    trackPageView();
  }
})(window, document);
