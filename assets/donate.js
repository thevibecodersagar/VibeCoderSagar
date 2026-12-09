(function () {
  const DONATE_URL = 'https://razorpay.me/@sagar143';
  const REMOTE_KEY = 'vibecodersagar_donations';
  const LOCAL_KEY = 'dl_cnt_' + REMOTE_KEY;
  const syncChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('vcs_dl_sync') : null;
  let donateCount = 0;

  // Inject shared styles for highlighted Donate UI + Floating Donate Button + Responsive rules
  const style = document.createElement('style');
  style.textContent = `
    .vcs-nav-donate{
      display:inline-flex;align-items:center;gap:7px;
      padding:7px 14px;border-radius:99px;font-size:13px;font-weight:700;
      background:linear-gradient(135deg,#FDE047,#F59E0B 55%,#EC4899);
      color:#09080e !important;text-decoration:none;
      box-shadow:0 0 24px -4px rgba(250,204,21,.65);
      animation:vcsPulse 2.8s ease-in-out infinite;
      white-space:nowrap;flex-shrink:0;
    }
    .vcs-nav-donate:hover{transform:translateY(-1px);box-shadow:0 0 32px -2px rgba(250,204,21,.9)}
    .vcs-donate-box{
      position:relative;overflow:hidden;
      background:linear-gradient(145deg,rgba(250,204,21,.12),rgba(236,72,153,.10) 55%,#13111a 100%);
      border:1.5px solid rgba(250,204,21,.55);
      border-radius:24px;padding:28px 30px;margin:28px auto;
      display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;
      box-shadow:0 20px 60px -24px rgba(250,204,21,.35);
    }
    .vcs-donate-copy{flex:1;min-width:250px}
    .vcs-donate-tag{
      display:inline-flex;align-items:center;gap:6px;
      font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;
      padding:4px 11px;border-radius:99px;
      background:linear-gradient(135deg,#FDE047,#F59E0B);color:#09080e;margin-bottom:10px;
    }
    .vcs-donate-box h3{font-size:21px;font-weight:700;color:#fff;margin-bottom:6px;line-height:1.25}
    .vcs-donate-box p{font-size:14.5px;color:#c7c1d4;margin:0;line-height:1.55}
    .vcs-donate-cta{display:flex;flex-direction:column;align-items:flex-end;gap:10px;flex-shrink:0}
    .vcs-donate-btn{
      display:inline-flex;align-items:center;justify-content:center;gap:9px;
      height:48px;padding:0 24px;border-radius:14px;font-weight:700;font-size:14.5px;
      background:linear-gradient(135deg,#FDE047,#F59E0B 55%,#EC4899);
      color:#09080e !important;text-decoration:none;
      box-shadow:0 12px 36px -10px rgba(250,204,21,.75),inset 0 1px 0 #ffffff80;
      transition:transform .2s,box-shadow .2s;white-space:nowrap;
    }
    .vcs-donate-btn:hover{transform:translateY(-2px);box-shadow:0 16px 44px -8px rgba(250,204,21,.95)}
    .vcs-donate-meta{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;color:#c7c1d4}
    .vcs-donate-meta .vcs-dot{width:7px;height:7px;border-radius:50%;background:#3ddc97;box-shadow:0 0 0 4px #3ddc9722;display:inline-block}
    .vcs-donate-meta strong{color:#3ddc97;font-weight:700}

    /* Always-visible Floating Donate Button */
    .vcs-float-donate{
      position:fixed;right:18px;bottom:18px;z-index:95;
      display:inline-flex;align-items:center;gap:10px;
      padding:11px 16px;border-radius:99px;
      background:linear-gradient(135deg,#FDE047,#F59E0B 58%,#EC4899);
      color:#09080e !important;text-decoration:none;font-weight:700;font-size:13.5px;
      box-shadow:0 14px 40px -8px rgba(250,204,21,.75),0 6px 20px rgba(0,0,0,.6);
      border:1px solid rgba(255,255,255,.45);
      transition:transform .2s,box-shadow .2s,bottom .3s;
      animation:vcsPulse 3s ease-in-out infinite;
    }
    .vcs-float-donate:hover{transform:translateY(-3px) scale(1.03);box-shadow:0 18px 48px -6px rgba(250,204,21,.95)}
    .vcs-float-count{
      background:#09080e;color:#FDE047;
      font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:99px;
      display:inline-flex;align-items:center;gap:5px;
    }
    .vcs-float-count i{width:6px;height:6px;border-radius:50%;background:#3ddc97;display:inline-block}
    @keyframes vcsPulse{
      0%,100%{box-shadow:0 12px 34px -8px rgba(250,204,21,.65)}
      50%{box-shadow:0 14px 44px -4px rgba(250,204,21,.95)}
    }
    @media(max-width:640px){
      .vcs-donate-box{padding:20px;gap:16px}
      .vcs-donate-cta{align-items:flex-start;width:100%}
      .vcs-donate-btn{width:100%}
      .vcs-float-donate{right:12px;bottom:14px;padding:9px 13px;font-size:12.5px;gap:7px}
      body.docked .vcs-float-donate{bottom:78px}
    }
  `;
  document.head.appendChild(style);

  function renderCount(val) {
    const num = Number(val);
    if (!isNaN(num) && num >= 0) {
      donateCount = num;
      document.querySelectorAll('.live-donate-count').forEach(el => {
        el.textContent = num.toLocaleString();
      });
    }
  }

  async function fetchDonateCount(useCache = true) {
    if (useCache) {
      const cached = localStorage.getItem(LOCAL_KEY);
      if (cached !== null) renderCount(parseInt(cached, 10));
    }
    try {
      const localRes = await fetch('/api/counts', { cache: 'no-store' });
      if (localRes.ok) {
        const d = await localRes.json();
        if (typeof d.donations === 'number' && d.donations >= donateCount) {
          renderCount(d.donations);
          localStorage.setItem(LOCAL_KEY, d.donations);
        }
      }
    } catch (e) {}
    try {
      const res = await fetch('https://countapi.mileshilliard.com/api/v1/get/' + REMOTE_KEY, { mode: 'cors', cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        const val = Number(data && data.value);
        if (!isNaN(val) && data.value !== undefined && val >= donateCount) {
          renderCount(val);
          localStorage.setItem(LOCAL_KEY, val);
        }
      }
    } catch (e) {}
  }

  function recordDonationClick() {
    const now = Date.now();
    const last = Number(sessionStorage.getItem('last_donate_click') || 0);
    if (now - last < 2000) return;
    sessionStorage.setItem('last_donate_click', now.toString());

    const nextVal = (donateCount || 0) + 1;
    renderCount(nextVal);
    localStorage.setItem(LOCAL_KEY, nextVal);
    if (syncChannel) syncChannel.postMessage({ app: 'donations', value: nextVal });

    fetch('/api/counts/hit?key=donations', { cache: 'no-store', keepalive: true })
      .then(r => r.json())
      .then(d => {
        if (typeof d.donations === 'number' && d.donations >= nextVal) {
          renderCount(d.donations);
          localStorage.setItem(LOCAL_KEY, d.donations);
          if (syncChannel) syncChannel.postMessage({ app: 'donations', value: d.donations });
        }
      })
      .catch(() => {});

    const hitUrl = 'https://countapi.mileshilliard.com/api/v1/hit/' + REMOTE_KEY;
    fetch(hitUrl, { mode: 'cors', cache: 'no-store', keepalive: true })
      .then(r => r.json())
      .then(data => {
        const val = Number(data && data.value);
        if (!isNaN(val) && data.value !== undefined && val >= nextVal) {
          renderCount(val);
          localStorage.setItem(LOCAL_KEY, val);
          if (syncChannel) syncChannel.postMessage({ app: 'donations', value: val });
        }
      })
      .catch(() => { if (navigator.sendBeacon) try { navigator.sendBeacon(hitUrl); } catch (e) {} });
  }

  function initDonateWidget() {
    // Inject always-visible Floating Donate Button
    if (!document.getElementById('vcs-float-donate')) {
      const floatBtn = document.createElement('a');
      floatBtn.id = 'vcs-float-donate';
      floatBtn.className = 'vcs-float-donate';
      floatBtn.href = DONATE_URL;
      floatBtn.target = '_blank';
      floatBtn.rel = 'noopener noreferrer';
      floatBtn.setAttribute('aria-label', 'Support & Donate to VibeCoderSagar');
      floatBtn.innerHTML = '<span>&#10084; Donate</span><span class="vcs-float-count"><i></i><span class="live-donate-count">0</span></span>';
      document.body.appendChild(floatBtn);
    }

    // Bind click listener to all Razorpay donate links across the page
    document.addEventListener('click', (e) => {
      const link = e.target && e.target.closest ? e.target.closest('a[href*="razorpay.me/@sagar143"]') : null;
      if (link) recordDonationClick();
    });

    fetchDonateCount(true);
  }

  if (syncChannel) {
    syncChannel.onmessage = (ev) => {
      if (ev.data && ev.data.app === 'donations') renderCount(ev.data.value);
    };
  }
  window.addEventListener('storage', (ev) => {
    if (ev.key === LOCAL_KEY && ev.newValue !== null) renderCount(parseInt(ev.newValue, 10));
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') fetchDonateCount(false);
  });
  setInterval(() => {
    if (document.visibilityState === 'visible') fetchDonateCount(false);
  }, 25000);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDonateWidget);
  } else {
    initDonateWidget();
  }
})();

