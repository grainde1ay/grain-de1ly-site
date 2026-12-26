(() => {
  const DATA = window.SITE_DATA;
  const byId = (id) => document.getElementById(id);
  const esc = (str) =>
    String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // =========================================================================
  // 1. LIVE CLOCK & PRELOADS
  // =========================================================================
  const clockEl = byId("clock");
  const updateClock = () => {
    clockEl.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };
  updateClock();
  setInterval(updateClock, 15000);

  const stickerImg = new Image();
  stickerImg.src = "kid-sticker.png";
  let stickerReady = false;
  stickerImg.addEventListener("load", () => { stickerReady = true; });

  // Core Elements
  const audio = byId("bgAudio");
  const aboutAudio = byId("aboutAudio");
  const state = byId("audioState");
  const musicBtn = byId("musicBtn");
  const kidCursor = byId("kidCursor");
  const winAboutEl = byId("win-about");
  const winSetEl = byId("win-set");
  const winScStoryEl = byId("win-sc-story");
  const ytSetFrame = byId("ytSetFrame");
  const scWidgetFrame = byId("scWidgetFrame");
  const burstCanvas = byId("burstCanvas");
  const burstCtx = burstCanvas.getContext("2d");
  const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;

  let currentLang = "en";
  let currentMode = "artist";
  let topZ = 20;
  let popupScale = 1;

  // =========================================================================
  // 2. RENDER MY WORK DOSSIER FROM data.js
  // =========================================================================
  const partnerStrip = byId("partnerStrip");
  if (partnerStrip && Array.isArray(DATA.partners)) {
    partnerStrip.innerHTML =
      "<strong>Verified Partners:</strong> " +
      DATA.partners
        .map((p) => `<a class="partner-link" href="${esc(p.url)}" target="_blank" rel="noreferrer">${esc(p.label)} ↗</a>`)
        .join("");
  }

  const workCaseList = byId("workCaseList");
  if (workCaseList && Array.isArray(DATA.workCases)) {
    workCaseList.innerHTML = DATA.workCases
      .map((c) => {
        const tagsHtml = (c.tags || []).map((t) => `<span class="case-tag">${esc(t)}</span>`).join("");
        const clipBtn = c.clipGroup
          ? `<button class="btn btn-primary" type="button" data-launch-clips="${esc(c.clipGroup)}">${esc(c.clipBtnLabel || "▶ Watch Clippings")}</button>`
          : "";
        const linksHtml = (c.links || [])
          .map((l) => `<a class="btn" href="${esc(l.url)}" target="_blank" rel="noreferrer">${esc(l.label)}</a>`)
          .join("");
        const actionsRow = clipBtn || linksHtml ? `<div class="case-actions">${clipBtn}${linksHtml}</div>` : "";

        return `
          <details class="case-card"${c.openByDefault ? " open" : ""}>
            <summary class="case-summary">
              <div>
                <div class="case-num">${esc(c.num)}</div>
                <div class="case-title">${esc(c.title)}</div>
                <div class="case-venue">${esc(c.venue)}</div>
                <div class="case-tags">${tagsHtml}</div>
              </div>
              <span class="case-toggle-hint">RECEIPTS</span>
            </summary>
            <div class="case-details">
              <div class="case-details-grid">
                <div class="case-detail-box">
                  <div class="case-detail-label">${esc(c.ownedLabel)}</div>
                  ${esc(c.ownedText)}
                </div>
                <div class="case-detail-box">
                  <div class="case-detail-label">${esc(c.collabLabel)}</div>
                  ${esc(c.collabText)}
                </div>
              </div>
              ${actionsRow}
            </div>
          </details>
        `;
      })
      .join("");
  }

  // Work Dossier Tabs
  const workTabs = Array.from(document.querySelectorAll("[data-work-tab]"));
  const workPanels = {
    cases: byId("workPanelCases"),
    capabilities: byId("workPanelCapabilities"),
    process: byId("workPanelProcess")
  };
  workTabs.forEach((tabBtn) => {
    tabBtn.addEventListener("click", () => {
      const key = tabBtn.dataset.workTab;
      workTabs.forEach((b) => b.classList.toggle("active", b === tabBtn));
      Object.entries(workPanels).forEach(([k, p]) => {
        if (p) p.classList.toggle("active", k === key);
      });
    });
  });

  // =========================================================================
  // 3. WINAMP DECK (PICKS | SOUNDCLOUD | VAULT SETS + SEEK BAR)
  // =========================================================================
  const waAudio = new Audio();
  waAudio.preload = "none";

  const futDeck = byId("futDeck");
  const deckCollapseBtn = byId("deckCollapseBtn");
  const waPlaylistEl = byId("waPlaylist");
  const waNowTitle = byId("waNowTitle");
  const waMeta = byId("waMeta");
  const waTime = byId("waTime");
  const waSeek = byId("waSeek");
  const waVol = byId("waVol");
  const waState = byId("waState");
  const waCover = byId("waCover");
  const deckBrandLabel = byId("deckBrandLabel");
  const vaultNote = byId("vaultNote");
  const vaultExtLink = byId("vaultExtLink");

  waAudio.volume = parseFloat(waVol.value);
  let deckMode = "picks";
  let waIdx = 0;
  let isSeeking = false;

  const pauseWinamp = () => {
    if (!waAudio.paused) {
      waAudio.pause();
      futDeck.classList.remove("playing");
      waState.textContent = "PAUSED";
    }
  };

  const setDeckCollapsed = (collapsed) => {
    futDeck.classList.toggle("collapsed", collapsed);
    deckCollapseBtn.textContent = collapsed ? "+" : "_";
  };
  deckCollapseBtn.addEventListener("click", () => setDeckCollapsed(!futDeck.classList.contains("collapsed")));

  const currentDeckList = () => DATA.deckSets[deckMode] || DATA.deckSets.picks;
  const formatTime = (s) =>
    Number.isFinite(s)
      ? `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`
      : "00:00";

  const syncDeckChrome = () => {
    const isSc = deckMode === "scTracks" || deckMode === "scSets";
    const isVault = deckMode === "vault";
    futDeck.classList.toggle("sc-mode", isSc);
    futDeck.classList.toggle("vault-mode", isVault);

    byId("deckTabPicks").classList.toggle("active", deckMode === "picks");
    byId("deckTabSc").classList.toggle("active", isSc);
    byId("deckTabVault").classList.toggle("active", isVault);
    byId("scModeTracks").classList.toggle("active", deckMode === "scTracks");
    byId("scModeSets").classList.toggle("active", deckMode === "scSets");

    deckBrandLabel.textContent = isVault
      ? "VAULT · UNRELEASED SETS"
      : isSc
      ? deckMode === "scSets"
        ? "SOUNDCLOUD · SETS"
        : "SOUNDCLOUD · TRACKS"
      : "WEEKLY PICKS";

    const t = currentDeckList()[waIdx];
    if (t) {
      waNowTitle.textContent = t.title;
      waMeta.textContent = t.meta || "LOSSLESS · BERLIN";
      waCover.src = t.cover || "kid-sticker.png";
      if (isVault) {
        vaultNote.textContent = t.len ? `SET LENGTH: ${t.len} · SCRUB BAR ACTIVE` : "UNRELEASED SET · STREAM DIRECT";
        if (t.externalUrl) {
          vaultExtLink.href = t.externalUrl;
          vaultExtLink.classList.remove("hidden");
        } else {
          vaultExtLink.classList.add("hidden");
        }
      }
    }
  };

  const renderWaPlaylist = () => {
    waPlaylistEl.innerHTML = "";
    currentDeckList().forEach((item, i) => {
      const row = document.createElement("div");
      row.className = "fut-row" + (i === waIdx ? " active" : "");
      row.innerHTML = `<span>${esc(item.title)}</span><span>${esc(item.len || "")}</span>`;
      row.addEventListener("click", () => {
        waIdx = i;
        playWaTrack(true);
      });
      waPlaylistEl.appendChild(row);
    });
  };

  const playWaTrack = (force = false) => {
    const t = currentDeckList()[waIdx];
    if (!t) return;
    if (force || !waAudio.src.endsWith(t.src)) {
      waAudio.src = t.src;
      waSeek.value = 0;
    }
    audio.pause();
    musicBtn.textContent = "Play track";
    aboutAudio.pause();
    syncDeckChrome();
    renderWaPlaylist();

    waAudio
      .play()
      .then(() => {
        futDeck.classList.add("playing");
        waState.textContent = "ACTIVE";
        state.textContent = deckMode === "vault" ? "AUDIO: VAULT" : "AUDIO: PICKS";
      })
      .catch(() => {
        waState.textContent = `ERR ${t.src}`;
      });
  };

  const switchDeckMode = (newMode, openStory = false) => {
    deckMode = newMode;
    waIdx = 0;
    pauseWinamp();
    waSeek.value = 0;
    waTime.textContent = "00:00";
    setDeckCollapsed(false);
    syncDeckChrome();
    renderWaPlaylist();
    startMenu.classList.remove("open");
    if (openStory) {
      openWindow("win-sc-story");
      loadScTab(newMode === "scSets" ? "sets" : "tracks");
    }
  };

  byId("deckTabPicks").addEventListener("click", () => switchDeckMode("picks", false));
  byId("deckTabSc").addEventListener("click", () => switchDeckMode("scTracks", false));
  byId("deckTabVault").addEventListener("click", () => switchDeckMode("vault", false));

  document.querySelectorAll("[data-sc-trigger]").forEach((el) =>
    el.addEventListener("click", () => switchDeckMode("scTracks", true))
  );
  document.querySelectorAll("[data-vault-trigger]").forEach((el) =>
    el.addEventListener("click", () => switchDeckMode("vault", false))
  );

  byId("scModeTracks").addEventListener("click", () => switchDeckMode("scTracks", false));
  byId("scModeSets").addEventListener("click", () => switchDeckMode("scSets", false));
  byId("scStoryBtn").addEventListener("click", () => {
    openWindow("win-sc-story");
    loadScTab(deckMode === "scSets" ? "sets" : "tracks");
  });
  byId("scBackGreenBtn").addEventListener("click", () => switchDeckMode("picks", false));

  byId("waPlay").addEventListener("click", () => playWaTrack(false));
  byId("waPause").addEventListener("click", pauseWinamp);
  byId("waStop").addEventListener("click", () => {
    waAudio.pause();
    waAudio.currentTime = 0;
    waSeek.value = 0;
    waTime.textContent = "00:00";
    futDeck.classList.remove("playing");
    waState.textContent = "STOP";
  });
  byId("waPrev").addEventListener("click", () => {
    const l = currentDeckList();
    waIdx = (waIdx - 1 + l.length) % l.length;
    playWaTrack(true);
  });
  byId("waNext").addEventListener("click", () => {
    const l = currentDeckList();
    waIdx = (waIdx + 1) % l.length;
    playWaTrack(true);
  });

  waVol.addEventListener("input", () => { waAudio.volume = parseFloat(waVol.value); });
  waSeek.addEventListener("pointerdown", () => { isSeeking = true; });
  waSeek.addEventListener("pointerup", () => { isSeeking = false; });
  waSeek.addEventListener("input", () => {
    if (Number.isFinite(waAudio.duration) && waAudio.duration > 0) {
      waAudio.currentTime = (parseFloat(waSeek.value) / 100) * waAudio.duration;
      waTime.textContent = `${formatTime(waAudio.currentTime)} / ${formatTime(waAudio.duration)}`;
    }
  });
  waAudio.addEventListener("timeupdate", () => {
    const dur = waAudio.duration;
    waTime.textContent = Number.isFinite(dur) && dur > 0
      ? `${formatTime(waAudio.currentTime)} / ${formatTime(dur)}`
      : formatTime(waAudio.currentTime);
    if (!isSeeking && Number.isFinite(dur) && dur > 0) {
      waSeek.value = ((waAudio.currentTime / dur) * 100).toFixed(1);
    }
  });
  waAudio.addEventListener("ended", () => {
    const l = currentDeckList();
    waIdx = (waIdx + 1) % l.length;
    playWaTrack(true);
  });

  syncDeckChrome();
  renderWaPlaylist();

  // =========================================================================
  // 4. ABOUT ME STICKER BURST & AUDIO SYNC
  // =========================================================================
  let burstTimer = null;
  let burstRaf = null;
  let activeParticles = [];

  const setKidCursor = (active) =>
    document.body.classList.toggle("kid-cursor-active", Boolean(active && !isTouchDevice));

  const resizeBurstCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    burstCanvas.width = Math.round(window.innerWidth * dpr);
    burstCanvas.height = Math.round(Math.max(1, window.innerHeight - 32) * dpr);
    burstCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const clearBurst = () => {
    clearTimeout(burstTimer);
    cancelAnimationFrame(burstRaf);
    burstTimer = burstRaf = null;
    activeParticles = [];
    burstCanvas.classList.remove("active");
    burstCtx.clearRect(0, 0, burstCanvas.width, burstCanvas.height);
  };

  const triggerAboutBurst = (originEl) => {
    clearBurst();
    setKidCursor(true);
    resizeBurstCanvas();
    burstCanvas.classList.add("active");
    const anchor = originEl || document.querySelector('[data-open="win-about"]') || winAboutEl;
    const rect = anchor ? anchor.getBoundingClientRect() : null;
    const vw = window.innerWidth;
    const vh = Math.max(1, window.innerHeight - 32);
    const ox = rect ? rect.left + rect.width / 2 : vw * 0.2;
    const oy = rect ? rect.top + rect.height / 2 : vh * 0.4;
    const now = performance.now();
    const duration = 10000;

    activeParticles = Array.from({ length: vw < 720 ? 36 : 72 }, () => {
      const a = Math.random() * Math.PI * 2;
      const s = 2.2 + Math.random() * 9.5;
      return {
        x: ox,
        y: oy,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 1.4,
        size: 28 + Math.random() * 34,
        rot: (Math.random() - 0.5) * 0.9,
        vRot: (Math.random() - 0.5) * 0.08,
        delay: Math.random() * 240,
        life: duration * (0.7 + Math.random() * 0.3)
      };
    });

    const stepBurst = (t) => {
      const elapsed = t - now;
      burstCtx.clearRect(0, 0, vw, vh);
      let alive = 0;
      for (const p of activeParticles) {
        const lt = elapsed - p.delay;
        if (lt < 0) { alive++; continue; }
        const pr = lt / p.life;
        if (pr >= 1) continue;
        alive++;
        p.vx *= 0.986;
        p.vy = p.vy * 0.986 + 0.045;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        if (stickerReady || stickerImg.complete) {
          const aspect = (stickerImg.naturalHeight || 1) / (stickerImg.naturalWidth || 1);
          burstCtx.save();
          burstCtx.globalAlpha = pr < 0.35 ? 0.95 : Math.max(0, (1 - pr) / 0.65);
          burstCtx.translate(p.x, p.y);
          burstCtx.rotate(p.rot);
          burstCtx.drawImage(stickerImg, -p.size / 2, -(p.size * aspect) / 2, p.size, p.size * aspect);
          burstCtx.restore();
        }
      }
      if (alive > 0 && elapsed < duration + 200) burstRaf = requestAnimationFrame(stepBurst);
      else clearBurst();
    };
    burstRaf = requestAnimationFrame(stepBurst);
    burstTimer = setTimeout(clearBurst, duration);
  };

  document.addEventListener("pointermove", (e) => {
    if (document.body.classList.contains("kid-cursor-active")) {
      kidCursor.style.left = `${e.clientX}px`;
      kidCursor.style.top = `${e.clientY}px`;
    }
  });
  document.addEventListener("pointerdown", (e) => {
    if (!winAboutEl.contains(e.target) && !e.target.closest('[data-open="win-about"]')) setKidCursor(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { clearBurst(); setKidCursor(false); }
  });

  musicBtn.addEventListener("click", async () => {
    if (audio.paused) {
      pauseWinamp();
      aboutAudio.pause();
      aboutAudio.currentTime = 0;
      try {
        await audio.play();
        state.textContent = DATA.i18n[currentLang].audioOn;
        musicBtn.textContent = "Pause track";
      } catch {
        state.textContent = "AUDIO: ERR";
      }
    } else {
      audio.pause();
      state.textContent = DATA.i18n[currentLang].audioOff;
      musicBtn.textContent = "Play track";
    }
  });

  const syncAboutAudio = () => {
    const isOpen = winAboutEl.dataset.closed !== "true" && !winAboutEl.classList.contains("hidden");
    setKidCursor(isOpen);
    if (!isOpen) clearBurst();
    if (isOpen) {
      pauseWinamp();
      audio.pause();
      musicBtn.textContent = "Play track";
      aboutAudio.play().then(() => { state.textContent = DATA.i18n[currentLang].audioAbout; }).catch(() => {});
    } else {
      aboutAudio.pause();
      aboutAudio.currentTime = 0;
      if (audio.paused && waAudio.paused) state.textContent = DATA.i18n[currentLang].audioOff;
    }
  };

  const syncYoutubeSet = () => {
    if (!ytSetFrame || !winSetEl) return;
    const isClosed = winSetEl.dataset.closed === "true";
    const isHidden = winSetEl.classList.contains("hidden");
    if (!isClosed) {
      if (!isHidden) {
        pauseWinamp();
        audio.pause();
        musicBtn.textContent = "Play track";
        aboutAudio.pause();
        aboutAudio.currentTime = 0;
        state.textContent = "AUDIO: YT";
      }
      if (!ytSetFrame.src && ytSetFrame.dataset.ytSrc) ytSetFrame.src = ytSetFrame.dataset.ytSrc;
    } else if (audio.paused && waAudio.paused && aboutAudio.paused) {
      state.textContent = DATA.i18n[currentLang].audioOff;
    }
  };

  const syncScWidget = (tab = "tracks", forceReload = false) => {
    if (!scWidgetFrame) return;
    const targetUrl = tab === "sets" ? scWidgetFrame.dataset.setsUrl : scWidgetFrame.dataset.tracksUrl;
    const isOpen = winScStoryEl.dataset.closed !== "true" && !winScStoryEl.classList.contains("hidden");
    if (isOpen) {
      if (forceReload || scWidgetFrame.src !== targetUrl) scWidgetFrame.src = targetUrl;
    } else {
      scWidgetFrame.src = "";
    }
  };

  // =========================================================================
  // 5. WINDOW MANAGER & RESUME TEAR
  // =========================================================================
  const windows = Array.from(document.querySelectorAll("[data-win]"));
  const taskButtons = byId("taskButtons");
  const startBtn = byId("startBtn");
  const startMenu = byId("startMenu");

  const bringToFront = (win) => {
    topZ = Math.min(topZ + 1, 830);
    win.style.zIndex = topZ;
    document.querySelectorAll(".task-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.target === win.id && !win.classList.contains("hidden"));
    });
  };

  const syncTaskbar = () => {
    taskButtons.innerHTML = "";
    windows.forEach((win) => {
      if (win.dataset.closed === "true") return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "task-btn" + (!win.classList.contains("hidden") ? " active" : "");
      btn.dataset.target = win.id;
      btn.textContent = win.dataset.title;
      btn.addEventListener("click", () => {
        const wasHidden = win.classList.contains("hidden");
        win.classList.remove("hidden");
        bringToFront(win);
        syncTaskbar();
        if (win.id === "win-about") { if (wasHidden) triggerAboutBurst(btn); syncAboutAudio(); }
        if (win.id === "win-set") syncYoutubeSet();
        if (win.id === "win-sc-story") syncScWidget(activeScTab);
      });
      taskButtons.appendChild(btn);
    });
  };

  const playSwordSliceSfx = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.22);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.055));
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(3400, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + 0.2);
      filter.Q.value = 1.8;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.45, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.23);
      setTimeout(() => ctx.close().catch(() => {}), 400);
    } catch {}
  };

  const playNinjaVideoOverlay = (rect) =>
    new Promise((resolve) => {
      const vid = document.createElement("video");
      vid.src = "ninja-slash.mp4";
      vid.muted = true;
      vid.playsInline = true;
      vid.preload = "auto";
      Object.assign(vid.style, {
        position: "fixed",
        left: `${rect.left}px`,
        top: `${rect.top}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        objectFit: "cover",
        pointerEvents: "none",
        zIndex: "9999",
        border: "3px solid #0b0b0b",
        boxShadow: "0 0 28px rgba(255, 59, 31, 0.85)"
      });
      let finished = false;
      const done = () => { if (finished) return; finished = true; vid.remove(); resolve(); };
      vid.addEventListener("ended", done, { once: true });
      vid.addEventListener("error", done, { once: true });
      document.body.appendChild(vid);
      vid.play().catch(done);
      setTimeout(done, 2400);
    });

  const playResumeTearClose = async (win) => {
    const rect = win.getBoundingClientRect();
    win.classList.add("hidden");
    win.classList.remove("maximized");
    win.dataset.closed = "true";
    syncTaskbar();
    if (!rect.width || !rect.height) return;

    playSwordSliceSfx();
    const callout = document.createElement("div");
    callout.className = "jack-callout";
    callout.textContent = "WHO THE FUCK WANTS A 9 TO 5?";
    callout.style.left = `${rect.left + rect.width * 0.5}px`;
    callout.style.top = `${Math.max(24, rect.top + 28)}px`;
    document.body.appendChild(callout);
    setTimeout(() => callout.remove(), 1000);

    await playNinjaVideoOverlay(rect);
    const makeHalf = (side) => {
      const half = document.createElement("div");
      half.className = `resume-tear-half ${side}`;
      half.style.left = `${rect.left}px`;
      half.style.top = `${rect.top}px`;
      half.style.width = `${rect.width}px`;
      half.style.height = `${rect.height}px`;
      half.innerHTML =
        '<div class="titlebar"><span>Resume.pdf</span></div>' +
        '<div style="flex:1;background:#f7f5eb;padding:24px;font:12px monospace;color:#222;"><strong>ABHIMANYU SINGH</strong><br/>CV / RESUME — SLICED</div>';
      return half;
    };
    const leftHalf = makeHalf("left");
    const rightHalf = makeHalf("right");
    document.body.append(leftHalf, rightHalf);
    setTimeout(() => { leftHalf.remove(); rightHalf.remove(); }, 720);
  };

  const openWindow = (id) => {
    const win = byId(id);
    if (!win) return;
    win.dataset.closed = "false";
    win.classList.remove("hidden");
    bringToFront(win);
    startMenu.classList.remove("open");
    syncTaskbar();
    if (id === "win-about") syncAboutAudio();
    if (id === "win-set") syncYoutubeSet();
    if (id === "win-sc-story") syncScWidget(activeScTab);
  };

  windows.forEach((win) => {
    const bar = win.querySelector(".titlebar");
    win.addEventListener("pointerdown", () => bringToFront(win));

    win.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const act = btn.dataset.action;
        if (act === "min") win.classList.add("hidden");
        else if (act === "max") {
          win.classList.toggle("maximized");
          win.style.width = win.style.height = "";
          bringToFront(win);
        } else if (act === "close") {
          if (win.id === "win-resume" && currentMode === "artist") {
            playResumeTearClose(win);
            return;
          }
          win.classList.add("hidden");
          win.classList.remove("maximized");
          win.dataset.closed = "true";
        }
        syncTaskbar();
        if (win.id === "win-about") syncAboutAudio();
        if (win.id === "win-set") syncYoutubeSet();
        if (win.id === "win-sc-story") syncScWidget(activeScTab);
      });
    });

    let sx, sy, ox = 0, oy = 0, drag = false;
    bar.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button") || win.classList.contains("maximized") || window.innerWidth < 700) return;
      drag = true;
      sx = e.clientX - ox;
      sy = e.clientY - oy;
      bar.setPointerCapture(e.pointerId);
      bringToFront(win);
    });
    bar.addEventListener("pointermove", (e) => {
      if (!drag) return;
      ox = e.clientX - sx;
      oy = e.clientY - sy;
      win.style.transform = `translate(calc(-50% + ${ox}px), ${oy}px)`;
    });
    bar.addEventListener("pointerup", () => { drag = false; });

    const handle = win.querySelector("[data-resize]");
    if (handle) {
      let rx, ry, sw, sh, resizing = false;
      handle.addEventListener("pointerdown", (e) => {
        if (win.classList.contains("maximized") || window.innerWidth < 700) return;
        e.stopPropagation();
        resizing = true;
        const r = win.getBoundingClientRect();
        sw = r.width;
        sh = r.height;
        rx = e.clientX;
        ry = e.clientY;
        handle.setPointerCapture(e.pointerId);
      });
      handle.addEventListener("pointermove", (e) => {
        if (!resizing) return;
        win.style.width = `${Math.max(280, sw + (e.clientX - rx))}px`;
        win.style.height = `${Math.max(180, sh + (e.clientY - ry))}px`;
      });
      handle.addEventListener("pointerup", () => { resizing = false; });
    }
  });

  document.querySelectorAll("[data-open]").forEach((el) => {
    el.addEventListener("click", () => {
      openWindow(el.dataset.open);
      if (el.dataset.open === "win-about") triggerAboutBurst(el);
    });
  });

  startBtn.addEventListener("click", (e) => { e.stopPropagation(); startMenu.classList.toggle("open"); });
  byId("restoreAllBtn").addEventListener("click", () => {
    windows.forEach((w) => {
      w.dataset.closed = "false";
      w.classList.remove("hidden", "maximized");
      w.style.transform = w.style.width = w.style.height = "";
    });
    startMenu.classList.remove("open");
    syncTaskbar();
    syncAboutAudio();
    syncYoutubeSet();
    syncScWidget(activeScTab);
  });
  document.addEventListener("click", (e) => {
    if (!startMenu.contains(e.target) && e.target !== startBtn) startMenu.classList.remove("open");
  });

  // =========================================================================
  // 6. UNIFIED 2-CHANNEL FLOATING CLIPS ENGINE (ARTIST VHS + WORK PROOF)
  // =========================================================================
  const saverLayer = byId("saverLayer");
  const saverToggleBtn = byId("saverToggleBtn");
  const saverPauseBtn = byId("saverPauseBtn");
  const saverMuteBtn = byId("saverMuteBtn");
  const saverResetBtn = byId("saverResetBtn");
  const saverStatus = byId("saverStatus");

  let activeClipChannel = null; // "artist" | "dancae" | "aleya" | null
  let saverPaused = false;
  let saverMuted = true;
  let saverRaf = null;
  let activeBoxes = [];

  const stopAllClips = () => {
    activeBoxes.forEach((b) => {
      if (b.video) { b.video.muted = true; b.video.pause(); }
    });
    activeBoxes = [];
    activeClipChannel = null;
    cancelAnimationFrame(saverRaf);
    saverRaf = null;
    saverLayer.innerHTML = "";
    saverLayer.classList.add("off");
    saverLayer.classList.remove("work-layer");
    saverToggleBtn.textContent = "Screensaver: OFF";
  };

  const placeBoxes = (channel) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight - 32;
    const isWorkChannel = channel !== "artist";

    activeBoxes.forEach((b, i) => {
      b.el.style.display = "";
      const bw = b.el.offsetWidth || (isWorkChannel ? 248 : 224);
      const bh = b.el.offsetHeight || 168;

      if (isWorkChannel) {
        // Edge-cascade framing around My Work without burying the center text
        const rightSide = i % 2 === 1;
        b.x = vw < 720
          ? Math.max(8, Math.min(vw - bw - 8, 12 + i * 26))
          : rightSide
          ? Math.max(12, vw - bw - 18)
          : 126;
        b.y = Math.min(Math.max(70, 74 + Math.floor(i / 2) * (bh + 18) + (rightSide ? 24 : 0)), Math.max(20, vh - bh - 12));
      } else {
        b.x = Math.min(Math.max(120, (i * 210) % Math.max(240, vw - bw - 20)), Math.max(0, vw - bw));
        b.y = Math.min(Math.max(16, (i * 135) % Math.max(120, vh - bh - 20)), Math.max(0, vh - bh));
      }
      b.el.style.transform = `translate3d(${Math.round(b.x)}px, ${Math.round(b.y)}px, 0)`;
    });
  };

  const stepSaver = () => {
    saverRaf = null;
    if (activeClipChannel !== "artist") return;
    if (!document.hidden && !saverPaused) {
      const vw = window.innerWidth;
      const vh = window.innerHeight - 32;
      activeBoxes.forEach((b) => {
        if (b.el.style.display === "none" || b.dragging) return;
        const bw = b.el.offsetWidth || 224;
        const bh = b.el.offsetHeight || 160;
        b.x += b.vx;
        b.y += b.vy;
        if (b.x <= 0) { b.x = 0; b.vx = Math.abs(b.vx); }
        if (b.x + bw >= vw) { b.x = Math.max(0, vw - bw); b.vx = -Math.abs(b.vx); }
        if (b.y <= 0) { b.y = 0; b.vy = Math.abs(b.vy); }
        if (b.y + bh >= vh) { b.y = Math.max(0, vh - bh); b.vy = -Math.abs(b.vy); }
        b.el.style.transform = `translate3d(${Math.round(b.x)}px, ${Math.round(b.y)}px, 0)`;
      });
    }
    saverRaf = requestAnimationFrame(stepSaver);
  };

  const launchClips = (channel) => {
    const clips = DATA.floatingClips[channel];
    if (!Array.isArray(clips) || !clips.length) return;

    stopAllClips();
    activeClipChannel = channel;
    const isWorkChannel = channel !== "artist";

    saverLayer.classList.remove("off");
    saverLayer.classList.toggle("work-layer", isWorkChannel);
    if (!isWorkChannel) {
      saverToggleBtn.textContent = "Screensaver: ON";
      saverStatus.textContent = "Loading clips... click any box for sound.";
    } else {
      byId("workStatusNote").textContent = `Showing ${channel.toUpperCase()} floating clippings (drag any frame, or click Close Floating Clips).`;
    }

    activeBoxes = clips.map((clip, i) => {
      const el = document.createElement("div");
      el.className = "saver-box" + (isWorkChannel ? " work-clip" : "");
      const mediaTag = clip.type === "image"
        ? `<img alt="${esc(clip.title)}" />`
        : `<video muted loop playsinline preload="none"></video>`;

      el.innerHTML =
        `<div class="saver-bar"><span>${esc(clip.title)}</span><button class="saver-close" type="button">×</button></div>` +
        `<div class="saver-screen">${mediaTag}` +
        `<div class="saver-fallback"><strong>${esc(clip.title)}</strong><span>${esc(clip.fallbackNote || "Clip file not uploaded yet")}</span></div>` +
        `<div class="saver-scanlines"></div>` +
        `<div class="saver-stamp">${esc(clip.stamp)}</div>` +
        `<div class="saver-status">${clip.type === "image" ? "STILL" : "LOAD"}</div></div>`;

      saverLayer.appendChild(el);

      const video = el.querySelector("video");
      const img = el.querySelector("img");
      const fallback = el.querySelector(".saver-fallback");
      const badge = el.querySelector(".saver-status");
      const closeBtn = el.querySelector(".saver-close");
      const bar = el.querySelector(".saver-bar");

      let srcIdx = 0;
      let movedDuringDrag = false;
      let dragStartX = 0;
      let dragStartY = 0;

      const tryLoad = (idx) => {
        srcIdx = idx;
        const src = clip.sources[srcIdx];
        if (!src) {
          fallback.classList.add("visible");
          badge.textContent = "ADD FILE";
          return;
        }
        if (video) {
          video.preload = "auto";
          video.src = src;
          video.muted = saverMuted;
          badge.textContent = `LOAD ${src}`;
          video.load();
          video.play().then(() => {
            fallback.classList.remove("visible");
            badge.textContent = video.muted ? "PLAY" : "PLAY (SND)";
          }).catch(() => {});
        } else if (img) {
          img.src = src;
        }
      };

      if (video) {
        video.addEventListener("loadeddata", () => {
          fallback.classList.remove("visible");
          badge.textContent = video.muted ? "READY" : "PLAY (SND)";
        });
        video.addEventListener("error", () => {
          if (srcIdx + 1 < clip.sources.length) tryLoad(srcIdx + 1);
          else { fallback.classList.add("visible"); badge.textContent = "ADD FILE"; }
        });
      }
      if (img) {
        img.addEventListener("load", () => { fallback.classList.remove("visible"); badge.textContent = "STILL"; });
        img.addEventListener("error", () => {
          if (srcIdx + 1 < clip.sources.length) tryLoad(srcIdx + 1);
          else { img.style.display = "none"; fallback.classList.add("visible"); badge.textContent = "ADD FILE"; }
        });
      }

      const box = {
        el,
        video,
        x: 130,
        y: 60,
        vx: (i % 2 === 0 ? 1 : -1) * (0.65 + (i % 3) * 0.18),
        vy: (i % 3 === 0 ? -1 : 1) * (0.55 + (i % 2) * 0.2),
        dragging: false,
        offsetX: 0,
        offsetY: 0
      };

      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (video) { video.muted = true; video.pause(); }
        el.classList.remove("is-audible");
        el.style.display = "none";
      });

      bar.addEventListener("pointerdown", (e) => {
        if (e.target === closeBtn) return;
        e.stopPropagation();
        el.style.zIndex = isWorkChannel ? 855 : Math.min(++topZ, 830);
        box.dragging = true;
        movedDuringDrag = false;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        box.offsetX = e.clientX - box.x;
        box.offsetY = e.clientY - box.y;
        bar.setPointerCapture(e.pointerId);
      });
      bar.addEventListener("pointermove", (e) => {
        if (!box.dragging) return;
        if (Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) > 5) movedDuringDrag = true;
        box.x = e.clientX - box.offsetX;
        box.y = e.clientY - box.offsetY;
        el.style.transform = `translate3d(${Math.round(box.x)}px, ${Math.round(box.y)}px, 0)`;
      });
      bar.addEventListener("pointerup", (e) => {
        box.dragging = false;
        try { bar.releasePointerCapture(e.pointerId); } catch {}
      });

      el.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target === closeBtn || !video) return;
        if (movedDuringDrag) { movedDuringDrag = false; return; }
        const shouldUnmute = video.muted;
        activeBoxes.forEach((o) => { if (o.video) o.video.muted = true; o.el.classList.remove("is-audible"); });
        if (shouldUnmute) {
          pauseWinamp();
          audio.pause();
          musicBtn.textContent = "Play track";
          aboutAudio.pause();
          aboutAudio.currentTime = 0;
          saverMuted = false;
          video.muted = false;
          video.volume = 1;
          video.play().catch(() => {});
          el.classList.add("is-audible");
          saverMuteBtn.textContent = "Mute All";
          state.textContent = `AUDIO: ${clip.title}`;
        } else {
          saverMuted = true;
          video.muted = true;
          saverMuteBtn.textContent = "Unmute All";
          state.textContent = DATA.i18n[currentLang].audioOff;
        }
      });

      tryLoad(0);
      return box;
    });

    placeBoxes(channel);
    if (!isWorkChannel) saverRaf = requestAnimationFrame(stepSaver);
  };

  const toggleArtistSaver = () => {
    if (activeClipChannel === "artist") stopAllClips();
    else launchClips("artist");
  };

  saverToggleBtn.addEventListener("click", toggleArtistSaver);
  byId("menuToggleSaver").addEventListener("click", () => { toggleArtistSaver(); startMenu.classList.remove("open"); });
  saverPauseBtn.addEventListener("click", () => {
    saverPaused = !saverPaused;
    saverPauseBtn.textContent = saverPaused ? "Resume Bounce" : "Pause Bounce";
  });
  saverMuteBtn.addEventListener("click", () => {
    saverMuted = !saverMuted;
    activeBoxes.forEach((b, i) => {
      if (!b.video) return;
      const on = !saverMuted && i === 0;
      b.video.muted = !on;
      b.el.classList.toggle("is-audible", on);
    });
    saverMuteBtn.textContent = saverMuted ? "Unmute All" : "Mute All";
  });
  saverResetBtn.addEventListener("click", () => { if (activeClipChannel) placeBoxes(activeClipChannel); });
  byId("closeWorkClipsBtn").addEventListener("click", () => {
    stopAllClips();
    byId("workStatusNote").textContent = "Closed floating clippings.";
  });

  document.querySelectorAll('[data-open-clips="true"]').forEach((btn) =>
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      startMenu.classList.remove("open");
      if (activeClipChannel !== "artist") launchClips("artist");
    })
  );

  // Delegate Case Study Floating Clip Launch Buttons
  if (workCaseList) {
    workCaseList.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-launch-clips]");
      if (!trigger) return;
      e.stopPropagation();
      launchClips(trigger.dataset.launchClips);
    });
  }

  // =========================================================================
  // 7. DUAL-HALF MODE, SCALE, I18N, COPY & SOUNDCLOUD COMMENTS
  // =========================================================================
  const pillWorkBtn = byId("pillWorkBtn");
  const pillArtistBtn = byId("pillArtistBtn");
  const trayModeToggle = byId("trayModeToggle");
  const startHeader = byId("startHeader");
  const resumeModeHint = byId("resumeModeHint");

  const setMode = (mode, updateHash = true) => {
    const target = mode === "work" ? "work" : "artist";
    currentMode = target;
    const isWork = target === "work";

    document.body.classList.toggle("mode-work", isWork);
    document.body.classList.toggle("mode-artist", !isWork);
    pillWorkBtn.classList.toggle("active", isWork);
    pillWorkBtn.setAttribute("aria-selected", String(isWork));
    pillArtistBtn.classList.toggle("active", !isWork);
    pillArtistBtn.setAttribute("aria-selected", String(!isWork));
    trayModeToggle.textContent = isWork ? "MODE: WORK" : "MODE: ARTIST";
    trayModeToggle.classList.toggle("is-work", isWork);
    document.title = isWork ? "Abhimanyu Singh — Production & Event Ops (Berlin)" : "Grain De1ay — Windows XP";
    startHeader.textContent = isWork ? "Abhimanyu Singh (Work)" : "Grain De1ay";
    resumeModeHint.textContent = isWork ? "Close behavior: Clean (Work Mode)" : "Close behavior: Artist Easter Egg";

    stopAllClips();
    if (isWork) {
      setDeckCollapsed(true);
      openWindow("win-work");
    } else {
      setDeckCollapsed(false);
      const workWin = byId("win-work");
      if (workWin) { workWin.classList.add("hidden"); workWin.dataset.closed = "true"; }
      syncTaskbar();
    }

    if (updateHash && window.location.hash !== `#${target}`) {
      history.replaceState(null, "", `#${target}`);
    }
  };

  pillWorkBtn.addEventListener("click", () => setMode("work"));
  pillArtistBtn.addEventListener("click", () => setMode("artist"));
  trayModeToggle.addEventListener("click", () => setMode(currentMode === "work" ? "artist" : "work"));
  byId("startSwitchWork").addEventListener("click", () => { startMenu.classList.remove("open"); setMode("work"); });
  byId("startSwitchArtist").addEventListener("click", () => { startMenu.classList.remove("open"); setMode("artist"); });
  byId("workToArtistBtn").addEventListener("click", () => setMode("artist"));
  byId("artistToWorkBtn").addEventListener("click", () => setMode("work"));
  window.addEventListener("hashchange", () => {
    const h = window.location.hash.toLowerCase();
    if (h === "#work") setMode("work", false);
    else if (h === "#artist") setMode("artist", false);
  });

  // Scale Controls
  const scaleReadout = byId("scaleReadout");
  const applyPopupScale = () => {
    scaleReadout.textContent = `${Math.round(popupScale * 100)}%`;
    windows.forEach((win) => { if (!win.classList.contains("maximized")) win.style.zoom = popupScale; });
    const baseW = window.innerWidth <= 720 ? 168 : (activeClipChannel === "artist" ? 224 : 248);
    activeBoxes.forEach((b) => { b.el.style.width = `${Math.round(baseW * popupScale)}px`; });
  };
  byId("scaleDownBtn").addEventListener("click", () => { popupScale = Math.max(0.6, +(popupScale - 0.1).toFixed(2)); applyPopupScale(); });
  byId("scaleUpBtn").addEventListener("click", () => { popupScale = Math.min(1.5, +(popupScale + 0.1).toFixed(2)); applyPopupScale(); });
  scaleReadout.addEventListener("dblclick", () => { popupScale = 1; applyPopupScale(); });

  // EN / DE Toggle
  byId("langToggle").addEventListener("click", () => {
    currentLang = currentLang === "en" ? "de" : "en";
    const t = DATA.i18n[currentLang];
    byId("langToggle").textContent = t.toggle;
    byId("resumeDownloadBtn").textContent = t.download;
    byId("resumeStatus").textContent = t.ready;
    Object.entries(t.labels).forEach(([id, text]) => {
      const win = byId(id);
      if (win) {
        win.dataset.title = text;
        const s = win.querySelector(".titlebar span");
        if (s && id !== "win-work") s.textContent = text;
      }
      document.querySelectorAll(`[data-open="${id}"]`).forEach((btn) => {
        const s = btn.querySelector("span:last-child");
        if (s) s.textContent = text;
        else if (btn.classList.contains("start-item")) btn.textContent = text;
      });
    });
    syncTaskbar();
  });

  // Copy Helpers
  byId("copyEmailBtn").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText("manyuabhi1625@gmail.com"); byId("copyStatus").textContent = "Copied to clipboard."; }
    catch { byId("copyStatus").textContent = "manyuabhi1625@gmail.com"; }
  });
  byId("copyWorkLinkBtn").addEventListener("click", async () => {
    const workUrl = `${window.location.origin}${window.location.pathname}#work`;
    try { await navigator.clipboard.writeText(workUrl); byId("workStatusNote").textContent = `Copied direct Work link: ${workUrl}`; }
    catch { byId("workStatusNote").textContent = `Direct Work link: ${workUrl}`; }
  });

  // SoundCloud Comments
  const COMMENTS_KEY = "grain_de1ay_sc_comments_v1";
  let activeScTab = "tracks";
  const loadComments = () => { try { return JSON.parse(localStorage.getItem(COMMENTS_KEY) || "{}") || {}; } catch { return {}; } };
  const saveComments = (d) => { try { localStorage.setItem(COMMENTS_KEY, JSON.stringify(d)); return true; } catch { return false; } };

  const renderComments = (tab) => {
    const items = Array.isArray(loadComments()[tab]) ? loadComments()[tab] : [];
    const listEl = byId("commentList");
    listEl.innerHTML = "";
    if (!items.length) {
      listEl.innerHTML = '<div class="status-note">No comments yet.</div>';
      return;
    }
    items.forEach((c) => {
      const card = document.createElement("div");
      card.className = "comment-item";
      card.innerHTML = `<div class="comment-meta">${esc(c.name || "Anon")} · ${esc(c.time || "")}</div><div class="comment-body">${esc(c.text)}</div>`;
      listEl.appendChild(card);
    });
  };

  const loadScTab = (tab) => {
    activeScTab = tab;
    byId("scDescriptionText").textContent = DATA.scDescriptions[tab] || DATA.scDescriptions.tracks;
    renderComments(tab);
    syncScWidget(tab);
  };

  byId("storyTabTracks").addEventListener("click", () => loadScTab("tracks"));
  byId("storyTabSets").addEventListener("click", () => loadScTab("sets"));
  byId("scRefreshWidgetBtn").addEventListener("click", () => {
    syncScWidget(activeScTab, true);
    byId("commentStatus").textContent = "Reloaded live SoundCloud widget.";
  });

  byId("commentForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = byId("commentTextInput").value.trim();
    if (!text) { byId("commentStatus").textContent = "Write a comment first."; return; }
    const name = byId("commentNameInput").value.trim() || "Anon";
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const data = loadComments();
    const list = Array.isArray(data[activeScTab]) ? data[activeScTab] : [];
    list.unshift({ name, text, time });
    data[activeScTab] = list;
    const saved = saveComments(data);
    byId("commentTextInput").value = "";
    renderComments(activeScTab);

    if (DATA.formspreeEndpoint) {
      try {
        await fetch(DATA.formspreeEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name, text, tab: activeScTab, time })
        });
        byId("commentStatus").textContent = "Comment posted & sent.";
        return;
      } catch {}
    }
    byId("commentStatus").textContent = saved ? "Comment posted (saved in this browser)." : "Posted for this session.";
  });

  loadScTab("tracks");

  // Boot Mode (#work vs #artist)
  if (window.location.hash.toLowerCase() === "#work") setMode("work", false);
  else setMode("artist", false);
})();
