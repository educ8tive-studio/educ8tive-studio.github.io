(function () {
  var params = new URLSearchParams(window.location.search);
  var trackingValue = params.has('utm') ? params.get('utm') : params.get('from');
  if (trackingValue === null) return;

  document.querySelectorAll('a[href]').forEach(function (link) {
    try {
      var destination = new URL(link.href, window.location.href);
      destination.searchParams.delete('from');
      destination.searchParams.set('utm', trackingValue);
      link.href = destination.toString();
    } catch (error) {
      // Ignore non-URL href values; they cannot carry query parameters.
    }
  });
})();
