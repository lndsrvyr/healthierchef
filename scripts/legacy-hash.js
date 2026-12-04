// Legacy fragment links (published before the inquiry page existed):
//   index.html#booking  -> inquire.html (the working inquiry form)
// location.replace keeps Back pointing at the page the visitor came from,
// not at a #booking entry that would bounce them forward again.
(function () {
  function route() {
    var hash = (location.hash || '').toLowerCase();
    if (hash === '#booking' || hash.indexOf('#booking?') === 0 || hash === '#book' || hash === '#inquire') {
      var service = (hash.split('service=')[1] || '').replace(/[^a-z-]/g, '');
      location.replace('inquire.html?from=legacy-hash' + (service ? '&service=' + service : ''));
    }
  }
  route();
  window.addEventListener('hashchange', route);
})();
