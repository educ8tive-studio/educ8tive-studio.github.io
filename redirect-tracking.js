(function () {
  function keepTrackingKey(key) {
    return /^(utm_|fbclid|gclid|gbraid|wbraid|igshid|msclkid|dclid|ttclid|li_fat_id|twclid|sccid|epik|mc_|mkt_tok|ref|source|medium|campaign|content|term|keyword|from|via)$/i.test(key);
  }

  function cleanSource(raw) {
    if (!raw) return '';
    var val = String(raw).trim().toLowerCase();

    var host = val;
    try {
      var withProto = /^https?:\/\//.test(val) ? val : 'https://' + val;
      if (val.indexOf('.') !== -1 || val.indexOf('://') !== -1) {
        host = new URL(withProto).hostname;
      }
    } catch (e) {}

    host = host.replace(/^(www|m|l|lm|mobile)\./, '');

    var known = [
      ['google.', 'google'],
      ['instagram.com', 'instagram'],
      ['tiktok.com', 'tiktok'],
      ['facebook.com', 'facebook'],
      ['fb.com', 'facebook'],
      ['youtube.com', 'youtube'],
      ['youtu.be', 'youtube'],
      ['linkedin.com', 'linkedin'],
      ['lnkd.in', 'linkedin'],
      ['t.co', 'x'],
      ['twitter.com', 'x'],
      ['x.com', 'x'],
      ['reddit.com', 'reddit'],
      ['pinterest.', 'pinterest'],
      ['snapchat.com', 'snapchat'],
      ['bing.com', 'bing'],
      ['duckduckgo.com', 'duckduckgo']
    ];

    for (var i = 0; i < known.length; i++) {
      if (host === known[i][0] || host.indexOf(known[i][0]) !== -1) {
        return known[i][1];
      }
    }

    if (host.indexOf('.') !== -1) {
      var parts = host.split('.');
      if (parts.length >= 3 && parts[parts.length - 1].length === 2 && parts[parts.length - 2].length <= 3) {
        return parts[parts.length - 3];
      }
      return parts.length >= 2 ? parts[parts.length - 2] : parts[0];
    }

    return val;
  }

  function inferSource(params) {
    // 1. Click IDs
    if (params.has('fbclid')) return 'facebook';
    if (params.has('gclid') || params.has('gbraid') || params.has('wbraid')) return 'google';
    if (params.has('msclkid')) return 'bing';
    if (params.has('igshid')) return 'instagram';
    if (params.has('ttclid')) return 'tiktok';
    if (params.has('li_fat_id')) return 'linkedin';
    if (params.has('twclid')) return 'x';
    if (params.has('sccid')) return 'snapchat';
    if (params.has('epik')) return 'pinterest';

    // 2. Explicit source parameters
    var sourceKeys = ['utm_source', 'from', 'source', 'ref'];
    for (var i = 0; i < sourceKeys.length; i++) {
      var source = params.get(sourceKeys[i]);
      if (source) return cleanSource(source);
    }

    // 3. Referrer domain cleaned to bare name
    if (document.referrer) {
      try {
        var refHost = new URL(document.referrer).hostname.replace(/^www\./, '').toLowerCase();
        var selfHost = window.location.hostname.replace(/^www\./, '').toLowerCase();
        if (refHost && refHost !== selfHost) {
          return cleanSource(document.referrer);
        }
      } catch (e) {}
    }

    // 4. In-app browsers
    var ua = navigator.userAgent || '';
    if (/Instagram/i.test(ua)) return 'instagram';
    if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return 'tiktok';
    if (/FBAN|FBAV/i.test(ua)) return 'facebook';
    if (/LinkedInApp/i.test(ua)) return 'linkedin';
    if (/Snapchat/i.test(ua)) return 'snapchat';
    if (/Pinterest/i.test(ua)) return 'pinterest';

    return 'direct';
  }

  function addNavigationTracking(target) {
    var current = new URLSearchParams(window.location.search);
    var sourceKeys = { utm_source: true, ref: true, source: true, from: true };
    var aliases = {
      from: 'utm_source',
      source: 'utm_source',
      ref: 'utm_source',
      medium: 'utm_medium',
      campaign: 'utm_campaign',
      term: 'utm_term',
      content: 'utm_content'
    };

    for (var pair of current.entries()) {
      var key = pair[0];
      var val = pair[1];
      var lowerKey = key.toLowerCase();
      var cleanVal = sourceKeys[lowerKey] ? cleanSource(val) : val;
      var mappedKey = aliases[lowerKey];

      if (mappedKey && !target.searchParams.has(mappedKey)) {
        target.searchParams.set(mappedKey, cleanVal);
      }

      if (keepTrackingKey(key) && !target.searchParams.has(key)) {
        target.searchParams.set(key, cleanVal);
      }
    }

    var detected = inferSource(current);

    if (!target.searchParams.has('utm_source')) {
      target.searchParams.set('utm_source', detected);
    }

    if (!target.searchParams.has('from')) {
      target.searchParams.set('from', detected);
    }

    if (target.origin === window.location.origin && target.pathname !== window.location.pathname) {
      var via = current.get('via') || '';
      var page = window.location.pathname.replace(/^\/+/, '');
      target.searchParams.set('via', via ? via + ' > ' + page : page);
    }
    return target;
  }

  function redirect(destination) {
    var target = addNavigationTracking(new URL(destination, window.location.href));
    window.location.replace(target.toString());
  }

  window.redirect = redirect;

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

      if (destination.origin === window.location.origin && destination.pathname !== window.location.pathname) {
        link.href = addNavigationTracking(destination).toString();
      }
    });
  }
})();
