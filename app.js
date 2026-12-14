const fmt = n => Number(n || 0).toLocaleString('th-TH');
const fmtBaht = (n, forceDecimals = false) => {
  const val = Number(n || 0);
  const hasFrac = Math.abs(val % 1) > 0.0001;
  return val.toLocaleString('th-TH', {
    minimumFractionDigits: forceDecimals || hasFrac ? 2 : 0,
    maximumFractionDigits: 2
  });
};
const pad = n => String(n).padStart(2, '0');
const escapeHTML = str => String(str)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');
const safeFile = str => encodeURIComponent(String(str).replace(/[<>:"\/\\|?*]/g, ''));

const ICONS = {
  share: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
  cat: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3.1-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5Z"/><path d="M8 14v.5M16 14v.5M11.25 16.25h1.5L12 17l-.75-.75Z"/></svg>',
  play: '<svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
  coin: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M9 10h6M9 14h6"/></svg>',
  heart: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
  gift: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>'
};

/* ---- Shared Dialog Light-Dismiss Fallback (for browsers without closedby) ---- */
(function initDialogFallback() {
  if ('closedBy' in HTMLDialogElement.prototype) return;
  const isOutside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  document.querySelectorAll('dialog[closedby="any"]').forEach(dialog => {
    let downOutside = false;
    dialog.addEventListener('pointerdown', e => { downOutside = isOutside(e, dialog); });
    dialog.addEventListener('pointerup', e => { if (downOutside && isOutside(e, dialog)) dialog.close(); });
  });
})();

/* ---- Shared Floating SVG Petals ---- */
(function initPetals() {
  const pet = document.getElementById('petals');
  if (!pet || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const shapes = [
    '<svg viewBox="0 0 20 20" fill="#f5b8cd"><path d="M10 1c3 4 5 7 5 10a5 5 0 1 1-10 0c0-3 2-6 5-10Z"/></svg>',
    '<svg viewBox="0 0 20 20" fill="#d23c6d"><path d="M10 2l2.1 5.5L18 8.3l-4.2 3.8L15 18l-5-3.1L5 18l1.2-5.9L2 8.3l5.9-.8Z"/></svg>',
    '<svg viewBox="0 0 20 20" fill="#e5c579"><circle cx="10" cy="10" r="4"/></svg>'
  ];
  const count = window.innerWidth <= 768 ? 8 : 14;
  for (let i = 0; i < count; i++) {
    const wrap = document.createElement('span');
    wrap.className = 'petal-shape';
    wrap.innerHTML = shapes[i % shapes.length];
    const sz = Math.round(10 + Math.random() * 10);
    wrap.style.width = `${sz}px`;
    wrap.style.height = `${sz}px`;
    wrap.style.left = `${(i * (100 / count) + Math.random() * 5).toFixed(1)}vw`;
    wrap.style.animationDuration = `${(11 + Math.random() * 10).toFixed(1)}s`;
    wrap.style.animationDelay = `${(-Math.random() * 15).toFixed(1)}s`;
    pet.appendChild(wrap);
  }
})();

/* ---- Shared Mobile Drawer ---- */
(function initMobileDrawer() {
  const toggle = document.getElementById('menuToggle');
  const drawer = document.getElementById('mobileDrawer');
  const closeBtn = document.getElementById('drawerClose');
  const overlay = document.getElementById('menuOverlay');
  if (!toggle || !drawer || !overlay) return;

  function setDrawer(open) {
    const wasOpen = drawer.classList.contains('active');
    drawer.classList.toggle('active', open);
    overlay.classList.toggle('active', open);
    drawer.setAttribute('aria-hidden', String(!open));
    drawer.inert = !open;
    document.body.classList.toggle('no-scroll', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open && !wasOpen && closeBtn) {
      closeBtn.focus();
    } else if (!open && wasOpen && drawer.contains(document.activeElement)) {
      toggle.focus();
    }
  }

  drawer.inert = true;
  toggle.addEventListener('click', () => setDrawer(!drawer.classList.contains('active')));
  if (closeBtn) closeBtn.addEventListener('click', () => setDrawer(false));
  overlay.addEventListener('click', () => setDrawer(false));
  drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setDrawer(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawer.classList.contains('active')) setDrawer(false);
  });
})();

/* ---- Shared Scroll Reveal & Back-to-Top & BGM ---- */
(function initScrollAndAudio() {
  const reveals = document.querySelectorAll('.reveal');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('on'));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('on');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.02 });
    reveals.forEach(el => io.observe(el));
  }

  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    const toggleTop = () => backToTop.classList.toggle('visible', window.scrollY > 420);
    window.addEventListener('scroll', toggleTop, { passive: true });
    toggleTop();
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  const bgMusic = document.getElementById('bgMusic');
  const bgmContainer = document.getElementById('bgmContainer');
  const bgmVinyl = document.getElementById('bgmVinyl');
  const bgmIcon = document.getElementById('bgmIcon');
  if (!bgMusic || !bgmContainer || !bgmVinyl || !bgmIcon) return;

  bgMusic.volume = 0.1;

  function setPlayingUI(playing) {
    bgmVinyl.style.animationPlayState = playing ? 'running' : 'paused';
    bgmIcon.innerHTML = playing ? ICONS.pause : ICONS.play;
    bgmContainer.setAttribute('aria-pressed', String(playing));
  }

  function pauseBgMusic() {
    if (!bgMusic.paused) {
      bgMusic.pause();
      setPlayingUI(false);
    }
  }

  bgmContainer.addEventListener('click', e => {
    e.stopPropagation();
    if (bgMusic.paused) {
      bgMusic.play().then(() => setPlayingUI(true)).catch(() => {});
    } else {
      pauseBgMusic();
    }
  });

  const openChatBtn = document.querySelector('.btn-line');
  function checkBgmVisibility() {
    if (window.innerWidth <= 900 && openChatBtn) {
      bgmContainer.classList.toggle('hide-mobile', openChatBtn.getBoundingClientRect().bottom >= 0);
    } else {
      bgmContainer.classList.remove('hide-mobile');
    }
  }
  window.addEventListener('scroll', checkBgmVisibility, { passive: true });
  window.addEventListener('resize', checkBgmVisibility, { passive: true });
  checkBgmVisibility();

  /* ---- Inline YouTube Video <dialog> ---- */
  const videoDialog = document.getElementById('videoModal');
  const videoPlayer = document.getElementById('videoModalPlayer');
  const videoTitle = document.getElementById('videoModalTitle');
  const videoTag = document.getElementById('videoModalTag');
  const videoExternal = document.getElementById('videoModalExternal');
  const closeVideoBtn = document.getElementById('closeVideoBtn');
  const ytTriggers = document.querySelectorAll('[data-yt-modal][data-yt-id]');

  if (videoDialog && videoPlayer && ytTriggers.length) {
    ytTriggers.forEach(trigger => {
      trigger.addEventListener('click', event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const videoId = trigger.dataset.ytId;
        if (!videoId) return;

        event.preventDefault();
        pauseBgMusic();

        const startSeconds = Number.parseInt(trigger.dataset.ytStart || '0', 10);
        const title = trigger.dataset.ytTitle || 'YouTube Video';
        const tag = trigger.dataset.ytTag || 'YouTube';

        if (videoTag) videoTag.textContent = tag;
        if (videoTitle) videoTitle.textContent = title;
        if (videoExternal) videoExternal.href = trigger.href;

        const iframe = document.createElement('iframe');
        let embedSrc = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0&playsinline=1`;
        if (Number.isFinite(startSeconds) && startSeconds > 0) {
          embedSrc += `&start=${startSeconds}`;
        }
        iframe.src = embedSrc;
        iframe.title = title;
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        videoPlayer.replaceChildren(iframe);

        if (typeof videoDialog.showModal === 'function') videoDialog.showModal();
        else videoDialog.setAttribute('open', '');
      });
    });

    if (closeVideoBtn) {
      closeVideoBtn.addEventListener('click', () => videoDialog.close());
    }
    videoDialog.addEventListener('close', () => {
      videoPlayer.replaceChildren();
    });
  }
})();

/* ---- Main Page: Supporters, Share Card Canvas & Boards Dialog ---- */
(function initMainPage() {
  if (typeof CONFIG === 'undefined') return;
  const podiumEl = document.getElementById('podium');
  const tableEl = document.getElementById('sTable');
  if (!podiumEl || !tableEl) return;

  const isLocal = ['localhost', '127.0.0.1', ''].includes(location.hostname) || location.protocol === 'file:';
  const shareToolbar = document.querySelector('.share-toolbar');
  if (shareToolbar && isLocal) {
    shareToolbar.style.display = 'flex';
  }

  const totalPeople = CONFIG.supportersList.length;
  const totalDonations = CONFIG.supportersList.reduce((sum, item) => sum + item[1], 0);
  const elPeople = document.getElementById('totalPeopleCount');
  const elDonations = document.getElementById('totalDonationCount');
  if (elPeople) elPeople.textContent = fmt(totalPeople);
  if (elDonations) elDonations.textContent = fmt(totalDonations);

  const fallbackSVG = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fdeef3"/><circle cx="50" cy="40" r="18" fill="#e9b4c7"/><path d="M22 86c4-16 18-24 28-24s24 8 28 24" fill="#e9b4c7"/></svg>');

  podiumEl.innerHTML = [1, 0, 2].map(idx => {
    const s = CONFIG.supportersList[idx];
    const rank = idx + 1;
    return `<div class="p-card p${rank}">
      <div class="ava-wrap r${rank}">
        <img src="Donators/${safeFile(s[0])}.jpg" alt="${escapeHTML(s[0])}" class="ava-img" loading="lazy" width="86" height="86" data-podium-ava="1">
        <div class="rank-badge">${pad(rank)}</div>
      </div>
      <div class="p-body">
        <h3>${escapeHTML(s[0])}</h3>
        <div class="cnt">รวม ${fmt(s[1])} ครั้ง</div>
        <button type="button" class="btn-share-podium" data-share-mode="user" data-share-value="${idx}">${ICONS.share} แชร์อันดับ</button>
      </div>
    </div>`;
  }).join('');

  podiumEl.addEventListener('error', e => {
    const img = e.target;
    if (img instanceof HTMLImageElement && img.dataset.podiumAva && !img.dataset.fallbackApplied) {
      img.dataset.fallbackApplied = '1';
      img.src = fallbackSVG;
    }
  }, true);

  const searchInput = document.getElementById('supporterSearch');
  const countPill = document.getElementById('supporterResultCount');

  function renderSupporterRows() {
    const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
    const list = query
      ? CONFIG.supportersList.map((r, idx) => ({ name: r[0], count: r[1], idx })).filter(x => x.name.toLowerCase().includes(query))
      : CONFIG.supportersList.slice(3).map((r, i) => ({ name: r[0], count: r[1], idx: i + 3 }));

    if (countPill) {
      countPill.textContent = query ? `พบ ${fmt(list.length)} รายชื่อ` : `แสดงอันดับ 4–${fmt(totalPeople)}`;
    }

    const head = `<div class="s-row head"><span>#</span><span>ชื่อผู้สนับสนุน</span><span class="ct">จำนวนครั้ง</span><span class="act">แชร์</span></div>`;
    if (!list.length) {
      tableEl.innerHTML = head + `<div style="padding:28px 16px;text-align:center;color:var(--muted);font-size:13.5px;">ไม่พบรายชื่อที่ค้นหา</div>`;
      return;
    }

    tableEl.innerHTML = head + list.map(item => `
      <div class="s-row">
        <span class="no">${item.idx + 1}</span>
        <span class="nm">
          <img src="Donators/${safeFile(item.name)}.jpg" alt="" loading="lazy" width="38" height="38" data-row-ava="1">
          <span>${escapeHTML(item.name)}</span>
        </span>
        <span class="ct">${fmt(item.count)} ครั้ง</span>
        <span class="act">
          <button type="button" class="btn-share-row" data-share-mode="user" data-share-value="${item.idx}">${ICONS.share} แชร์</button>
        </span>
      </div>
    `).join('');
  }

  tableEl.addEventListener('error', e => {
    const img = e.target;
    if (img instanceof HTMLImageElement && img.dataset.rowAva) {
      const span = document.createElement('span');
      span.className = 'ava-fallback';
      span.setAttribute('aria-hidden', 'true');
      span.innerHTML = ICONS.cat;
      img.replaceWith(span);
    }
  }, true);

  renderSupporterRows();
  if (searchInput) searchInput.addEventListener('input', renderSupporterRows);

  /* ---- Emoji-free Canvas Share Card Generator ---- */
  let currentShareFilename = 'L-GE2026-Ranking.png';
  const shareDialog = document.getElementById('shareModal');
  const closeShareBtn = document.getElementById('closeShareBtn');
  if (closeShareBtn && shareDialog) {
    closeShareBtn.addEventListener('click', () => shareDialog.close());
  }

  function loadShareImage(src) {
    return new Promise(resolve => {
      const img = new Image();
      if (/^https?:\/\//i.test(src)) img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawStar(ctx, cx, cy, outerR, innerR, color, alpha = 0.55) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / 4 - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCrown(ctx, cx, cy, scale = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.moveTo(-24, 14);
    ctx.lineTo(-28, -10);
    ctx.lineTo(-12, 2);
    ctx.lineTo(0, -18);
    ctx.lineTo(12, 2);
    ctx.lineTo(28, -10);
    ctx.lineTo(24, 14);
    ctx.closePath();
    ctx.fillStyle = '#f5b73b';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#c97b10';
    ctx.stroke();
    ctx.restore();
  }

  function drawCenteredText(ctx, text, centerX, y) {
    ctx.save();
    ctx.textAlign = 'left';
    const w = ctx.measureText(text).width;
    ctx.fillText(text, centerX - w / 2, y);
    ctx.restore();
  }

  function drawRightText(ctx, text, rightX, y) {
    ctx.save();
    ctx.textAlign = 'left';
    const w = ctx.measureText(text).width;
    ctx.fillText(text, rightX - w, y);
    ctx.restore();
  }

  function fitCanvasText(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let t = text;
    while (t.length > 1 && ctx.measureText(t + '...').width > maxWidth) t = t.slice(0, -1);
    return t + '...';
  }

  function drawCircularImage(ctx, img, cx, cy, radius) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    if (img && img.width > 0 && img.height > 0) {
      const size = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - size) / 2, (img.height - size) / 2, size, size, cx - radius, cy - radius, radius * 2, radius * 2);
    } else {
      ctx.fillStyle = '#fdeef3';
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      ctx.fillStyle = '#e5a3ba';
      ctx.beginPath();
      ctx.arc(cx, cy - radius * 0.14, radius * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy + radius * 0.65, radius * 0.56, Math.PI, 0);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCardBackground(ctx, W, H, posterImg) {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#fff7f9');
    bg.addColorStop(0.5, '#fde8f0');
    bg.addColorStop(1, '#f8cfe0');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    if (posterImg) {
      ctx.save();
      ctx.globalAlpha = 0.05;
      const pw = W * 0.88;
      const ph = pw * (posterImg.height / posterImg.width);
      ctx.drawImage(posterImg, (W - pw) / 2, (H - ph) / 2, pw, ph);
      ctx.restore();
    }

    ctx.save();
    drawRoundedRect(ctx, 26, 26, W - 52, H - 52, 40);
    ctx.strokeStyle = 'rgba(210, 60, 109, 0.28)';
    ctx.lineWidth = 3;
    ctx.stroke();

    drawRoundedRect(ctx, 38, 38, W - 76, H - 76, 32);
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = 'rgba(184, 139, 46, 0.38)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    drawStar(ctx, 90, 96, 15, 6, '#d23c6d', 0.45);
    drawStar(ctx, W - 90, 104, 15, 6, '#b88b2e', 0.45);
    drawStar(ctx, 84, H - 102, 13, 5, '#d23c6d', 0.4);
    drawStar(ctx, W - 86, H - 108, 13, 5, '#b88b2e', 0.4);
  }

  function drawCardHeader(ctx, W, mainTitle) {
    drawRoundedRect(ctx, W / 2 - 300, 54, 600, 46, 23);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.fill();
    ctx.strokeStyle = '#f3c6d6';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#8e1d49';
    ctx.font = '600 21px "Prompt", sans-serif';
    drawCenteredText(ctx, 'BNK48 & CGM48 General Election 2026', W / 2, 84);

    ctx.fillStyle = '#8e1d49';
    ctx.font = '700 54px "Mali", cursive';
    drawCenteredText(ctx, mainTitle, W / 2, 174);

    const subW = 340, subH = 38, subY = 208;
    drawRoundedRect(ctx, W / 2 - subW / 2, subY, subW, subH, 19);
    ctx.fillStyle = '#fff0f5';
    ctx.fill();
    ctx.strokeStyle = 'rgba(210, 60, 109, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#d23c6d';
    ctx.font = '700 19px "Prompt", sans-serif';
    drawCenteredText(ctx, 'L TRAIN TO DREAM', W / 2, subY + 25);
  }

  function drawCardFooter(ctx, W, footY, footH, favImg) {
    drawRoundedRect(ctx, 80, footY, W - 160, footH, 32);
    const fg = ctx.createLinearGradient(80, footY, W - 80, footY + footH);
    fg.addColorStop(0, '#d23c6d');
    fg.addColorStop(1, '#8e1d49');
    ctx.fillStyle = fg;
    ctx.fill();

    const cy = footY + footH / 2;
    const favR = Math.round(footH * 0.35);
    const favX = 165;
    if (favImg) {
      ctx.beginPath();
      ctx.arc(favX, cy, favR + 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      drawCircularImage(ctx, favImg, favX, cy, favR);
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${footH >= 140 ? 33 : 29}px "Mali", cursive`;
    ctx.fillText('ขอบคุณที่ช่วยพาแอลมาถึงอันดับที่ 13', favX + favR + 28, cy - 8);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.font = `600 ${footH >= 140 ? 22 : 19}px "Prompt", sans-serif`;
    ctx.fillText('ltraintodream.vercel.app', favX + favR + 28, cy + 30);
  }

  function getRankColors(rank) {
    if (rank === 1) return ['#ffe27a', '#f59f2a', '#c97b10'];
    if (rank === 2) return ['#eef3f7', '#9fb4cc', '#677f9c'];
    if (rank === 3) return ['#ffd8be', '#e68d6c', '#b85d3d'];
    return ['#ff9ebb', '#d23c6d', '#8e1d49'];
  }

  async function generateUserRankCanvas(idx) {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const [name, count] = CONFIG.supportersList[idx];
    const rank = idx + 1;
    const totalSupporters = CONFIG.supportersList.length;

    const [avatarImg, favImg, posterImg] = await Promise.all([
      loadShareImage(`Donators/${safeFile(name)}.jpg`),
      loadShareImage('Pics/speechc.png'),
      loadShareImage('Pics/poster.jpg')
    ]);

    const W = 1080, H = 1440;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    drawCardBackground(ctx, W, H, posterImg);
    drawCardHeader(ctx, W, 'Hall of ผู้ประสบภัย');

    const cardX = 80, cardY = 265, cardW = W - 160, cardH = 880;
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 46);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.fill();
    ctx.strokeStyle = '#f4cbd9';
    ctx.lineWidth = 3;
    ctx.stroke();

    const cx = W / 2, cy = 485, avaR = 148;
    const [c1, c2, c3] = getRankColors(rank);

    ctx.beginPath();
    ctx.arc(cx, cy, avaR + 15, 0, Math.PI * 2);
    const rg = ctx.createLinearGradient(cx - avaR, cy - avaR, cx + avaR, cy + avaR);
    rg.addColorStop(0, c1);
    rg.addColorStop(1, c2);
    ctx.fillStyle = rg;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, avaR + 5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    drawCircularImage(ctx, avatarImg, cx, cy, avaR);

    if (rank <= 3) drawCrown(ctx, cx, cy - avaR - 36, 1.0);

    const badgeW = 210, badgeH = 60;
    drawRoundedRect(ctx, cx - badgeW / 2, cy + avaR - 28, badgeW, badgeH, 30);
    const bg = ctx.createLinearGradient(cx - 100, cy + avaR - 28, cx + 100, cy + avaR + 32);
    bg.addColorStop(0, c2);
    bg.addColorStop(1, c3);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 29px "Prompt", sans-serif';
    drawCenteredText(ctx, `RANK #${rank}`, cx, cy + avaR + 12);

    ctx.fillStyle = '#5c1a33';
    ctx.font = '700 54px "Mali", "Prompt", sans-serif';
    drawCenteredText(ctx, fitCanvasText(ctx, name, 760), cx, 755);

    ctx.fillStyle = '#824d62';
    ctx.font = '600 24px "Prompt", sans-serif';
    drawCenteredText(ctx, 'ผู้ร่วมส่งแอลสู่อันดับที่ 13', cx, 808);

    const statY = 855, statH = 185;
    [
      { x: 135, label: 'อันดับผู้สนับสนุน', val: `#${rank} / ${totalSupporters}` },
      { x: 560, label: 'จำนวนครั้งที่โดเนท', val: `${count} ครั้ง` }
    ].forEach(box => {
      drawRoundedRect(ctx, box.x, statY, 385, statH, 28);
      ctx.fillStyle = '#fff5f8';
      ctx.fill();
      ctx.strokeStyle = '#f3cddc';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#824d62';
      ctx.font = '600 22px "Prompt", sans-serif';
      drawCenteredText(ctx, box.label, box.x + 192.5, statY + 56);

      ctx.fillStyle = '#d23c6d';
      ctx.font = '800 46px "Prompt", sans-serif';
      drawCenteredText(ctx, box.val, box.x + 192.5, statY + 130);
    });

    drawCardFooter(ctx, W, 1175, 175, favImg);
    return canvas;
  }

  async function generateTopListCanvas(limit) {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const list = CONFIG.supportersList.slice(0, limit);
    const [favImg, posterImg, ...avatars] = await Promise.all([
      loadShareImage('Pics/speechc.png'),
      loadShareImage('Pics/poster.jpg'),
      ...list.map(item => loadShareImage(`Donators/${safeFile(item[0])}.jpg`))
    ]);

    const W = 1080, H = 1440;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    drawCardBackground(ctx, W, H, posterImg);
    drawCardHeader(ctx, W, `Hall of ผู้ประสบภัย · TOP ${limit}`);

    const podiumOrder = [1, 0, 2];
    const isTop10 = limit <= 10;
    const cardWidths = [278, 312, 278];
    const cardX = [75, 384, 727];
    const cardY = isTop10 ? [306, 284, 306] : [300, 280, 300];
    const cardH = isTop10 ? [285, 307, 285] : [262, 282, 262];

    podiumOrder.forEach((idx, pos) => {
      if (!list[idx]) return;
      const rank = idx + 1;
      const [name, count] = list[idx];
      const x = cardX[pos], y = cardY[pos], w = cardWidths[pos], h = cardH[pos];
      const [c1, c2, c3] = getRankColors(rank);

      drawRoundedRect(ctx, x, y, w, h, 28);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.fill();
      ctx.strokeStyle = c2;
      ctx.lineWidth = rank === 1 ? 4 : 2.5;
      ctx.stroke();

      const avaR = rank === 1 ? (isTop10 ? 64 : 58) : (isTop10 ? 54 : 49);
      const cx = x + w / 2;
      const cy = y + (rank === 1 ? (isTop10 ? 94 : 86) : (isTop10 ? 84 : 78));

      ctx.beginPath();
      ctx.arc(cx, cy, avaR + 6, 0, Math.PI * 2);
      const rg = ctx.createLinearGradient(cx - avaR, cy - avaR, cx + avaR, cy + avaR);
      rg.addColorStop(0, c1);
      rg.addColorStop(1, c2);
      ctx.fillStyle = rg;
      ctx.fill();

      drawCircularImage(ctx, avatars[idx], cx, cy, avaR);

      ctx.beginPath();
      ctx.arc(cx, cy + avaR - 2, 19, 0, Math.PI * 2);
      ctx.fillStyle = c3;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 18px "Prompt", sans-serif';
      drawCenteredText(ctx, String(rank), cx, cy + avaR + 4);

      ctx.fillStyle = '#5c1a33';
      ctx.font = `700 ${rank === 1 ? 25 : 22}px "Mali", "Prompt", sans-serif`;
      drawCenteredText(ctx, fitCanvasText(ctx, name, w - 32), cx, y + h - 58);

      drawRoundedRect(ctx, cx - 74, y + h - 44, 148, 32, 16);
      ctx.fillStyle = '#fdeef3';
      ctx.fill();

      ctx.fillStyle = '#d23c6d';
      ctx.font = '800 18px "Prompt", sans-serif';
      drawCenteredText(ctx, `รวม ${count} ครั้ง`, cx, y + h - 22);
    });

    const rest = list.slice(3);
    if (isTop10) {
      const startY = 616, rowH = 74, gap = 11, rowX = 75, rowW = W - 150;
      rest.forEach((item, i) => {
        const idx = i + 3;
        const rank = idx + 1;
        const [name, count] = item;
        const y = startY + i * (rowH + gap);

        drawRoundedRect(ctx, rowX, y, rowW, rowH, 20);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.fill();
        ctx.strokeStyle = '#f5d0de';
        ctx.lineWidth = 2;
        ctx.stroke();

        drawRoundedRect(ctx, rowX + 16, y + 15, 52, 44, 13);
        ctx.fillStyle = '#fdeef3';
        ctx.fill();
        ctx.fillStyle = '#8e1d49';
        ctx.font = '800 22px "Prompt", sans-serif';
        drawCenteredText(ctx, String(rank), rowX + 42, y + 45);

        drawCircularImage(ctx, avatars[idx], rowX + 112, y + rowH / 2, 27);

        ctx.fillStyle = '#5c1a33';
        ctx.font = '700 25px "Prompt", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(fitCanvasText(ctx, name, 540), rowX + 158, y + 46);

        drawRoundedRect(ctx, rowX + rowW - 165, y + 17, 145, 40, 20);
        ctx.fillStyle = '#fff5f8';
        ctx.fill();
        ctx.fillStyle = '#d23c6d';
        ctx.font = '800 23px "Prompt", sans-serif';
        drawCenteredText(ctx, `${count} ครั้ง`, rowX + rowW - 92, y + 45);
      });
    } else {
      const startY = 586, colW = 452, rowH = 60, gapY = 9, gapX = 26;
      rest.forEach((item, i) => {
        const idx = i + 3;
        const rank = idx + 1;
        const [name, count] = item;
        const col = i < 9 ? 0 : 1;
        const row = i < 9 ? i : i - 9;
        const x = 75 + col * (colW + gapX);
        const y = startY + row * (rowH + gapY);

        drawRoundedRect(ctx, x, y, colW, rowH, 16);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.fill();
        ctx.strokeStyle = '#f5d0de';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        drawRoundedRect(ctx, x + 10, y + 11, 42, 38, 10);
        ctx.fillStyle = '#fdeef3';
        ctx.fill();
        ctx.fillStyle = '#8e1d49';
        ctx.font = '800 19px "Prompt", sans-serif';
        drawCenteredText(ctx, String(rank), x + 31, y + 37);

        drawCircularImage(ctx, avatars[idx], x + 84, y + rowH / 2, 22);

        ctx.fillStyle = '#5c1a33';
        ctx.font = '700 20px "Prompt", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(fitCanvasText(ctx, name, 205), x + 118, y + 37);

        ctx.fillStyle = '#d23c6d';
        ctx.font = '800 19px "Prompt", sans-serif';
        drawRightText(ctx, `${count} ครั้ง`, x + colW - 16, y + 37);
      });
    }

    drawCardFooter(ctx, W, 1236, 128, favImg);
    return canvas;
  }

  async function openRankingShareModal(mode, value) {
    if (!shareDialog) return;
    const titleEl = document.getElementById('shareModalTitle');
    const loadingEl = document.getElementById('shareLoading');
    const imgEl = document.getElementById('sharePreviewImg');

    if (typeof shareDialog.showModal === 'function') shareDialog.showModal();
    else shareDialog.setAttribute('open', '');

    loadingEl.style.display = 'block';
    imgEl.style.display = 'none';

    if (mode === 'user') {
      const s = CONFIG.supportersList[value];
      titleEl.textContent = `อันดับที่ #${value + 1} · ${s[0]}`;
      currentShareFilename = `L-GE2026-Rank-${value + 1}.png`;
    } else {
      titleEl.textContent = `Hall of ผู้ประสบภัย · Top ${value}`;
      currentShareFilename = `L-GE2026-Top-${value}.png`;
    }

    const canvas = mode === 'user'
      ? await generateUserRankCanvas(value)
      : await generateTopListCanvas(value);

    imgEl.src = canvas.toDataURL('image/png');
    loadingEl.style.display = 'none';
    imgEl.style.display = 'block';
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('button[data-share-mode][data-share-value]');
    if (!btn) return;
    openRankingShareModal(btn.dataset.shareMode, Number(btn.dataset.shareValue));
  });

  const downloadBtn = document.getElementById('btnDownloadCard');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      const imgEl = document.getElementById('sharePreviewImg');
      if (!imgEl || !imgEl.src) return;
      const a = document.createElement('a');
      a.href = imgEl.src;
      a.download = currentShareFilename;
      document.body.appendChild(a);
      a.click();
      a.remove();
    });
  }

  /* ---- Boards Breakdown Dialog ---- */
  const boardsDialog = document.getElementById('boardsModal');
  const openBoardsBtn = document.getElementById('openBoardsBtn');
  const closeBoardsBtn = document.getElementById('closeBoardsBtn');
  const boardCountBadge = document.getElementById('boardCountBadge');
  if (boardCountBadge && Array.isArray(CONFIG.boardsList)) {
    boardCountBadge.textContent = `${CONFIG.boardsList.length}`;
  }

  let currentModalTab = 'boards';
  let currentBonusFilter = 'all';
  const boardTabs = [
    ['tabModeBoards', 'boards'],
    ['tabModeBonus', 'bonus'],
    ['tabModeFund', 'fund']
  ].map(([id, key]) => ({ el: document.getElementById(id), key })).filter(x => x.el);
  const boardSearchInput = document.getElementById('boardSearchInput');

  function activateBoardsTab(tab, moveFocus = false) {
    currentModalTab = tab;
    boardTabs.forEach(({ el, key }) => {
      const active = key === tab;
      el.classList.toggle('active', active);
      el.setAttribute('aria-selected', String(active));
      el.tabIndex = active ? 0 : -1;
      if (active && moveFocus) el.focus();
    });
    const searchWrap = document.getElementById('boardsSearchWrap');
    const bonusWrap = document.getElementById('bonusFilterWrap');
    if (searchWrap) searchWrap.style.display = tab === 'boards' ? 'flex' : 'none';
    if (bonusWrap) bonusWrap.style.display = tab === 'bonus' ? 'block' : 'none';
    renderBoardsModalContent();
  }

  boardTabs.forEach(({ el, key }, idx) => {
    el.addEventListener('click', () => activateBoardsTab(key, false));
    el.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        activateBoardsTab(boardTabs[(idx + 1) % boardTabs.length].key, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        activateBoardsTab(boardTabs[(idx - 1 + boardTabs.length) % boardTabs.length].key, true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        activateBoardsTab(boardTabs[0].key, true);
      } else if (e.key === 'End') {
        e.preventDefault();
        activateBoardsTab(boardTabs[boardTabs.length - 1].key, true);
      }
    });
  });

  if (boardSearchInput) {
    boardSearchInput.addEventListener('input', renderBoardsModalContent);
  }

  document.querySelectorAll('#bonusFilterTabs .b-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      currentBonusFilter = btn.dataset.filter || 'all';
      document.querySelectorAll('#bonusFilterTabs .b-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderBoardsModalContent();
    });
  });

  function renderBoardsModalContent() {
    const container = document.getElementById('boardsListContainer');
    if (!container) return;

    if (currentModalTab === 'boards') {
      const q = (document.getElementById('boardSearchInput')?.value || '').trim().toLowerCase();
      const filtered = CONFIG.boardsList.filter(([, name]) => !q || name.toLowerCase().includes(q));
      const head = `<div class="board-row head"><span>#</span><span>ชื่อกระดาน</span><span style="text-align:right">ยอดโดเนท</span></div>`;
      if (!filtered.length) {
        container.innerHTML = head + `<div style="padding:28px 16px;text-align:center;color:var(--muted);font-size:13.5px;">ไม่พบกระดานที่ค้นหา</div>`;
        return;
      }
      container.innerHTML = head + filtered.map(([no, name, donate]) => `
        <div class="board-row">
          <span><span class="board-no">${no}</span></span>
          <span class="board-name">${escapeHTML(name)}</span>
          <span class="board-don">${fmtBaht(donate)} บาท</span>
        </div>
      `).join('');
    } else if (currentModalTab === 'bonus') {
      const filtered = CONFIG.bonusList
        .map((item, idx) => ({ idx: idx + 1, type: item[0], amount: item[1] }))
        .filter(item => currentBonusFilter === 'all' || item.type === currentBonusFilter);
      const head = `<div class="board-row head"><span>#</span><span>ประเภทการทบ</span><span style="text-align:right">จำนวนยอดทบ</span></div>`;
      container.innerHTML = head + filtered.map(item => {
        const isBaht = item.type === 'baht';
        const label = isBaht ? `${ICONS.heart} ทบเงินสด` : `${ICONS.coin} ทบ Tokens`;
        const badge = isBaht
          ? `<span class="bon-badge baht">+${fmtBaht(item.amount)} บาท</span>`
          : `<span class="bon-badge token">+${fmtBaht(item.amount)} Tokens</span>`;
        return `<div class="board-row">
          <span><span class="board-no">${item.idx}</span></span>
          <span class="board-name">${label}</span>
          <span class="board-don">${badge}</span>
        </div>`;
      }).join('');
    } else {
      const funds = Array.isArray(CONFIG.specialFundsList) ? CONFIG.specialFundsList : [];
      const head = `<div class="board-row head"><span>#</span><span>รายการกองทุน</span><span style="text-align:right">จำนวน Tokens</span></div>`;
      container.innerHTML = head + funds.map(([name, tokens], idx) => `
        <div class="board-row">
          <span><span class="board-no">${idx + 1}</span></span>
          <span class="board-name">${ICONS.gift} ${escapeHTML(name)}</span>
          <span class="board-don"><span class="bon-badge token">+${fmtBaht(tokens)} Tokens</span></span>
        </div>
      `).join('');
    }
  }

  if (openBoardsBtn && boardsDialog) {
    openBoardsBtn.addEventListener('click', () => {
      if (typeof boardsDialog.showModal === 'function') boardsDialog.showModal();
      else boardsDialog.setAttribute('open', '');
      renderBoardsModalContent();
    });
  }
  if (closeBoardsBtn && boardsDialog) {
    closeBoardsBtn.addEventListener('click', () => boardsDialog.close());
  }
})();
