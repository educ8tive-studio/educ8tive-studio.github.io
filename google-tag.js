(function (window, document) {
  var endpoint = 'https://script.google.com/macros/s/AKfycbxmjhpcUDTmLegvDSCJIxUP7LTy65t7cX0TB22RWtDW9SRZ1rQebwiF5drg4yBZsWN9/exec';

  function getCountryFromTimezone() {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (!tz) return 'unknown';

      // Direct mappings for common timezones where city doesn't start with country name
      var tzMap = {
        'America/New_York': 'United States', 'America/Chicago': 'United States',
        'America/Denver': 'United States', 'America/Los_Angeles': 'United States',
        'America/Phoenix': 'United States', 'America/Anchorage': 'United States',
        'Pacific/Honolulu': 'United States', 'America/Detroit': 'United States',
        'America/Toronto': 'Canada', 'America/Vancouver': 'Canada',
        'America/Montreal': 'Canada', 'America/Edmonton': 'Canada',
        'Europe/London': 'United Kingdom', 'Europe/Dublin': 'Ireland',
        'Europe/Paris': 'France', 'Europe/Berlin': 'Germany',
        'Europe/Madrid': 'Spain', 'Europe/Rome': 'Italy',
        'Europe/Amsterdam': 'Netherlands', 'Europe/Brussels': 'Belgium',
        'Europe/Zurich': 'Switzerland', 'Europe/Stockholm': 'Sweden',
        'Europe/Oslo': 'Norway', 'Europe/Copenhagen': 'Denmark',
        'Europe/Warsaw': 'Poland', 'Europe/Vienna': 'Austria',
        'Europe/Athens': 'Greece', 'Europe/Lisbon': 'Portugal',
        'Asia/Tokyo': 'Japan', 'Asia/Seoul': 'South Korea',
        'Asia/Shanghai': 'China', 'Asia/Hong_Kong': 'Hong Kong',
        'Asia/Singapore': 'Singapore', 'Asia/Kolkata': 'India',
        'Asia/Dubai': 'United Arab Emirates', 'Asia/Manila': 'Philippines',
        'Asia/Jakarta': 'Indonesia', 'Asia/Bangkok': 'Thailand',
        'Pacific/Auckland': 'New Zealand', 'America/Sao_Paulo': 'Brazil',
        'America/Mexico_City': 'Mexico', 'America/Argentina/Buenos_Aires': 'Argentina',
        'Africa/Johannesburg': 'South Africa', 'Africa/Cairo': 'Egypt'
      };

      if (tzMap[tz]) return tzMap[tz];

      // Automatically handles "Australia/Melbourne", "Australia/Sydney", etc. -> "Australia"
      if (tz.indexOf('Australia/') === 0) return 'Australia';

      // Fallback: extracts the region/city cleanly (e.g., "Europe/Prague" -> "Prague")
      var parts = tz.split('/');
      return parts[parts.length - 1].replace(/_/g, ' ');
    } catch (e) {
      return 'unknown';
    }
  }

  function trackPageView() {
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
        country: getCountryFromTimezone()
      })
    }).catch(function () {});
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', trackPageView);
  } else {
    trackPageView();
  }
})(window, document);


