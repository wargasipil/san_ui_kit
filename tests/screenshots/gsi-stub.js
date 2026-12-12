// A stand-in for Google Identity Services (https://accounts.google.com/gsi/client)
// for the screenshot script: the browser is routed to this file instead of
// Google, so no call goes to Google. It draws a button that looks like
// Google's (pill, G mark, "Continue with Google" in the page's language,
// outline in light mode, filled black in dark mode) and answers a click with
// a fake ID token.
(function () {
  var callback = null;
  var mark =
    '<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">' +
    '<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>' +
    '<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>' +
    '<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>' +
    '<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  window.google = {
    accounts: {
      id: {
        initialize: function (o) {
          callback = o.callback;
        },
        renderButton: function (el, o) {
          var dark = o.theme === 'filled_black';
          var b = document.createElement('button');
          b.type = 'button';
          b.innerHTML = mark + '<span>' + (o.locale === 'id' ? 'Lanjutkan dengan Google' : 'Continue with Google') + '</span>';
          b.setAttribute('data-theme', o.theme);
          b.style.cssText =
            'display:flex;align-items:center;justify-content:center;gap:10px;height:44px;border-radius:22px;cursor:pointer;' +
            'font:500 14px system-ui,sans-serif;width:' + o.width + 'px;' +
            (dark ? 'background:#131314;color:#e3e3e3;border:1px solid #8e918f;' : 'background:#fff;color:#1f1f1f;border:1px solid #747775;');
          b.onclick = function () {
            if (callback) callback({ credential: 'stub-id-token.' + Date.now() });
          };
          el.appendChild(b);
        },
        prompt: function () {},
        cancel: function () {},
      },
    },
  };
})();
