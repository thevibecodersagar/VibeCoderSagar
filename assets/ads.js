(function () {
  const SOCIALBAR_SRC = 'https://bauval.org/14/a86453789d993f8a066d6ab87d8868e7';

  // Protect Download, Visit Site & Donate buttons cleanly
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
  }
  document.addEventListener('click', protectCriticalActions, false);

  function loadAdScript(src) {
    const s = document.createElement('script');
    s.setAttribute('data-cfasync', 'false');
    s.async = true;
    s.src = src;
    document.body.appendChild(s);
  }

  // Load non-blocking Social Bar after initial paint (no Popunder)
  function initDeferredAds() {
    setTimeout(() => {
      loadAdScript(SOCIALBAR_SRC);
    }, 800);
  }

  if (document.readyState === 'complete') {
    initDeferredAds();
  } else {
    window.addEventListener('load', initDeferredAds);
  }
})();
