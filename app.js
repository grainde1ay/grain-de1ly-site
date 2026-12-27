/* =========================================================================
   GRAIN DE1AY / ABHIMANYU SINGH — FULL APP CONTROLLER (app.js)
   Matches style.css & data.js cleanly
   ========================================================================= */
(() => {
  const DATA = window.SITE_DATA || {};

  // --- SAFE HELPERS ---
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "00:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  // --- MODE / HASH ROUTING (#work vs #artist) ---
  let currentMode = location.hash === "#work" ? "work" : "artist";

  const modePill = document.getElementById("mode-pill");
  const modePillLabel = document.getElementById("mode-pill-label");
  const modeTaskBtn = document.getElementById("mode-task-btn");

  function applyModeUI() {
    const isWork = currentMode === "work";
    document.body.classList.toggle("mode-work", isWork);
    document.body.classList.toggle("mode-artist", !isWork);

    if (modePill) {
      modePill.classList.toggle("is-work", isWork);
      modePill.setAttribute("aria-pressed", String(isWork));
    }
    if (modePillLabel) {
      modePillLabel.textContent = isWork ? "MODE: WORK" : "MODE: ARTIST";
    }
    if (modeTaskBtn) {
      modeTaskBtn.textContent = isWork ? "ARTIST" : "WORK";
      modeTaskBtn.classList.toggle("is-work", isWork);
    }
    document.querySelectorAll(".mode-pill-btn").forEach((btn) => {
      const target =
        btn.getAttribute("data-mode") ||
        (btn.classList.contains("artist-pill") ? "artist" : "work");
      btn.classList.toggle("active", target === currentMode);
    });
  }

  function setMode(nextMode, opts = {}) {
    currentMode = nextMode === "work" ? "work" : "artist";
    applyModeUI();
    if (!opts.skipHash) {
      const targetHash = currentMode === "work" ? "#work" : "#artist";
      if (location.hash !== targetHash) history.replaceState(null, "", targetHash);
    }
    if (currentMode === "work") {
      stopArtistClips();
      renderWorkDossier();
      openWin("win-work");
    } else {
      closeWorkClips();
      closeWin("win-work");
      openWin("win-main");
    }
  }

  window.setSiteMode = setMode;

  if (modePill) {
    modePill.addEventListener("click", (e) => {
      const btn = e.target.closest(".mode-pill-btn");
      if (btn) {
        setMode(
          btn.getAttribute("data-mode") ||
            (btn.classList.contains("artist-pill") ? "artist" : "work")
        );
      } else {
        setMode(currentMode === "work" ? "artist" : "work");
      }
    });
  }
  if (modeTaskBtn) {
    modeTaskBtn.addEventListener("click", () =>
      setMode(currentMode === "work" ? "artist" : "work")
    );
  }
  window.addEventListener("hashchange", () => {
    if (location.hash === "#work" && currentMode !== "work") {
      setMode("work", { skipHash: true });
    }
    if (location.hash === "#artist" && currentMode !== "artist") {
      setMode("artist", { skipHash: true });
    }
  });

  // --- CLOCK ---
  const clockEl = document.getElementById("clock");
  function tickClock() {
    if (!clockEl) return;
    const berlin = new Intl.DateTimeFormat("de-DE", {
      timeZone: "Europe/Berlin",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date());
    clockEl.textContent = `${berlin} BER`;
  }
  tickClock();
  setInterval(tickClock, 15000);

  // --- WINDOW MANAGER (.window / .titlebar / .ctrl.close / .ctrl.max / .resize-handle) ---
  let zTop = 40;
  const wins = Array.from(document.querySelectorAll(".window"));

  function bringToFront(win) {
    zTop += 1;
    win.style.zIndex = String(zTop);
    wins.forEach((w) => w.classList.remove("is-focused"));
    win.classList.add("is-focused");
  }

  function openWin(id) {
    const win = document.getElementById(id);
    if (!win) return;
    if (id === "win-work" && currentMode !== "work") {
      setMode("work");
      return;
    }
    win.classList.remove("hidden", "is-hidden");
    win.style.setProperty("display", "flex", "important");
    bringToFront(win);
    if (id === "win-work") renderWorkDossier();
  }

  function closeWin(id) {
    const win = document.getElementById(id);
    if (!win) return;
    clearKidCursor();
    win.classList.add("hidden");
    win.style.setProperty("display", "none", "important");
    if (id === "win-work") closeWorkClips();
  }

  wins.forEach((win) => {
    win.addEventListener("mousedown", () => bringToFront(win));

    const closeBtn = win.querySelector(".ctrl.close, [data-close]");
    if (closeBtn) {
      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        closeWin(closeBtn.getAttribute("data-close") || win.id);
      });
    }

    const maxBtn = win.querySelector(".ctrl.max, [data-max]");
    if (maxBtn) {
      maxBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        win.classList.toggle("maximized");
        bringToFront(win);
      });
    }

    const minBtn = win.querySelector(".ctrl.min, [data-min]");
    if (minBtn) {
      minBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        closeWin(win.id);
      });
    }

    const bar = win.querySelector(".titlebar");
    if (bar) {
      let dragging = false, startX = 0, startY = 0, origX = 0, origY = 0;

      bar.addEventListener("mousedown", (e) => {
        if (e.target.closest("button") || window.innerWidth <= 720 || win.classList.contains("maximized")) return;
        dragging = true;
        bringToFront(win);
        const rect = win.getBoundingClientRect();
        startX = e.clientX;
        startY = e.clientY;
        origX = rect.left;
        origY = rect.top;
        win.style.transform = "none";
        win.style.left = `${origX}px`;
        win.style.top = `${origY}px`;
        e.preventDefault();
      });

      document.addEventListener("mousemove", (e) => {
        if (!dragging) return;
        const nx = Math.max(6, Math.min(window.innerWidth - 120, origX + (e.clientX - startX)));
        const ny = Math.max(38, Math.min(window.innerHeight - 70, origY + (e.clientY - startY)));
        win.style.left = `${nx}px`;
        win.style.top = `${ny}px`;
      });

      document.addEventListener("mouseup", () => {
        dragging = false;
      });
    }

    const handle = win.querySelector(".resize-handle");
    if (handle) {
      let resizing = false, sx = 0, sy = 0, sw = 0, sh = 0;
      handle.addEventListener("mousedown", (e) => {
        if (window.innerWidth <= 720 || win.classList.contains("maximized")) return;
        resizing = true;
        bringToFront(win);
        const rect = win.getBoundingClientRect();
        sx = e.clientX;
        sy = e.clientY;
        sw = rect.width;
        sh = rect.height;
        e.preventDefault();
        e.stopPropagation();
      });
      document.addEventListener("mousemove", (e) => {
        if (!resizing) return;
        win.style.width = `${Math.max(280, sw + (e.clientX - sx))}px`;
        win.style.height = `${Math.max(180, sh + (e.clientY - sy))}px`;
      });
      document.addEventListener("mouseup", () => {
        resizing = false;
      });
    }
  });

  // --- DESKTOP ICONS & START MENU ---
  const startBtn = document.getElementById("start-btn") || document.querySelector(".start");
  const startMenu = document.getElementById("start-menu");

  document.querySelectorAll("[data-open]").forEach((el) => {
    el.addEventListener("click", (e) => {
      const target = el.getAttribute("data-open");
      if (target === "clips" || el.id === "gigClipsBtn") {
        e.preventDefault();
        e.stopPropagation();
        openGigClipsFallback();
        if (startMenu) startMenu.classList.remove("open");
        return;
      }
      e.stopPropagation();
      if (target === "win-work") setMode("work");
      else openWin(target);
      if (startMenu) startMenu.classList.remove("open");
    });
  });

  if (startBtn && startMenu) {
    startBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      startMenu.classList.toggle("open");
    });
    document.addEventListener("click", (e) => {
      if (!startMenu.contains(e.target) && e.target !== startBtn) {
        startMenu.classList.remove("open");
      }
    });
  }

  // --- ABOUT ME STICKER BURST & KID CURSOR (FIRST-CLICK AUTO-RESET) ---
  const burstCanvas = document.querySelector(".burst-canvas");
  const burstCtx = burstCanvas ? burstCanvas.getContext("2d") : null;
  const kidCursorImg = document.querySelector(".kid-cursor");
  const stickerSrc =
    document.querySelector(".sticker-icon-img")?.getAttribute("src") ||
    document.querySelector(".kid-sticker-wrap img")?.getAttribute("src") ||
    "kid-sticker.png";

  let burstParticles = [];
  let burstRaf = null;
  let kidCursorActivatedAt = 0;
  const stickerSprite = new Image();
  stickerSprite.src = stickerSrc;

  function clearKidCursor() {
    document.body.classList.remove("kid-cursor-active");
    if (kidCursorImg) kidCursorImg.style.display = "none";
  }

  function resizeBurstCanvas() {
    if (!burstCanvas) return;
    burstCanvas.width = window.innerWidth;
    burstCanvas.height = Math.max(1, window.innerHeight - 32);
  }
  resizeBurstCanvas();
  window.addEventListener("resize", resizeBurstCanvas);

  function spawnStickerBurst(originX, originY, count = 16) {
    if (!burstCanvas || !burstCtx) return;
    resizeBurstCanvas();
    burstCanvas.classList.add("active");

    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 2.2 + Math.random() * 5.2;
      burstParticles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        size: 36 + Math.random() * 34,
        rot: (Math.random() - 0.5) * 0.9,
        vRot: (Math.random() - 0.5) * 0.14,
        alpha: 1,
        life: 0,
        maxLife: 55 + Math.floor(Math.random() * 30)
      });
    }

    if (!burstRaf) tickBurst();
  }

  function tickBurst() {
    if (!burstCanvas || !burstCtx) return;
    burstCtx.clearRect(0, 0, burstCanvas.width, burstCanvas.height);

    burstParticles = burstParticles.filter((p) => {
      p.life += 1;
      p.vy += 0.14;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;
      p.alpha = Math.max(0, 1 - p.life / p.maxLife);

      burstCtx.save();
      burstCtx.globalAlpha = p.alpha;
      burstCtx.translate(p.x, p.y);
      burstCtx.rotate(p.rot);

      if (stickerSprite.complete && stickerSprite.naturalWidth > 0) {
        const h = p.size * (stickerSprite.naturalHeight / stickerSprite.naturalWidth || 1);
        burstCtx.drawImage(stickerSprite, -p.size / 2, -h / 2, p.size, h);
      } else {
        burstCtx.fillStyle = "#fff";
        burstCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      }
      burstCtx.restore();

      return p.life < p.maxLife;
    });

    if (burstParticles.length > 0) {
      burstRaf = requestAnimationFrame(tickBurst);
    } else {
      burstRaf = null;
      burstCanvas.classList.remove("active");
    }
  }

  document.querySelectorAll('[data-open="win-about"], #aboutBtn').forEach((btn) => {
    btn.addEventListener("pointerdown", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX || rect.left + rect.width / 2;
      const y = e.clientY || rect.top + rect.height / 2;
      spawnStickerBurst(x, y, 16);

      if (kidCursorImg) {
        if (!kidCursorImg.getAttribute("src")) kidCursorImg.src = stickerSrc;
        kidCursorImg.style.left = `${x}px`;
        kidCursorImg.style.top = `${y}px`;
        kidCursorImg.style.display = "block";
        document.body.classList.add("kid-cursor-active");
        kidCursorActivatedAt = performance.now();
      }
    });
  });

  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!document.body.classList.contains("kid-cursor-active")) return;
      if (performance.now() - kidCursorActivatedAt < 80) return;
      if (e.target.closest('[data-open="win-about"], #aboutBtn')) return;
      clearKidCursor();
    },
    true
  );

  window.addEventListener("mousemove", (e) => {
    if (!document.body.classList.contains("kid-cursor-active") || !kidCursorImg) return;
    kidCursorImg.style.left = `${e.clientX}px`;
    kidCursorImg.style.top = `${e.clientY}px`;
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") clearKidCursor();
  });

  // --- AUDIO ENGINE ---
  const bgAudio = document.getElementById("bg-audio");
  const aboutAudio = document.getElementById("about-audio");
  const musicBtn = document.getElementById("music-toggle");
  const audioStateEl = document.getElementById("audio-state");
  let currentLang = "en";

  function getDict() {
    const i18n = DATA.i18n || {};
    return i18n[currentLang] || i18n.en || {
      toggle: "EN | DE",
      audioOff: "AUDIO: OFF",
      audioOn: "AUDIO: ON",
      audioAbout: "AUDIO: ABOUT",
      download: "Download PDF",
      ready: "Ready",
      labels: {}
    };
  }

  function setAudioStateLabel(mode) {
    const dict = getDict();
    if (!audioStateEl) return;
    if (mode === "about") audioStateEl.textContent = dict.audioAbout;
    else if (mode === "on") audioStateEl.textContent = dict.audioOn;
    else audioStateEl.textContent = dict.audioOff;
  }

  function stopOtherAudio(except) {
    if (except !== "bg" && bgAudio) {
      bgAudio.pause();
      if (musicBtn) musicBtn.textContent = "Play track";
    }
    if (except !== "about" && aboutAudio) {
      aboutAudio.pause();
      aboutAudio.currentTime = 0;
    }
    if (except !== "deck") {
      pauseDeck();
    }
    if (except !== "clips") {
      muteAllClipVideos();
    }
  }

  if (musicBtn && bgAudio) {
    musicBtn.addEventListener("click", () => {
      if (bgAudio.paused) {
        stopOtherAudio("bg");
        bgAudio.play().catch(() => {});
        musicBtn.textContent = "Pause track";
        setAudioStateLabel("on");
      } else {
        bgAudio.pause();
        musicBtn.textContent = "Play track";
        setAudioStateLabel("off");
      }
    });
  }

  const aboutAudioBtn = document.getElementById("about-audio-toggle");
  if (aboutAudioBtn && aboutAudio) {
    aboutAudioBtn.addEventListener("click", () => {
      if (!aboutAudio.paused) {
        aboutAudio.pause();
        setAudioStateLabel("off");
      } else {
        stopOtherAudio("about");
        aboutAudio.play().catch(() => {});
        setAudioStateLabel("about");
      }
    });
    aboutAudio.addEventListener("ended", () => setAudioStateLabel("off"));
  }

  // --- DECK ENGINE (.fut-deck / .deck-tab / .fut-row) ---
  const deckEl = document.querySelector(".fut-deck");
  const deckAudio = document.getElementById("wa-audio") || document.getElementById("deck-audio");
  const deckTitle = document.getElementById("wa-title") || deckEl?.querySelector(".fut-track");
  const deckMeta = document.getElementById("wa-meta") || deckEl?.querySelector(".fut-meta");
  const deckTime = document.getElementById("wa-time") || deckEl?.querySelector(".fut-time");
  const deckCover = document.getElementById("wa-cover") || deckEl?.querySelector(".fut-cover img");
  const deckList = document.getElementById("wa-playlist") || deckEl?.querySelector(".fut-list");
  const deckSeek = document.getElementById("wa-seek") || deckEl?.querySelector(".fut-seek");
  const deckVol = deckEl?.querySelector(".fut-vol");
  const deckStatus = deckEl?.querySelector(".fut-status");

  const deckSets = DATA.deckSets || { picks: [], scTracks: [], scSets: [], vault: [] };
  let activeDeckTab = "picks";
  let activeTrackIdx = 0;

  function getPlaylist() {
    if (activeDeckTab === "scTracks") return deckSets.scTracks || [];
    if (activeDeckTab === "scSets") return deckSets.scSets || [];
    if (activeDeckTab === "vault") return deckSets.vault || [];
    return deckSets.picks || [];
  }

  function applyDeckSkin() {
    if (!deckEl) return;
    deckEl.classList.remove("sc-mode", "vault-mode");
    if (activeDeckTab === "scTracks" || activeDeckTab === "scSets") {
      deckEl.classList.add("sc-mode");
    } else if (activeDeckTab === "vault") {
      deckEl.classList.add("vault-mode");
    }
  }

  function pauseDeck() {
    if (deckAudio) deckAudio.pause();
    if (deckEl) deckEl.classList.remove("playing");
    if (deckStatus) deckStatus.textContent = "PAUSED";
  }

  function renderPlaylist() {
    if (!deckList) return;
    const list = getPlaylist();
    deckList.innerHTML = "";
    list.forEach((t, idx) => {
      const row = document.createElement("div");
      row.className = `fut-row${idx === activeTrackIdx ? " active" : ""}`;
      row.innerHTML = `<span>${escapeHtml(t.title)}</span><span>${escapeHtml(t.len || "")}</span>`;
      row.addEventListener("click", () => loadTrack(idx, true));
      deckList.appendChild(row);
    });
  }

  function loadTrack(idx, autoplay = false) {
    const list = getPlaylist();
    if (!list.length) return;
    activeTrackIdx = ((idx % list.length) + list.length) % list.length;
    const t = list[activeTrackIdx];
    if (deckTitle) deckTitle.textContent = t.title || "";
    if (deckMeta) deckMeta.textContent = t.meta || "";
    if (deckCover && t.cover) deckCover.src = t.cover;
    if (deckAudio) {
      deckAudio.src = t.src;
      if (autoplay) {
        stopOtherAudio("deck");
        deckAudio.play().catch(() => {});
        if (deckEl) deckEl.classList.add("playing");
        if (deckStatus) deckStatus.textContent = "PLAYING";
        setAudioStateLabel("on");
      }
    }
    renderPlaylist();
  }

  document.querySelectorAll(".deck-tab, .wa-mode-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeDeckTab =
        tab.getAttribute("data-deck-tab") ||
        tab.getAttribute("data-tab") ||
        "picks";
      activeTrackIdx = 0;
      document
        .querySelectorAll(".deck-tab, .wa-mode-tab")
        .forEach((t) => t.classList.toggle("active", t === tab));
      applyDeckSkin();
      renderPlaylist();
      loadTrack(0, false);
    });
  });

  const collapseBtn = deckEl?.querySelector(".fut-collapse-btn");
  if (collapseBtn && deckEl) {
    collapseBtn.addEventListener("click", () => deckEl.classList.toggle("collapsed"));
  }

  const playBtn = document.getElementById("wa-play") || deckEl?.querySelector('[data-cmd="play"]');
  const pauseBtn = document.getElementById("wa-pause") || deckEl?.querySelector('[data-cmd="pause"]');
  const stopBtn = document.getElementById("wa-stop") || deckEl?.querySelector('[data-cmd="stop"]');
  const prevBtn = document.getElementById("wa-prev") || deckEl?.querySelector('[data-cmd="prev"]');
  const nextBtn = document.getElementById("wa-next") || deckEl?.querySelector('[data-cmd="next"]');

  if (playBtn) playBtn.addEventListener("click", () => loadTrack(activeTrackIdx, true));
  if (pauseBtn) pauseBtn.addEventListener("click", () => { pauseDeck(); setAudioStateLabel("off"); });
  if (stopBtn) {
    stopBtn.addEventListener("click", () => {
      pauseDeck();
      if (deckAudio) deckAudio.currentTime = 0;
      if (deckSeek) deckSeek.value = "0";
      setAudioStateLabel("off");
    });
  }
  if (prevBtn) prevBtn.addEventListener("click", () => loadTrack(activeTrackIdx - 1, true));
  if (nextBtn) nextBtn.addEventListener("click", () => loadTrack(activeTrackIdx + 1, true));

  if (deckAudio) {
    deckAudio.addEventListener("timeupdate", () => {
      if (!deckAudio.duration) return;
      if (deckSeek) deckSeek.value = String((deckAudio.currentTime / deckAudio.duration) * 100);
      if (deckTime) deckTime.textContent = `${fmtTime(deckAudio.currentTime)} / ${fmtTime(deckAudio.duration)}`;
    });
    deckAudio.addEventListener("ended", () => loadTrack(activeTrackIdx + 1, true));
  }
  if (deckSeek && deckAudio) {
    deckSeek.addEventListener("input", () => {
      if (!deckAudio.duration) return;
      deckAudio.currentTime = (Number(deckSeek.value) / 100) * deckAudio.duration;
    });
  }
  if (deckVol && deckAudio) {
    deckVol.addEventListener("input", () => {
      deckAudio.volume = Math.min(1, Math.max(0, Number(deckVol.value)));
    });
  }

  applyDeckSkin();
  renderPlaylist();
  loadTrack(0, false);

  // --- 2-CHANNEL FLOATING CLIPS (.saver-layer / .saver-box / .work-layer) ---
  const artistLayer = document.getElementById("clip-layer") || document.querySelector(".saver-layer:not(.work-layer)");
  const workLayer = document.getElementById("work-clip-layer") || document.querySelector(".saver-layer.work-layer");
  const saverMuteBtn = document.getElementById("saver-mute");
  const saverCloseBtn = document.getElementById("saver-close");
  const workClipsCloseBtn = document.getElementById("work-clips-close");

  let artistBoxes = [];
  let workBoxes = [];
  let artistRaf = null;
  let activeWorkGroup = null;

  const FALLBACK_GIG_CLIPS = [
    { title: "GIG 01", type: "video", sources: ["gig1.MP4", "gig1.mp4"], stamp: "BERLIN" },
    { title: "GIG 02", type: "video", sources: ["gig2.MP4", "gig2.mp4"], stamp: "BERLIN" },
    { title: "GIG 03", type: "video", sources: ["gig3.MOV", "gig3.mov"], stamp: "BERLIN" },
    { title: "GIG 04", type: "video", sources: ["gig4.MOV", "gig4.mov"], stamp: "BERLIN" },
    { title: "GIG 05", type: "video", sources: ["gig5.mp4"], stamp: "BERLIN" },
    { title: "GIG 06", type: "video", sources: ["gig6.mp4"], stamp: "BERLIN" }
  ];

  function muteAllClipVideos() {
    [...artistBoxes, ...workBoxes].forEach((b) => {
      if (b.video) b.video.muted = true;
      b.el.classList.remove("is-audible");
    });
  }

  function buildSaverBox(clip, opts = {}) {
    const el = document.createElement("div");
    el.className = `saver-box${opts.isWork ? " work-clip" : ""}`;

    const bar = document.createElement("div");
    bar.className = "saver-bar";
    bar.innerHTML = `<span>${escapeHtml(clip.title || "CLIP")}</span>`;
    const closeBtn = document.createElement("button");
    closeBtn.className = "saver-close";
    closeBtn.type = "button";
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      el.style.display = "none";
      const v = el.querySelector("video");
      if (v) v.muted = true;
    });
    bar.appendChild(closeBtn);
    el.appendChild(bar);

    const screen = document.createElement("div");
    screen.className = "saver-screen";

    let video = null;
    if (clip.type === "image") {
      const img = document.createElement("img");
      img.alt = clip.title || "Clip";
      let idx = 0;
      const sources = clip.sources || [];
      const tryImg = () => {
        if (idx >= sources.length) {
          screen.innerHTML += `<div class="saver-fallback visible"><strong>MISSING</strong>${escapeHtml(sources[0] || "image")}</div>`;
          img.remove();
          return;
        }
        img.src = sources[idx++];
      };
      img.addEventListener("error", tryImg);
      tryImg();
      screen.appendChild(img);
    } else {
      video = document.createElement("video");
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "none";
      let idx = 0;
      const sources = clip.sources || [];
      const tryVid = () => {
        if (idx >= sources.length) {
          screen.innerHTML += `<div class="saver-fallback visible"><strong>MISSING</strong>${escapeHtml(sources[0] || "video")}</div>`;
          video.remove();
          video = null;
          return;
        }
        video.src = sources[idx++];
        video.load();
      };
      video.addEventListener("error", tryVid);
      tryVid();
      video.play().catch(() => {});
      screen.appendChild(video);
    }

    screen.innerHTML += `<div class="saver-scanlines"></div>`;
    if (clip.stamp) {
      screen.innerHTML += `<div class="saver-stamp">${escapeHtml(clip.stamp)}</div>`;
    }
    el.appendChild(screen);

    let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0, moved = false;
    bar.addEventListener("mousedown", (e) => {
      if (e.target === closeBtn) return;
      dragging = true;
      moved = false;
      zTop += 1;
      el.style.zIndex = String(zTop);
      const r = el.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top;
      e.preventDefault();
    });
    document.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      moved = true;
      const nx = ox + (e.clientX - sx);
      const ny = oy + (e.clientY - sy);
      el.style.left = `${nx}px`;
      el.style.top = `${ny}px`;
      const rec = [...artistBoxes, ...workBoxes].find((b) => b.el === el);
      if (rec) { rec.x = nx; rec.y = ny; }
    });
    document.addEventListener("mouseup", () => { dragging = false; });

    if (video) {
      el.addEventListener("click", () => {
        if (moved) return;
        const willUnmute = video.muted;
        muteAllClipVideos();
        if (willUnmute) {
          stopOtherAudio("clips");
          video.muted = false;
          el.classList.add("is-audible");
          if (saverMuteBtn) saverMuteBtn.textContent = "Mute Clips";
        }
      });
    }

    return {
      el,
      video,
      x: 0,
      y: 0,
      vx: (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.35),
      vy: (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.3)
    };
  }

  function stepArtistClips() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    artistBoxes.forEach((b) => {
      if (b.el.style.display === "none") return;
      const rect = b.el.getBoundingClientRect();
      const bw = rect.width || 224;
      const bh = rect.height || 160;
      b.x += b.vx;
      b.y += b.vy;
      if (b.x <= 6) { b.x = 6; b.vx = Math.abs(b.vx); }
      if (b.x + bw >= w - 6) { b.x = w - bw - 6; b.vx = -Math.abs(b.vx); }
      if (b.y <= 40) { b.y = 40; b.vy = Math.abs(b.vy); }
      if (b.y + bh >= h - 42) { b.y = h - bh - 42; b.vy = -Math.abs(b.vy); }
      b.el.style.left = `${b.x}px`;
      b.el.style.top = `${b.y}px`;
    });
    artistRaf = requestAnimationFrame(stepArtistClips);
  }

  function startArtistClips() {
    if (!artistLayer || currentMode === "work") return;
    stopArtistClips();
    const clips = (DATA.floatingClips && DATA.floatingClips.artist) || FALLBACK_GIG_CLIPS;
    artistLayer.innerHTML = "";
    artistLayer.classList.remove("off", "hidden");
    artistLayer.style.setProperty("display", "block", "important");
    artistBoxes = clips.map((clip, i) => {
      const rec = buildSaverBox(clip, { isWork: false });
      const cols = Math.max(1, Math.floor((window.innerWidth - 260) / 250));
      rec.x = 24 + (i % cols) * 250;
      rec.y = 64 + Math.floor(i / cols) * 195;
      rec.el.style.left = `${rec.x}px`;
      rec.el.style.top = `${rec.y}px`;
      artistLayer.appendChild(rec.el);
      return rec;
    });
    artistRaf = requestAnimationFrame(stepArtistClips);
  }

  function stopArtistClips() {
    if (artistRaf) { cancelAnimationFrame(artistRaf); artistRaf = null; }
    artistBoxes.forEach((b) => { if (b.video) b.video.muted = true; });
    artistBoxes = [];
    if (artistLayer) {
      artistLayer.innerHTML = "";
      artistLayer.classList.add("off");
    }
  }

  function closeWorkClips() {
    activeWorkGroup = null;
    workBoxes.forEach((b) => { if (b.video) b.video.muted = true; });
    workBoxes = [];
    if (workLayer) {
      workLayer.innerHTML = "";
      workLayer.classList.add("off");
    }
    if (workClipsCloseBtn) workClipsCloseBtn.style.display = "none";
  }

  function openWorkClips(groupKey) {
    if (!workLayer) return;
    if (activeWorkGroup === groupKey && workBoxes.length) {
      closeWorkClips();
      return;
    }
    closeWorkClips();
    activeWorkGroup = groupKey;
    const clips = (DATA.floatingClips && DATA.floatingClips[groupKey]) || FALLBACK_GIG_CLIPS;
    workLayer.classList.remove("off", "hidden");
    workLayer.style.setProperty("display", "block", "important");
    if (workClipsCloseBtn) workClipsCloseBtn.style.display = "inline-flex";

    workBoxes = clips.map((clip, i) => {
      const rec = buildSaverBox(clip, { isWork: true });
      const onRight = i % 2 === 1;
      rec.x = onRight ? Math.max(16, window.innerWidth - 276) : 16;
      rec.y = 64 + Math.floor(i / 2) * 208;
      rec.el.style.left = `${rec.x}px`;
      rec.el.style.top = `${rec.y}px`;
      workLayer.appendChild(rec.el);
      return rec;
    });
  }

  function openGigClipsFallback() {
    const layer = workLayer || artistLayer;
    if (!layer) return;
    const raw =
      (DATA.floatingClips && (DATA.floatingClips.gigs || DATA.floatingClips.artist)) ||
      FALLBACK_GIG_CLIPS;
    const clips = raw.length ? raw : FALLBACK_GIG_CLIPS;

    if (layer === workLayer && workBoxes.length && activeWorkGroup === "gigs") {
      closeWorkClips();
      return;
    }
    if (layer === workLayer) activeWorkGroup = "gigs";

    layer.classList.remove("off", "hidden");
    layer.style.setProperty("display", "block", "important");
    layer.innerHTML = "";
    workBoxes = [];

    clips.slice(0, 6).forEach((clip, i) => {
      const rec = buildSaverBox(clip, { isWork: layer === workLayer });
      const col = i % 2;
      const row = Math.floor(i / 2);
      rec.x = col === 0 ? 18 : Math.max(18, window.innerWidth - 278);
      rec.y = 64 + row * 195;
      rec.el.style.left = `${rec.x}px`;
      rec.el.style.top = `${rec.y}px`;
      layer.appendChild(rec.el);
      workBoxes.push(rec);
    });
  }

  if (saverMuteBtn) {
    saverMuteBtn.addEventListener("click", () => {
      const anyAudible = artistBoxes.some((b) => b.video && !b.video.muted);
      if (anyAudible) {
        muteAllClipVideos();
        saverMuteBtn.textContent = "Unmute Clips";
      } else {
        const first = artistBoxes.find((b) => b.video && b.el.style.display !== "none");
        if (first && first.video) {
          stopOtherAudio("clips");
          first.video.muted = false;
          first.el.classList.add("is-audible");
          saverMuteBtn.textContent = "Mute Clips";
        }
      }
    });
  }
  if (saverCloseBtn) saverCloseBtn.addEventListener("click", stopArtistClips);
  if (workClipsCloseBtn) workClipsCloseBtn.addEventListener("click", closeWorkClips);

  const openSaverBtn = document.getElementById("open-saver");
  if (openSaverBtn) openSaverBtn.addEventListener("click", startArtistClips);

  // --- WORK DOSSIER RENDERER & TABS ---
  function renderWorkDossier() {
    const container = document.getElementById("work-dossier-body");
    if (container) {
      const cases = DATA.workCases || [];
      const partners = DATA.partners || [];

      const partnerHtml = partners.length
        ? `<div class="partner-strip"><strong>Partners:</strong>${partners
            .map(
              (p) =>
                `<a class="partner-link" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.label)} ↗</a>`
            )
            .join("")}</div>`
        : "";

      const cardsHtml = cases
        .map((c) => {
          const tags = (c.tags || [])
            .map((t) => `<span class="case-tag">${escapeHtml(t)}</span>`)
            .join("");
          const links = (c.links || [])
            .map(
              (l) =>
                `<a class="btn" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)}</a>`
            )
            .join("");
          const clipBtn = c.clipGroup
            ? `<button type="button" class="btn btn-primary" data-clip-group="${escapeHtml(c.clipGroup)}">${escapeHtml(c.clipBtnLabel || "▶ Clips")}</button>`
            : "";
          return `
            <details class="case-card"${c.openByDefault ? " open" : ""}>
              <summary class="case-summary">
                <div>
                  <div class="case-num">${escapeHtml(c.num || "")} · ${escapeHtml(c.venue || "")}</div>
                  <div class="case-title">${escapeHtml(c.title || "")}</div>
                  <div class="case-tags">${tags}</div>
                </div>
                <span class="case-toggle-hint">DETAILS</span>
              </summary>
              <div class="case-details">
                <div class="case-details-grid">
                  <div class="case-detail-box">
                    <div class="case-detail-label">${escapeHtml(c.ownedLabel || "Scope")}</div>
                    <div>${escapeHtml(c.ownedText || "")}</div>
                  </div>
                  <div class="case-detail-box">
                    <div class="case-detail-label">${escapeHtml(c.collabLabel || "Details")}</div>
                    <div>${escapeHtml(c.collabText || "")}</div>
                  </div>
                </div>
                <div class="case-actions">${clipBtn}${links}</div>
              </div>
            </details>
          `;
        })
        .join("");

      container.innerHTML = `${partnerHtml}<div class="case-list">${cardsHtml}</div>`;
      container.querySelectorAll("[data-clip-group]").forEach((btn) => {
        btn.addEventListener("click", () => openWorkClips(btn.getAttribute("data-clip-group")));
      });
    }

    const capEl =
      document.getElementById("work-capabilities-body") ||
      document.querySelector('[data-work-panel="capabilities"]');
    if (capEl && Array.isArray(DATA.workCapabilities)) {
      capEl.innerHTML = `<div class="cap-grid">${DATA.workCapabilities
        .map(
          (col) => `
            <div class="cap-col">
              <h4>${escapeHtml(col.heading)}</h4>
              <ul>${(col.items || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
            </div>`
        )
        .join("")}</div>`;
    }

    const procEl =
      document.getElementById("work-process-body") ||
      document.querySelector('[data-work-panel="process"]');
    if (procEl && Array.isArray(DATA.howIRunANight)) {
      procEl.innerHTML = `<div class="process-grid">${DATA.howIRunANight
        .map(
          (s) => `
            <div class="process-step">
              <div class="process-num">STEP ${escapeHtml(s.step)}</div>
              <h4>${escapeHtml(s.title)}</h4>
              <p>${escapeHtml(s.text)}</p>
            </div>`
        )
        .join("")}</div>`;
    }
  }

  document.querySelectorAll(".work-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-tab") || tab.getAttribute("data-work-tab");
      document.querySelectorAll(".work-tab").forEach((t) => t.classList.toggle("active", t === tab));
      if (target) {
        document.querySelectorAll(".work-panel").forEach((p) => {
          p.classList.toggle("active", p.id === target || p.getAttribute("data-panel") === target);
        });
      }
    });
  });

  // --- EN / DE TOGGLE ---
  const langBtn = document.getElementById("lang-toggle");
  function applyLang(lang) {
    currentLang = lang === "de" ? "de" : "en";
    const dict = getDict();
    if (langBtn) langBtn.textContent = dict.toggle;
    const dl = document.getElementById("resume-download");
    if (dl) dl.textContent = dict.download;
    const st = document.getElementById("status-text");
    if (st) st.textContent = dict.ready;
    Object.entries(dict.labels || {}).forEach(([winId, text]) => {
      const el = document.querySelector(`[data-i18n-win="${winId}"]`);
      if (el) el.textContent = text;
    });
    if (aboutAudio && !aboutAudio.paused) setAudioStateLabel("about");
    else if ((bgAudio && !bgAudio.paused) || (deckAudio && !deckAudio.paused)) {
      setAudioStateLabel("on");
    } else {
      setAudioStateLabel("off");
    }
  }
  if (langBtn) {
    langBtn.addEventListener("click", () => applyLang(currentLang === "en" ? "de" : "en"));
  }

  // --- INITIAL BOOT ---
  const aboutBody = document.querySelector("#win-about .desc-plain, #win-about .body");
  if (aboutBody && Array.isArray(DATA.aboutBio)) {
    const bioHtml = DATA.aboutBio.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
    const target = aboutBody.classList.contains("desc-plain")
      ? aboutBody
      : aboutBody.querySelector(".desc-plain") || aboutBody;
    target.innerHTML = bioHtml;
  }

  applyModeUI();
  applyLang("en");
  if (currentMode === "work") {
    renderWorkDossier();
    openWin("win-work");
  }
})();
