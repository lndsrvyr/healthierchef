const route = document.querySelector('#notFoundRoute');
const back = document.querySelector('#notFoundBack');

if (route) {
  route.textContent = `Requested path: ${window.location.pathname}${window.location.search}`;
}

try {
  const referrer = document.referrer ? new URL(document.referrer) : null;
  const isSafePreviousPage = referrer && referrer.origin === window.location.origin && referrer.href !== window.location.href;
  if (isSafePreviousPage && back) {
    back.hidden = false;
    back.addEventListener('click', () => window.history.back());
  }
} catch (error) {
  console.warn('[Healthier Chef 404] previous-page navigation unavailable', error);
}
