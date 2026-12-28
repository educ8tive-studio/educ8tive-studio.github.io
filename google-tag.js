(function (window, document) {
  var endpoint = 'https://script.google.com/macros/s/AKfycbwgyYX_hhGw3haUtrWcu8JReVKwLDDvT_Pf2yUHzN3QfRtZRmunNowfe9EFKl21xZVt/exec';

  function detectSpecificMetaPlatform() {
    var ref = (document.referrer || '').toLowerCase();
    var ua = (navigator.userAgent || '').toLowerCase();

    if (ref.indexOf('instagram.com') !== -1 || ua.indexOf('instagram') !== -1) {
      return 'instagram';
    }
    if (ref.indexOf('facebook.com') !== -1 || ref.indexOf('fb.com') !== -1 || ua.indexOf('fban') !== -1 || ua.indexOf('fbav') !== -1) {
      return 'facebook';
    }
    return 'facebook/instagram';
  }

  function sendAnalytics(locationData) {
    var rawSearch = window.location.search;
    var tag = '';

    if (rawSearch) {
      var params = new URLSearchParams(rawSearch);
      params.forEach(function (value, key) {
        if (!tag) {
          if (key.toLowerCase() === 'fbclid' || /^IwZXh0bg/i.test(value)) {
            tag = detectSpecificMetaPlatform();
          } else {
            tag = value || key;
          }
        }
      });
    }

    var finalReferrer = tag || document.referrer || 'direct';

    // Convert raw Meta referral URLs when no query parameter is present
    if (/instagram\.com|l\.instagram/i.test(finalReferrer)) {
      finalReferrer = 'instagram';
    } else if (/facebook\.com|fb\.com|lm\.facebook/i.test(finalReferrer)) {
      finalReferrer = 'facebook';
    }

    fetch(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      body: JSON.stringify({
        page: window.location.pathname,
        referrer: finalReferrer,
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
