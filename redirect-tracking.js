(function () {
  function keepTrackingKey(key) {
    return /^(utm_|fbclid|gclid|gbraid|wbraid|igshid|msclkid|dclid|ttclid|li_fat_id|twclid|sccid|epik|mc_|mkt_tok|ref|source|medium|campaign|content|term|keyword|from)$/i.test(key);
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

    // 2. Referrer domain mapped to clean names
    if (document.referrer) {
      try {
        var host = new URL(document.referrer).hostname.replace(/^www\./, '').toLowerCase();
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
          if (host.indexOf(known[i][0]) !== -1) return known[i][1];
        }

        if (host && host !== window.location.hostname.replace(/^www\./, '').toLowerCase()) {
          return host;
        }
      } catch (e) {}
    }

    // 3. In-app browsers (often strip document.referrer)
    var ua = navigator.userAgent || '';
    if (/Instagram/i.test(ua)) return 'instagram';
    if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return 'tiktok';
    if (/FBAN|FBAV/i.test(ua)) return 'facebook';
    if (/LinkedInApp/i.test(ua)) return 'linkedin';
    if (/Snapchat/i.test(ua)) return 'snapchat';
    if (/Pinterest/i.test(ua)) return 'pinterest';

    return 'direct';
  }

  function redirect(destination) {
    var target = new URL(destination, window.location.href);
    var current = new URLSearchParams(window.location.search);
    var aliases = {
      from: 'utm_source',
      source: 'utm_source',
      medium: 'utm_medium',
      campaign: 'utm_campaign',
      term: 'utm_term',
      content: 'utm_content'
    };

    for (var pair of current.entries()) {
      var mappedKey = aliases[pair[0].toLowerCase()];

      if (mappedKey && !target.searchParams.has(mappedKey)) {
        target.searchParams.append(mappedKey, pair[1]);
      }

      if (keepTrackingKey(pair[0]) && !target.searchParams.has(pair[0])) {
        target.searchParams.append(pair[0], pair[1]);
      }
    }

    if (!target.searchParams.has('utm_source')) {
      target.searchParams.set('utm_source', inferSource(current));
    }

    window.location.replace(target.toString());
  }

  window.redirect = redirect;
})();
