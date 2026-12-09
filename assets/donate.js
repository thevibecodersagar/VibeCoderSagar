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
    /* Download Started Toast & Button Animation */
    .vcs-dl-toast{
      position:fixed;top:22px;left:50%;z-index:200;
      transform:translate(-50%,-120%) scale(.92);
      display:flex;align-items:center;gap:12px;
      padding:12px 18px 14px;border-radius:18px;
      background:#13111af2;border:1.5px solid var(--v1, #3ddc97);
      backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
      box-shadow:0 24px 60px -12px rgba(0,0,0,.8),0 0 32px -6px rgba(61,220,151,.45);
      color:#f4f2fa;min-width:270px;max-width:92vw;
      opacity:0;pointer-events:none;overflow:hidden;
      transition:transform .45s cubic-bezier(.16,1.25,.3,1),opacity .35s ease;
    }
    .vcs-dl-toast.on{transform:translate(-50%,0) scale(1);opacity:1}
    .vcs-dl-ic{
      width:38px;height:38px;border-radius:12px;flex:none;
      background:linear-gradient(135deg,#3ddc97,#10b981);
      display:grid;place-items:center;color:#07060b;
      box-shadow:0 8px 20px -6px rgba(61,220,151,.65);
    }
    .vcs-dl-ic svg{animation:vcsDlBounce .75s ease-in-out infinite}
    @keyframes vcsDlBounce{50%{transform:translateY(3px)}}
    .vcs-dl-txt b{display:block;font-size:14px;font-weight:700;color:#fff;line-height:1.2}
    .vcs-dl-txt small{display:block;font-size:12px;color:#a8a2b3;margin-top:2px}
    .vcs-dl-bar{position:absolute;left:0;right:0;bottom:0;height:3px;background:#ffffff14}
    .vcs-dl-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3ddc97,#FDE047);transition:width 2.8s linear}
    .vcs-dl-toast.on .vcs-dl-bar i{width:100%}
    .vcs-btn-downloading{animation:vcsBtnPop .5s ease}
    @keyframes vcsBtnPop{
      0%{transform:scale(1)}
      40%{transform:scale(.94)}
      100%{transform:scale(1)}
    }
    /* 10s Ad Unlock Modal */
    .vcs-unlock-bg{
      position:fixed;inset:0;z-index:210;
      background:rgba(7,6,11,.84);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
      display:grid;place-items:center;padding:20px;
      opacity:0;pointer-events:none;transition:opacity .3s ease;
    }
    .vcs-unlock-bg.on{opacity:1;pointer-events:auto}
    .vcs-unlock-card{
      width:100%;max-width:440px;border-radius:26px;padding:28px;
      background:linear-gradient(165deg,#191624 0%,#100e17 100%);
      border:1.5px solid var(--v1, #FACC15);
      box-shadow:0 30px 90px -15px rgba(0,0,0,.85),0 0 40px -10px var(--glow1, rgba(250,204,21,.45));
      color:#f4f2fa;position:relative;text-align:center;
      transform:scale(.9) translateY(18px);transition:transform .35s cubic-bezier(.16,1.2,.3,1);
    }
    .vcs-unlock-bg.on .vcs-unlock-card{transform:scale(1) translateY(0)}
    .vcs-unlock-close{
      position:absolute;top:14px;right:14px;width:32px;height:32px;border-radius:99px;
      border:1px solid #ffffff22;background:#ffffff0c;color:#a8a2b3;font-size:18px;
      cursor:pointer;display:grid;place-items:center;
    }
    .vcs-unlock-close:hover{color:#fff;background:#ffffff1a}
    .vcs-unlock-badge{
      display:inline-block;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;
      padding:4px 12px;border-radius:99px;background:var(--grad, linear-gradient(135deg,#FDE047,#F59E0B));
      color:var(--btn-tx, #09080e);margin-bottom:12px;
    }
    .vcs-unlock-card h3{font-size:22px;font-weight:700;color:#fff;margin-bottom:8px;line-height:1.25}
    .vcs-unlock-card p{font-size:14px;color:#a8a2b3;margin-bottom:18px;line-height:1.5}
    .vcs-timer-box{
      display:flex;align-items:center;justify-content:center;gap:10px;
      padding:12px 16px;border-radius:14px;background:#ffffff08;border:1px solid #ffffff14;
      margin-bottom:16px;font-size:14px;color:#c7c1d4;
    }
    .vcs-timer-box strong{font-size:20px;color:var(--v1, #FACC15)}
    .vcs-unlock-actions{display:grid;gap:10px}
    .vcs-unlock-ad-btn{
      display:inline-flex;align-items:center;justify-content:center;gap:8px;
      height:48px;padding:0 20px;border-radius:14px;font-weight:700;font-size:14.5px;
      background:var(--grad, linear-gradient(135deg,#FDE047,#F59E0B));
      color:var(--btn-tx, #09080e);text-decoration:none;cursor:pointer;border:none;
      box-shadow:0 12px 34px -10px rgba(250,204,21,.6);
    }
    .vcs-unlock-dl-btn{
      display:inline-flex;align-items:center;justify-content:center;gap:8px;
      height:48px;padding:0 20px;border-radius:14px;font-weight:700;font-size:14.5px;
      background:#ffffff10;color:#767082;border:1px solid #ffffff18;
      cursor:not-allowed;transition:all .3s ease;
    }
    .vcs-unlock-dl-btn.ready{
      background:linear-gradient(135deg,#3ddc97,#10b981);color:#07060b;
      border-color:transparent;cursor:pointer;
      box-shadow:0 12px 36px -8px rgba(61,220,151,.7);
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
    } catch (e) { }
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
    } catch (e) { }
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
      .catch(() => { });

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
      .catch(() => { if (navigator.sendBeacon) try { navigator.sendBeacon(hitUrl); } catch (e) { } });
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

    // Bind click listener on window (capture) so it runs before any inline/ad handlers
    window.addEventListener('click', (e) => {
      const link = e.target && e.target.closest ? e.target.closest('a[href*="razorpay.me/@sagar143"]') : null;
      if (link) {
        recordDonationClick();
        return;
      }
      const actionBtn = e.target && e.target.closest ? e.target.closest('a[download], a[href*=".apk"], a.visit-site-btn') : null;
      if (actionBtn) {
        if (actionBtn.dataset.unlocked === '1') {
          setTimeout(() => { delete actionBtn.dataset.unlocked; }, 200);
          triggerDownloadFeedback(actionBtn);
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
        openAdUnlockModal(actionBtn);
      }
    }, true);

    window.__vcsOpenAdUnlock = openAdUnlockModal;
    window.__vcsTriggerDownloadFeedback = triggerDownloadFeedback;
    fetchDonateCount(true);
  }

  const SMARTLINK_URL = 'https://araplhn.org/4/340ed5b2b5d244aa8dab440499b17988';
  let pendingDownloadBtn = null;
  let unlockInterval = null;
  let sharedAudioCtx = null;
  const origDocTitle = document.title;

  function getAudioCtx() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => { });
    }
    return sharedAudioCtx;
  }

  function playModalTone(freqs) {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        const t = now + i * 0.06;
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.14, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.30);
        osc.connect(g).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.32);
      });
    } catch (e) { }
  }

  function openAdUnlockModal(btn) {
    pendingDownloadBtn = btn;
    playModalTone([392, 523.25]);
    const isVisit = btn.classList.contains('visit-site-btn');
    const fileName = btn.getAttribute('download') || 'App.apk';
    const appTitle = isVisit ? (btn.getAttribute('data-site-name') || 'Website') : fileName.replace(/\.apk$/i, '');
    const actionLabel = isVisit ? ('2. Visit ' + appTitle + ' Now') : ('2. Download ' + fileName + ' Now');
    const lockedLabel = isVisit ? ('2. Visit ' + appTitle + ' (Locked)') : ('2. Download ' + fileName + ' (Locked)');

    let modal = document.getElementById('vcs-unlock-bg');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'vcs-unlock-bg';
      modal.className = 'vcs-unlock-bg';
      modal.innerHTML = `
        <div class="vcs-unlock-card" role="dialog" aria-modal="true" aria-labelledby="vcs-u-title">
          <button class="vcs-unlock-close" id="vcs-u-close" aria-label="Close">&times;</button>
          <span class="vcs-unlock-badge">Free Direct APK</span>
          <h3 id="vcs-u-title">Unlock Download</h3>
          <p>Click <strong>Open Sponsor Ad</strong> and stay on the ad page for <strong>20 seconds</strong> to enable your direct button.</p>
          <div class="vcs-timer-box" id="vcs-u-status">Waiting for ad click &bull; <strong>20s</strong></div>
          <div class="vcs-unlock-actions">
            <a class="vcs-unlock-ad-btn" id="vcs-u-ad-btn" href="${SMARTLINK_URL}" target="_blank" rel="noopener noreferrer sponsored">1. Open Sponsor Ad &amp; Start 20s Timer &rarr;</a>
            <button class="vcs-unlock-dl-btn" id="vcs-u-dl-btn" disabled>2. Download ${fileName} (Locked)</button>
          </div>
          <small style="display:block;margin-top:12px;font-size:11.5px;color:#767082">Using Brave or an AdBlocker? Please allow ads on this site if the sponsor tab is blocked.</small>
        </div>
      `;
      document.body.appendChild(modal);

      document.getElementById('vcs-u-close').addEventListener('click', () => {
        clearInterval(unlockInterval);
        modal.classList.remove('on');
      });

      let unlockSoundPlayed = false;
      let timerRunning = false;
      let hasLeftTab = false;
      let remainingMs = 20000;
      let endAt = 0;

      function pauseUnlockCountdown() {
        if (!timerRunning) return;
        timerRunning = false;
        clearInterval(unlockInterval);
        remainingMs = Math.max(1000, endAt - Date.now());
        const secLeft = Math.ceil(remainingMs / 1000);
        const statusEl = document.getElementById('vcs-u-status');
        const adBtn = document.getElementById('vcs-u-ad-btn');
        if (statusEl) {
          statusEl.innerHTML = '<span style="color:#FF8A00;font-weight:700">Paused at ' + secLeft + 's! Please complete the Sponsor Ad to unlock.</span>';
        }
        if (adBtn) {
          adBtn.innerHTML = '1. Re-open Sponsor Ad (' + secLeft + 's left) &rarr;';
        }
        playModalTone([330, 261.63]);
      }

      function onVisibilityOrFocus() {
        if (!modal.classList.contains('on')) return;
        const dlEl = document.getElementById('vcs-u-dl-btn');
        if (dlEl && dlEl.classList.contains('ready')) return;
        if (document.visibilityState === 'hidden') {
          if (timerRunning) hasLeftTab = true;
          return;
        }
        if (document.visibilityState === 'visible' && timerRunning && hasLeftTab) {
          const left = endAt - Date.now();
          if (left > 0) {
            pauseUnlockCountdown();
          } else {
            tick();
          }
        }
      }

      function tick() {
        if (!modal.classList.contains('on') || !timerRunning) return;
        const statusEl = document.getElementById('vcs-u-status');
        const dlEl = document.getElementById('vcs-u-dl-btn');
        const left = Math.ceil((endAt - Date.now()) / 1000);
        if (left > 0) {
          statusEl.innerHTML = 'Viewing Sponsor Ad... Unlocks in <strong>' + left + 's</strong>';
        } else {
          timerRunning = false;
          clearInterval(unlockInterval);
          remainingMs = 0;
          statusEl.innerHTML = '<span style="color:#3ddc97;font-weight:700">&#10003; Unlocked! Click below to continue</span>';
          const adBtnEl = document.getElementById('vcs-u-ad-btn');
          if (adBtnEl) adBtnEl.style.display = 'none';
          if (!dlEl.classList.contains('ready')) {
            dlEl.disabled = false;
            dlEl.classList.add('ready');
            const curVisit = pendingDownloadBtn && pendingDownloadBtn.classList.contains('visit-site-btn');
            const curTitle = curVisit ? (pendingDownloadBtn.getAttribute('data-site-name') || 'Site') : (pendingDownloadBtn?.getAttribute('download') || 'APK');
            dlEl.textContent = curVisit ? ('2. Visit ' + curTitle + ' Now') : ('2. Download ' + curTitle + ' Now');
          }
          if (!unlockSoundPlayed) {
            unlockSoundPlayed = true;
            playModalTone([523.25, 659.25, 783.99, 1046.5]);
            document.title = '✓ Unlocked! Click to Continue';
            setTimeout(() => { document.title = origDocTitle; }, 6000);
          }
        }
      }

      function startUnlockCountdown() {
        const dlEl = document.getElementById('vcs-u-dl-btn');
        if (dlEl.classList.contains('ready')) return;
        clearInterval(unlockInterval);
        unlockSoundPlayed = false;
        timerRunning = true;
        hasLeftTab = false;
        endAt = Date.now() + remainingMs;
        playModalTone([440, 554.37]);
        tick();
        unlockInterval = setInterval(tick, 250);
      }

      document.addEventListener('visibilitychange', onVisibilityOrFocus);
      window.addEventListener('focus', () => {
        if (timerRunning && hasLeftTab) onVisibilityOrFocus();
      });
      window.addEventListener('blur', () => {
        if (timerRunning) hasLeftTab = true;
      });
      modal._resetTimerState = () => {
        timerRunning = false;
        hasLeftTab = false;
        remainingMs = 20000;
        clearInterval(unlockInterval);
        const adBtn = document.getElementById('vcs-u-ad-btn');
        if (adBtn) {
          adBtn.style.display = '';
          adBtn.innerHTML = '1. Open Sponsor Ad &amp; Start 20s Timer &rarr;';
        }
      };

      document.getElementById('vcs-u-ad-btn').addEventListener('click', startUnlockCountdown);

      document.getElementById('vcs-u-dl-btn').addEventListener('click', () => {
        const dlEl = document.getElementById('vcs-u-dl-btn');
        if (dlEl.disabled || !pendingDownloadBtn) return;
        modal.classList.remove('on');
        pendingDownloadBtn.dataset.unlocked = '1';
        pendingDownloadBtn.click();
      });
    }
    if (modal._resetTimerState) modal._resetTimerState();
    document.getElementById('vcs-u-title').textContent = isVisit ? ('Unlock ' + appTitle) : ('Unlock ' + appTitle + ' Download');
    document.querySelector('.vcs-unlock-badge').textContent = isVisit ? 'Free Web Access' : 'Free Direct APK';
    document.getElementById('vcs-u-status').innerHTML = 'Waiting for ad click &bull; <strong>20s</strong>';
    const dlEl = document.getElementById('vcs-u-dl-btn');
    dlEl.disabled = true;
    dlEl.classList.remove('ready');
    dlEl.textContent = lockedLabel;

    requestAnimationFrame(() => modal.classList.add('on'));
  }

  function playDownloadStartSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;

      // Rising confirmation chime (A4 -> C#5 -> E5 -> A5)
      [440, 554.37, 659.25, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        const t = now + i * 0.065;
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.14, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        osc.connect(g).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    } catch (e) { }
  }

  let dlToastTimer = null;
  function triggerDownloadFeedback(btn) {
    playDownloadStartSound();

    // Pulse the clicked button & show temporary label
    btn.classList.remove('vcs-btn-downloading');
    void btn.offsetWidth;
    btn.classList.add('vcs-btn-downloading');
    if (!btn.dataset.origHtml) btn.dataset.origHtml = btn.innerHTML;
    const isVisit = btn.classList.contains('visit-site-btn');
    const fileName = btn.getAttribute('download') || 'APK';
    const appTitle = isVisit ? (btn.getAttribute('data-site-name') || 'Website') : fileName.replace(/\.apk$/i, '');

    if (btn.clientHeight >= 36) {
      btn.innerHTML = isVisit
        ? 'Opening Site...'
        : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 4v12m0 0-5-5m5 5 5-5M5 20h14"/></svg> Downloading...';
      clearTimeout(btn._dlResetTimer);
      btn._dlResetTimer = setTimeout(() => {
        if (btn.dataset.origHtml) btn.innerHTML = btn.dataset.origHtml;
      }, 2600);
    }

    // Show top-center animated toast
    let toast = document.getElementById('vcs-dl-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'vcs-dl-toast';
      toast.className = 'vcs-dl-toast';
      toast.innerHTML = '<div class="vcs-dl-ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 4v12m0 0-5-5m5 5 5-5M5 20h14"/></svg></div><div class="vcs-dl-txt"><b id="vcs-dl-title">Downloading Started...</b><small id="vcs-dl-sub">Your APK download has begun</small></div><div class="vcs-dl-bar"><i></i></div>';
      document.body.appendChild(toast);
    }
    document.getElementById('vcs-dl-title').textContent = isVisit ? (appTitle + ' — Opening Site!') : (appTitle + ' — Downloading Started!');
    document.getElementById('vcs-dl-sub').textContent = isVisit ? 'Redirecting to official website...' : (fileName + ' • Check your browser downloads');
    toast.classList.remove('on');
    void toast.offsetWidth;
    toast.classList.add('on');

    clearTimeout(dlToastTimer);
    dlToastTimer = setTimeout(() => {
      toast.classList.remove('on');
    }, 3000);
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

