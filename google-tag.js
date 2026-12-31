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

  function getSource(params) {
    var metaClick = params.has('fbclid');
    params.forEach(function (value) {
      if (/^IwZXh0bg/i.test(value)) {
        metaClick = true;
      }
    });
    if (metaClick) return detectSpecificMetaPlatform();
    if (params.has('gclid') || params.has('gbraid') || params.has('wbraid')) return 'google';
    if (params.has('msclkid')) return 'bing';
    if (params.has('igshid')) return 'instagram';
    if (params.has('ttclid')) return 'tiktok';
    if (params.has('li_fat_id')) return 'linkedin';
    if (params.has('twclid')) return 'x';
    if (params.has('sccid')) return 'snapchat';
    if (params.has('epik')) return 'pinterest';

    var source = params.get('utm_source') || params.get('from') || params.get('source') || params.get('ref');
    if (source) return source;

    if (document.referrer) {
      try {
        var referrerHost = new URL(document.referrer).hostname.toLowerCase();
        if (referrerHost !== window.location.hostname.toLowerCase() && /(^|\.)google\./.test(referrerHost)) {
          return 'google';
        }
        if (referrerHost !== window.location.hostname.toLowerCase()) {
          return document.referrer;
        }
      } catch (e) {}
    }

    return 'direct';
  }

  function sendAnalytics(locationData) {
    var params = new URLSearchParams(window.location.search);
    var finalReferrer = getSource(params);
    var via = params.get('via') || '';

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
        via: via,
        country: locationData.country || 'unknown',
        city: locationData.city || 'unknown',
        lat: locationData.latitude || 'unknown',
        lng: locationData.longitude || 'unknown'
      })
    }).catch(function () {});
  }

  if (!window.__viaTrackingInstalled) {
    window.__viaTrackingInstalled = true;
    document.addEventListener('click', function (event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      var link = event.target.closest && event.target.closest('a[href]');
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) {
        return;
      }

      var destination;
      try {
        destination = new URL(link.href, window.location.href);
      } catch (e) {
        return;
      }

      if (destination.origin !== window.location.origin || destination.pathname === window.location.pathname) {
        return;
      }

      var current = new URLSearchParams(window.location.search);
      var source = getSource(current);
      if (!destination.searchParams.has('utm_source')) {
        destination.searchParams.set('utm_source', source);
      }

      var via = current.get('via') || '';
      var page = window.location.pathname.replace(/^\/+/, '');
      destination.searchParams.set('via', via ? via + ' > ' + page : page);
      link.href = destination.toString();
    });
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
