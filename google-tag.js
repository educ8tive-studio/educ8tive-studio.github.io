(function (window, document) {
  var endpoint = 'https://script.google.com/macros/s/AKfycbxmjhpcUDTmLegvDSCJIxUP7LTy65t7cX0TB22RWtDW9SRZ1rQebwiF5drg4yBZsWN9/exec';

  function getLocationFromTimezone() {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (!tz) return { country: 'unknown', city: 'unknown' };

      // Extract clean city name from the end of the timezone (e.g., "Asia/Riyadh" -> "Riyadh")
      var parts = tz.split('/');
      var city = parts[parts.length - 1].replace(/_/g, ' ');

      var tzMap = {
        'Asia/Riyadh': 'Saudi Arabia', 'Asia/Dubai': 'United Arab Emirates',
        'Asia/Qatar': 'Qatar', 'Asia/Kuwait': 'Kuwait', 'Asia/Bahrain': 'Bahrain',
        'Asia/Muscat': 'Oman', 'Asia/Amman': 'Jordan', 'Asia/Beirut': 'Lebanon',
        'Asia/Jerusalem': 'Israel', 'Asia/Baghdad': 'Iraq', 'Asia/Tehran': 'Iran',
        'Africa/Johannesburg': 'South Africa', 'Africa/Cairo': 'Egypt',
        'Africa/Lagos': 'Nigeria', 'Africa/Nairobi': 'Kenya', 'Africa/Casablanca': 'Morocco',
        'America/New_York': 'United States', 'America/Chicago': 'United States',
        'America/Denver': 'United States', 'America/Los_Angeles': 'United States',
        'America/Phoenix': 'United States', 'America/Anchorage': 'United States',
        'Pacific/Honolulu': 'United States', 'America/Detroit': 'United States',
        'America/Indiana/Indianapolis': 'United States',
        'America/Toronto': 'Canada', 'America/Vancouver': 'Canada',
        'America/Montreal': 'Canada', 'America/Edmonton': 'Canada',
        'America/Winnipeg': 'Canada', 'America/Halifax': 'Canada',
        'America/Mexico_City': 'Mexico', 'America/Sao_Paulo': 'Brazil',
        'America/Argentina/Buenos_Aires': 'Argentina', 'America/Santiago': 'Chile',
        'America/Bogota': 'Colombia', 'America/Lima': 'Peru',
        'Europe/London': 'United Kingdom', 'Europe/Dublin': 'Ireland',
        'Europe/Paris': 'France', 'Europe/Berlin': 'Germany',
        'Europe/Madrid': 'Spain', 'Europe/Rome': 'Italy',
        'Europe/Amsterdam': 'Netherlands', 'Europe/Brussels': 'Belgium',
        'Europe/Zurich': 'Switzerland', 'Europe/Stockholm': 'Sweden',
        'Europe/Oslo': 'Norway', 'Europe/Copenhagen': 'Denmark',
        'Europe/Helsinki': 'Finland', 'Europe/Warsaw': 'Poland',
        'Europe/Vienna': 'Austria', 'Europe/Athens': 'Greece',
        'Europe/Lisbon': 'Portugal', 'Europe/Prague': 'Czechia',
        'Europe/Budapest': 'Hungary', 'Europe/Bucharest': 'Romania',
        'Europe/Istanbul': 'Turkey', 'Europe/Moscow': 'Russia',
        'Europe/Kyiv': 'Ukraine',
        'Asia/Tokyo': 'Japan', 'Asia/Seoul': 'South Korea',
        'Asia/Shanghai': 'China', 'Asia/Hong_Kong': 'Hong Kong',
        'Asia/Taipei': 'Taiwan', 'Asia/Singapore': 'Singapore',
        'Asia/Kolkata': 'India', 'Asia/Calcutta': 'India',
        'Asia/Karachi': 'Pakistan', 'Asia/Dhaka': 'Bangladesh',
        'Asia/Manila': 'Philippines', 'Asia/Jakarta': 'Indonesia',
        'Asia/Bangkok': 'Thailand', 'Asia/Ho_Chi_Minh': 'Vietnam',
        'Asia/Kuala_Lumpur': 'Malaysia', 'Pacific/Auckland': 'New Zealand'
      };

      var country = tzMap[tz] || (tz.indexOf('Australia/') === 0 ? 'Australia' : city);
      return { country: country, city: city };
    } catch (e) {
      return { country: 'unknown', city: 'unknown' };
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

    var loc = getLocationFromTimezone();

    fetch(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      body: JSON.stringify({
        page: window.location.pathname,
        referrer: tag || document.referrer || 'direct',
        country: loc.country,
        city: loc.city
      })
    }).catch(function () {});
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', trackPageView);
  } else {
    trackPageView();
  }
})(window, document);


