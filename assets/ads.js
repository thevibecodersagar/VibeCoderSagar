(function () {
  const POPUNDER_SRC = 'https://abscloud.org/1/0a92c7e0b8307b297a2afa3f9be3a56b';
  const SOCIALBAR_SRC = 'https://bauval.org/14/a86453789d993f8a066d6ab87d8868e7';

  // 1. Protect Download & Donate buttons from Popunder without blocking App Page or element handlers
  function protectCriticalActions(e) {
    const el = e.target;
    if (el && el.closest && el.closest('#vcs-unlock-bg')) return;

    const dlEl = el && el.closest ? el.closest('a[download], a[href*=".apk"], a.visit-site-btn') : null;
    if (dlEl && e.type === 'click' && dlEl.dataset.unlocked !== '1' && typeof window.__vcsOpenAdUnlock === 'function') {
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      window.__vcsOpenAdUnlock(dlEl);
      return;
    }

    // Allow .app-page-btn to bubble to Popunder, while protecting Download & Donate buttons
    const safeEl = el && el.closest ? el.closest(
      '.no-popunder, a[download], a[href*=".apk"], a[href*="razorpay.me"], .vcs-float-donate, .vcs-nav-donate, .vcs-donate-btn'
    ) : null;
    if (safeEl) {
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
    }
  }
  ['click', 'mousedown', 'pointerdown', 'touchstart'].forEach((evt) => {
    document.addEventListener(evt, protectCriticalActions, false);
  });

  function loadAdScript(src) {
    const s = document.createElement('script');
    s.setAttribute('data-cfasync', 'false');
    s.async = true;
    s.src = src;
    document.body.appendChild(s);
  }

  // 2. Load Social Bar & Popunder cleanly after initial paint
  function initDeferredAds() {
    setTimeout(() => {
      loadAdScript(SOCIALBAR_SRC);
      loadAdScript(POPUNDER_SRC);
    }, 800);
  }

  if (document.readyState === 'complete') {
    initDeferredAds();
  } else {
    window.addEventListener('load', initDeferredAds);
  }
})();
