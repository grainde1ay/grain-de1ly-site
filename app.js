/* =========================================================================
   GRAIN DE1AY / ABHIMANYU SINGH — APP CONTROLLER (app.js)
   ========================================================================= */
(() => {
  const DATA = window.SITE_DATA || {};

  // --- MODE / HASH ROUTING (#work vs #artist) ---
  let currentMode = location.hash === "#work" ? "work" : "artist";

  const modePill = document.getElementById("mode-pill");
  const modePillLabel = document.getElementById("mode-pill-label");
  const modeTaskBtn = document.getElementById("mode-task-btn");
  const modeSubtext = document.getElementById("mode-subtext");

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
      modeTaskBtn.title = isWork
        ? "Switch to Artist Mode (Grain De1ay)"
        : "Switch to Work Mode (Production Dossier)";
    }
    if (modeSubtext) {
      modeSubtext.textContent = isWork
        ? "Production & Ops Dossier · Berlin"
        : "Grain De1ay · Underground Techno";
    }
  }

  function setMode(nextMode, opts = {}) {
    currentMode = nextMode === "work" ? "work" : "artist";
    applyModeUI();
    if (!opts.skipHash) {
      const targetHash = currentMode === "work" ? "#work" : "#artist";
      if (location.hash !== targetHash) {
        history.replaceState(null, "", targetHash);
      }
    }
    if (currentMode === "work") {
      stopArtistClips();
      const winMain = document.getElementById("win-main");
      if (winMain) winMain.style.display = "none";
      openWin("win-work");
      renderWorkDossier();
    } else {
      closeWorkClips();
      const winWork = document.getElementById("win-work");
      if (winWork) winWork.style.display = "none";
      openWin("win-main");
    }
  }

  window.setSiteMode = setMode;

  if (modePill) modePill.addEventListener("click", () => setMode(currentMode === "work" ? "artist" : "work"));
  if (modeTaskBtn) modeTaskBtn.addEventListener("click", () => setMode(currentMode === "work" ? "artist" : "work"));
  window.addEventListener("hashchange", () => {
    if (location.hash === "#work" && currentMode !== "work") setMode("work", { skipHash: true });
    if (location.hash === "#artist" && currentMode !== "artist") setMode("artist", { skipHash: true });
  });

  // --- CLOCK & ZOOM ---
  const clockEl = document.getElementById("clock");
  function tickClock() {
    const now = new Date();
    const berlin = new Intl.DateTimeFormat("de-DE", {
      timeZone: "Europe/Berlin",
      hour: "2-digit",
      minute: "2-digit"
    }).format(now);
    if (clockEl) clockEl.textContent = `${berlin} BER`;
  }
  tickClock();
  setInterval(tickClock, 15000);

  const zoomPop = document.getElementById("zoom-pop");
  const zoomBtn = document.getElementById("zoom-btn");
  const zoomReadout = document.getElementById("zoom-readout");
  let zoomLevel = 1;

  function applyZoom(val) {
    zoomLevel = Math.min(1.25, Math.max(0.85, Number(val.toFixed(2))));
    document.documentElement.style.setProperty("--ui-zoom", String(zoomLevel));
    if (zoomReadout) zoomReadout.textContent = `${Math.round(zoomLevel * 100)}%`;
  }

  if (zoomBtn && zoomPop) {
    zoomBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      zoomPop.classList.toggle("open");
    });
    document.addEventListener("click", (e) => {
      if (!zoomPop.contains(e.target) && e.target !== zoomBtn) zoomPop.classList.remove("open");
    });
  }
  document.querySelectorAll("[data-zoom]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const act = btn.getAttribute("data-zoom");
      if (act === "in") applyZoom(zoomLevel + 0.05);
      else if (act === "out") applyZoom(zoomLevel - 0.05);
      else applyZoom(1);
    });
  });

  // --- WINDOW MANAGER ---
  let zTop = 40;
  const wins = Array.from(document.querySelectorAll(".xp-win"));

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
    if (id !== "win-work" && currentMode === "work") {
      setMode("artist");
    }
    win.style.display = "flex";
    bringToFront(win);
    if (id === "win-work") renderWorkDossier();
  }

  function closeWin(id) {
    const win = document.getElementById(id);
    if (!win) return;
    win.style.display = "none";
    if (id === "win-work") closeWorkClips();
  }

  wins.forEach((win) => {
    win.addEventListener("mousedown", () => bringToFront(win));
    const closeBtn = win.querySelector("[data-close]");
    if (closeBtn) {
      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const targetId = closeBtn.getAttribute("data-close");
        if (targetId === "win-resume") triggerResumeClose();
        else closeWin(targetId);
      });
    }
    const bar = win.querySelector(".xp-titlebar");
    if (!bar) return;
    let dragging = false;
    let startX = 0, startY = 0, origX = 0, origY = 0;

    bar.addEventListener("mousedown", (e) => {
      if (e.target.closest("button") || window.innerWidth <= 720) return;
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
  });

  // Desktop icons & Start menu
  document.querySelectorAll("[data-open]").forEach((el) => {
    el.addEventListener("click", () => {
      const id = el.getAttribute("data-open");
      if (id === "win-work") setMode("work");
      else openWin(id);
      if (startMenu) startMenu.classList.remove("open");
    });
  });

  const startBtn = document.getElementById("start-btn");
  const startMenu = document.getElementById("start-menu");
  if (startBtn && startMenu) {
    startBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      startMenu.classList.toggle("open");
    });
    document.addEventListener("click", (e) => {
      if (!startMenu.contains(e.target) && e.target !== startBtn) startMenu.classList.remove("open");
    });
  }

  // --- AUDIO ENGINE & ABOUT ME STICKER BURST ---
  const audio = document.getElementById("bg-audio");
  const aboutAudio = document.getElementById("about-audio");
  const musicBtn = document.getElementById("music-toggle");
  const state = document.getElementById("audio-state");
  const aboutSticker = document.getElementById("about-sticker");
  const aboutBurst = document.getElementById("about-burst");
  let currentLang = "en";
  let aboutBurstTimer = null;

  function setAudioStateLabel(mode) {
    const dict = (DATA.i18n && DATA.i18n[currentLang]) || DATA.i18n.en;
    if (!state) return;
    if (mode === "about") state.textContent = dict.audioAbout;
    else if (mode === "on") state.textContent = dict.audioOn;
    else state.textContent = dict.audioOff;
  }

  function stopAboutAudio(resetUI = true) {
    if (aboutAudio) {
      aboutAudio.pause();
      aboutAudio.currentTime = 0;
    }
    if (aboutBurstTimer) {
      clearTimeout(aboutBurstTimer);
      aboutBurstTimer = null;
    }
    if (aboutSticker) aboutSticker.classList.remove("is-playing");
    if (aboutBurst) aboutBurst.classList.remove("show");
    if (resetUI) {
      setAudioStateLabel(audio && !audio.paused ? "on" : "off");
    }
  }

  if (musicBtn && audio) {
    musicBtn.addEventListener("click", () => {
      if (audio.paused) {
        stopAboutAudio(false);
        pauseWinamp();
        muteAllClipVideos();
        audio.play().catch(() => {});
        musicBtn.textContent = "Pause track";
        setAudioStateLabel("on");
      } else {
        audio.pause();
        musicBtn.textContent = "Play track";
        setAudioStateLabel("off");
      }
    });
  }

  if (aboutSticker && aboutAudio) {
    aboutSticker.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!aboutAudio.paused) {
        stopAboutAudio(true);
        return;
      }
      if (audio && !audio.paused) {
        audio.pause();
        if (musicBtn) musicBtn.textContent = "Play track";
      }
      pauseWinamp();
      muteAllClipVideos();
      aboutAudio.currentTime = 0;
      aboutAudio.play().catch(() => {});
      aboutSticker.classList.add("is-playing");
      if (aboutBurst) aboutBurst.classList.add("show");
      setAudioStateLabel("about");
      aboutBurstTimer = setTimeout(() => {
        if (aboutBurst) aboutBurst.classList.remove("show");
      }, 10000);
    });
    aboutAudio.addEventListener("ended", () => stopAboutAudio(true));
  }

  // --- EN / DE TOGGLE ---
  const langBtn = document.getElementById("lang-toggle");
  function applyLang(lang) {
    currentLang = lang === "de" ? "de" : "en";
    const dict = (DATA.i18n && DATA.i18n[currentLang]) || DATA.i18n.en;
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
    else if (audio && !audio.paused) setAudioStateLabel("on");
    else setAudioStateLabel("off");
  }
  if (langBtn) {
    langBtn.addEventListener("click", () => applyLang(currentLang === "en" ? "de" : "en"));
  }

  // --- SAMURAI JACK RESUME CLOSE (ARTIST MODE) / CLEAN CLOSE (WORK MODE) ---
  const slashOverlay = document.getElementById("slash-overlay");
  const slashSfx = document.getElementById("slash-sfx");
  let resumeClosing = false;

  function triggerResumeClose() {
    if (currentMode === "work") {
      closeWin("win-resume");
      return;
    }
    if (resumeClosing) return;
    resumeClosing = true;
    const win = document.getElementById("win-resume");
    if (slashSfx) {
      try { slashSfx.currentTime = 0; slashSfx.play().catch(() => {}); } catch (_) {}
    }
    if (slashOverlay) {
      slashOverlay.classList.remove("active");
      void slashOverlay.offsetWidth;
      slashOverlay.classList.add("active");
    }
    setTimeout(() => {
      if (win) {
        win.classList.add("is-splitting");
        setTimeout(() => {
          win.style.display = "none";
          win.classList.remove("is-splitting");
          resumeClosing = false;
        }, 660);
      } else {
        resumeClosing = false;
      }
    }, 110);
  }

  // --- 3-MODE WINAMP DECK (PICKS / SOUNDCLOUD / VAULT SETS) ---
  const waAudio = document.getElementById("wa-audio");
  const waTitle = document.getElementById("wa-title");
  const waMeta = document.getElementById("wa-meta");
  const waTime = document.getElementById("wa-time");
  const waCover = document.getElementById("wa-cover");
  const waList = document.getElementById("wa-playlist");
  const waSeek = document.getElementById("wa-seek");
  const waPlayBtn = document.getElementById("wa-play");
  const waPauseBtn = document.getElementById("wa-pause");
  const waStopBtn = document.getElementById("wa-stop");
  const waPrevBtn = document.getElementById("wa-prev");
  const waNextBtn = document.getElementById("wa-next");

  const deckSets = DATA.deckSets || { picks: [], scTracks: [], scSets: [], vault: [] };
  let activeDeckTab = "picks";
  let activeTrackIdx = 0;

  function getActivePlaylist() {
    if (activeDeckTab === "scTracks") return deckSets.scTracks || [];
    if (activeDeckTab === "scSets") return deckSets.scSets || [];
    if (activeDeckTab === "vault") return deckSets.vault || [];
    return deckSets.picks || [];
  }

  function pauseWinamp() {
    if (waAudio) waAudio.pause();
    if (waCover) waCover.classList.remove("is-spinning");
  }

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "00:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function renderDeckPlaylist() {
    const list = getActivePlaylist();
    if (!waList) return;
    waList.innerHTML = "";
    list.forEach((track, idx) => {
      const row = document.createElement("div");
      row.className = `wa-track${idx === activeTrackIdx ? " is-active" : ""}`;
      row.innerHTML = `<span>${track.title}</span><span>${track.len || ""}</span>`;
      row.addEventListener("click", () => loadDeckTrack(idx, true));
      waList.appendChild(row);
    });
  }

  function loadDeckTrack(idx, autoplay = false) {
    const list = getActivePlaylist();
    if (!list.length) return;
    activeTrackIdx = ((idx % list.length) + list.length) % list.length;
    const t = list[activeTrackIdx];
    if (waTitle) waTitle.textContent = t.title;
    if (waMeta) waMeta.textContent = t.meta || "";
    if (waCover && t.cover) waCover.src = t.cover;
    if (waAudio) {
      waAudio.src = t.src;
      if (autoplay) {
        stopAboutAudio(false);
        if (audio) { audio.pause(); if (musicBtn) musicBtn.textContent = "Play track"; }
        muteAllClipVideos();
        waAudio.play().catch(() => {});
        if (waCover) waCover.classList.add("is-spinning");
        setAudioStateLabel("on");
      }
    }
    renderDeckPlaylist();
  }

  document.querySelectorAll(".wa-mode-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeDeckTab = tab.getAttribute("data-deck-tab") || "picks";
      activeTrackIdx = 0;
      document.querySelectorAll(".wa-mode-tab").forEach((t) => t.classList.toggle("is-active", t === tab));
      renderDeckPlaylist();
      loadDeckTrack(0, false);
    });
  });

  if (waPlayBtn) waPlayBtn.addEventListener("click", () => loadDeckTrack(activeTrackIdx, true));
  if (waPauseBtn) waPauseBtn.addEventListener("click", () => { pauseWinamp(); setAudioStateLabel("off"); });
  if (waStopBtn) waStopBtn.addEventListener("click", () => {
    pauseWinamp();
    if (waAudio) waAudio.currentTime = 0;
    if (waSeek) waSeek.value = "0";
    setAudioStateLabel("off");
  });
  if (waPrevBtn) waPrevBtn.addEventListener("click", () => loadDeckTrack(activeTrackIdx - 1, true));
  if (waNextBtn) waNextBtn.addEventListener("click", () => loadDeckTrack(activeTrackIdx + 1, true));

  if (waAudio) {
    waAudio.addEventListener("timeupdate", () => {
      if (!waAudio.duration) return;
      if (waSeek) waSeek.value = String((waAudio.currentTime / waAudio.duration) * 100);
      if (waTime) waTime.textContent = `${fmtTime(waAudio.currentTime)} / ${fmtTime(waAudio.duration)}`;
    });
    waAudio.addEventListener("ended", () => loadDeckTrack(activeTrackIdx + 1, true));
  }
  if (waSeek && waAudio) {
    waSeek.addEventListener("input", () => {
      if (!waAudio.duration) return;
      waAudio.currentTime = (Number(waSeek.value) / 100) * waAudio.duration;
    });
  }

  // SoundCloud Stories modal & local/Formspree comments
  const scStoryBtn = document.getElementById("open-sc-story");
  const scStoryModal = document.getElementById("sc-story-modal");
  const scStoryClose = document.getElementById("close-sc-story");
  const scStoryBody = document.getElementById("sc-story-body");
  const scCommentForm = document.getElementById("sc-comment-form");
  const scCommentInput = document.getElementById("sc-comment-input");
  const scCommentList = document.getElementById("sc-comment-list");
  let scStoryTab = "tracks";

  function renderScComments() {
    if (!scCommentList) return;
    let items = [];
    try { items = JSON.parse(localStorage.getItem("grain_sc_comments_v1") || "[]"); } catch (_) {}
    scCommentList.innerHTML = items.length
      ? items.map((c) => `<div class="sc-comment-item">${c}</div>`).join("")
      : `<div class="sc-comment-item" style="opacity:.7">No notes yet — drop one above.</div>`;
  }

  if (scStoryBtn && scStoryModal) {
    scStoryBtn.addEventListener("click", () => {
      scStoryModal.classList.add("open");
      if (scStoryBody) scStoryBody.textContent = (DATA.scDescriptions && DATA.scDescriptions[scStoryTab]) || "";
      renderScComments();
    });
  }
  if (scStoryClose && scStoryModal) {
    scStoryClose.addEventListener("click", () => scStoryModal.classList.remove("open"));
  }
  document.querySelectorAll("[data-sc-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      scStoryTab = btn.getAttribute("data-sc-tab") || "tracks";
      document.querySelectorAll("[data-sc-tab]").forEach((b) => b.classList.toggle("is-active", b === btn));
      if (scStoryBody) scStoryBody.textContent = (DATA.scDescriptions && DATA.scDescriptions[scStoryTab]) || "";
    });
  });
  if (scCommentForm && scCommentInput) {
    scCommentForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const val = scCommentInput.value.trim();
      if (!val) return;
      let items = [];
      try { items = JSON.parse(localStorage.getItem("grain_sc_comments_v1") || "[]"); } catch (_) {}
      items.unshift(val);
      try { localStorage.setItem("grain_sc_comments_v1", JSON.stringify(items.slice(0, 30))); } catch (_) {}
      scCommentInput.value = "";
      renderScComments();

      if (DATA.formspreeEndpoint) {
        fetch(DATA.formspreeEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ comment: val, source: "Grain De1ay Winamp Deck" })
        }).catch(() => {});
      }
    });
  }

  renderDeckPlaylist();
  loadDeckTrack(0, false);

  // --- 2-CHANNEL FLOATING CLIPPINGS ENGINE (ARTIST BOUNCING + WORK EDGE CASCADE) ---
  const clipLayer = document.getElementById("clip-layer");
  const workClipLayer = document.getElementById("work-clip-layer");
  const saverMuteBtn = document.getElementById("saver-mute");
  const saverCloseBtn = document.getElementById("saver-close");
  const workClipsCloseBtn = document.getElementById("work-clips-close");

  let artistBoxes = [];
  let workBoxes = [];
  let artistRaf = null;
  let saverMuted = true;
  let activeWorkGroup = null;

  function muteAllClipVideos() {
    [...artistBoxes, ...workBoxes].forEach((b) => {
      if (b.video) b.video.muted = true;
      b.el.classList.remove("is-audible");
    });
  }

  function attachSourceFallback(video, sources, noteText, boxEl) {
    let i = 0;
    const tryNext = () => {
      if (i >= sources.length) {
        const ph = document.createElement("div");
        ph.className = "clip-fallback";
        ph.textContent = noteText || `ADD FILE: ${sources[0] || "clip"}`;
        video.replaceWith(ph);
        if (boxEl) boxEl.dataset.missing = "1";
        return;
      }
      video.src = sources[i++];
      video.load();
      video.play().catch(() => {});
    };
    video.addEventListener("error", tryNext);
    tryNext();
  }

  function buildClipBox(clip, opts = {}) {
    const el = document.createElement("div");
    el.className = `clip-box ${opts.isWork ? "is-work-frame" : ""}`;
    el.style.width = opts.isWork ? "236px" : "224px";

    const bar = document.createElement("div");
    bar.className = "clip-bar";
    bar.innerHTML = `<span>${clip.title}</span>`;
    const closeBtn = document.createElement("button");
    closeBtn.className = "clip-x";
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

    let video = null;
    if (clip.type === "image") {
      const img = document.createElement("img");
      img.alt = clip.title;
      let idx = 0;
      const tryImg = () => {
        if (idx >= clip.sources.length) {
          const ph = document.createElement("div");
          ph.className = "clip-fallback";
          ph.textContent = clip.fallbackNote || `ADD FILE: ${clip.sources[0]}`;
          img.replaceWith(ph);
          return;
        }
        img.src = clip.sources[idx++];
      };
      img.addEventListener("error", tryImg);
      tryImg();
      el.appendChild(img);
    } else {
      video = document.createElement("video");
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "metadata";
      attachSourceFallback(video, clip.sources || [], clip.fallbackNote, el);
      el.appendChild(video);
    }

    const stamp = document.createElement("div");
    stamp.className = "clip-stamp";
    stamp.textContent = clip.stamp || "";
    el.appendChild(stamp);

    // Drag support for both Artist and Work floating boxes
    let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
    bar.addEventListener("mousedown", (e) => {
      if (e.target === closeBtn) return;
      dragging = true;
      zTop += 1;
      el.style.zIndex = String(zTop);
      const r = el.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top;
      e.preventDefault();
    });
    document.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      const nx = ox + (e.clientX - sx);
      const ny = oy + (e.clientY - sy);
      el.style.left = `${nx}px`;
      el.style.top = `${ny}px`;
      const rec = [...artistBoxes, ...workBoxes].find((b) => b.el === el);
      if (rec) { rec.x = nx; rec.y = ny; }
    });
    document.addEventListener("mouseup", () => { dragging = false; });

    // Desktop-only hover-to-unmute (no auto-audio on touch/mobile)
    const isDesktopHover =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches && window.innerWidth > 720;

    if (video && isDesktopHover) {
      el.addEventListener("mouseenter", () => {
        if (el.style.display === "none") return;
        [...artistBoxes, ...workBoxes].forEach((o) => {
          if (o.video && o.video !== video) o.video.muted = true;
          o.el.classList.remove("is-audible");
        });
        pauseWinamp();
        if (audio) { audio.pause(); if (musicBtn) musicBtn.textContent = "Play track"; }
        stopAboutAudio(false);

        saverMuted = false;
        video.muted = false;
        video.volume = 1;
        video.play().catch(() => {});
        el.classList.add("is-audible");
        if (saverMuteBtn) saverMuteBtn.textContent = "Mute All";
        if (state) state.textContent = `AUDIO: ${clip.title}`;
      });

      el.addEventListener("mouseleave", () => {
        video.muted = true;
        el.classList.remove("is-audible");
        if (
          (!audio || audio.paused) &&
          (!waAudio || waAudio.paused) &&
          (!aboutAudio || aboutAudio.paused)
        ) {
          saverMuted = true;
          if (saverMuteBtn) saverMuteBtn.textContent = "Unmute All";
          setAudioStateLabel("off");
        }
      });
    }

    // Click to toggle audio lock (primary on mobile, optional lock on desktop)
    if (video) {
      el.addEventListener("click", (e) => {
        if (e.target === closeBtn) return;
        const willUnmute = video.muted;
        muteAllClipVideos();
        if (willUnmute) {
          pauseWinamp();
          if (audio) { audio.pause(); if (musicBtn) musicBtn.textContent = "Play track"; }
          stopAboutAudio(false);
          video.muted = false;
          video.volume = 1;
          video.play().catch(() => {});
          el.classList.add("is-audible");
          saverMuted = false;
          if (saverMuteBtn) saverMuteBtn.textContent = "Mute All";
          if (state) state.textContent = `AUDIO: ${clip.title}`;
        } else {
          video.muted = true;
          el.classList.remove("is-audible");
          setAudioStateLabel("off");
        }
      });
    }

    return { el, video, x: 0, y: 0, vx: (Math.random() > 0.5 ? 1 : -1) * 0.65, vy: (Math.random() > 0.5 ? 1 : -1) * 0.5 };
  }

  function stepArtistClips() {
    const w = window.innerWidth;
    const h = window.innerHeight - 36;
    artistBoxes.forEach((b) => {
      if (b.el.style.display === "none") return;
      const bw = b.el.offsetWidth || 224;
      const bh = b.el.offsetHeight || 165;
      b.x += b.vx;
      b.y += b.vy;
      if (b.x <= 8) { b.x = 8; b.vx = Math.abs(b.vx); }
      if (b.x + bw >= w - 8) { b.x = w - bw - 8; b.vx = -Math.abs(b.vx); }
      if (b.y <= 42) { b.y = 42; b.vy = Math.abs(b.vy); }
      if (b.y + bh >= h - 8) { b.y = h - bh - 8; b.vy = -Math.abs(b.vy); }
      b.el.style.left = `${b.x}px`;
      b.el.style.top = `${b.y}px`;
    });
    artistRaf = requestAnimationFrame(stepArtistClips);
  }

  function launchArtistClips() {
    if (!clipLayer) return;
    stopArtistClips();
    const clips = (DATA.floatingClips && DATA.floatingClips.artist) || [];
    clipLayer.innerHTML = "";
    clipLayer.classList.add("active");
    saverMuted = true;
    if (saverMuteBtn) saverMuteBtn.textContent = "Unmute All";

    artistBoxes = clips.map((clip, idx) => {
      const rec = buildClipBox(clip, { isWork: false });
      rec.x = 40 + (idx % 3) * 255;
      rec.y = 64 + Math.floor(idx / 3) * 195;
      rec.el.style.left = `${rec.x}px`;
      rec.el.style.top = `${rec.y}px`;
      clipLayer.appendChild(rec.el);
      return rec;
    });
    artistRaf = requestAnimationFrame(stepArtistClips);
  }

  function stopArtistClips() {
    if (artistRaf) { cancelAnimationFrame(artistRaf); artistRaf = null; }
    artistBoxes.forEach((b) => { if (b.video) b.video.muted = true; });
    artistBoxes = [];
    if (clipLayer) { clipLayer.innerHTML = ""; clipLayer.classList.remove("active"); }
    setAudioStateLabel("off");
  }

  function launchWorkClips(group) {
    if (!workClipLayer) return;
    closeWorkClips();
    activeWorkGroup = group;
    const clips = (DATA.floatingClips && DATA.floatingClips[group]) || [];
    workClipLayer.classList.add("active");
    if (workClipsCloseBtn) workClipsCloseBtn.classList.add("show");

    const anchors = [
      { left: 18, top: 84 },
      { left: Math.max(18, window.innerWidth - 262), top: 140 },
      { left: 36, top: Math.max(120, window.innerHeight - 275) }
    ];

    workBoxes = clips.map((clip, idx) => {
      const rec = buildClipBox(clip, { isWork: true });
      const a = anchors[idx % anchors.length];
      rec.x = a.left;
      rec.y = a.top;
      rec.el.style.left = `${rec.x}px`;
      rec.el.style.top = `${rec.y}px`;
      workClipLayer.appendChild(rec.el);
      return rec;
    });
  }

  function closeWorkClips() {
    activeWorkGroup = null;
    workBoxes.forEach((b) => { if (b.video) b.video.muted = true; });
    workBoxes = [];
    if (workClipLayer) { workClipLayer.innerHTML = ""; workClipLayer.classList.remove("active"); }
    if (workClipsCloseBtn) workClipsCloseBtn.classList.remove("show");
  }

  const openSaverBtn = document.getElementById("open-saver");
  if (openSaverBtn) openSaverBtn.addEventListener("click", launchArtistClips);
  if (saverCloseBtn) saverCloseBtn.addEventListener("click", stopArtistClips);
  if (workClipsCloseBtn) workClipsCloseBtn.addEventListener("click", closeWorkClips);

  if (saverMuteBtn) {
    saverMuteBtn.addEventListener("click", () => {
      saverMuted = !saverMuted;
      artistBoxes.forEach((b) => {
        if (b.video) {
          b.video.muted = saverMuted;
          if (!saverMuted) b.video.play().catch(() => {});
        }
        b.el.classList.toggle("is-audible", !saverMuted);
      });
      saverMuteBtn.textContent = saverMuted ? "Unmute All" : "Mute All";
      setAudioStateLabel(saverMuted ? "off" : "on");
    });
  }

  // --- WORK DOSSIER RENDERER (#win-work) ---
  let activeWorkTab = "receipts";

  function renderWorkDossier() {
    const partnerStrip = document.getElementById("work-partner-strip");
    const casesWrap = document.getElementById("work-cases");
    if (partnerStrip && Array.isArray(DATA.partners)) {
      partnerStrip.innerHTML = DATA.partners
        .map((p) => `<a class="work-partner-chip" href="${p.url}" target="_blank" rel="noopener">${p.label} ↗</a>`)
        .join("");
    }
    if (casesWrap && Array.isArray(DATA.workCases)) {
      casesWrap.innerHTML = DATA.workCases
        .map((c, i) => {
          const openCls = c.openByDefault ? " is-open" : "";
          const tagsHtml = (c.tags || []).map((t) => `<span class="work-tag">${t}</span>`).join("");
          const linksHtml = (c.links || [])
            .map((l) => `<a class="work-link-btn" href="${l.url}" target="_blank" rel="noopener">${l.label}</a>`)
            .join("");
          const clipBtnHtml = c.clipGroup
            ? `<button class="work-clip-btn" type="button" data-launch-group="${c.clipGroup}">${c.clipBtnLabel || "Launch Clippings"}</button>`
            : "";
          return `
            <article class="work-case${openCls}" data-case-idx="${i}">
              <button class="work-case-head" type="button">
                <div>
                  <div class="work-case-num">${c.num || ""}</div>
                  <div class="work-case-title">${c.title || ""}</div>
                  <div class="work-case-venue">${c.venue || ""}</div>
                </div>
                <span class="work-case-toggle">${c.openByDefault ? "−" : "+"}</span>
              </button>
              <div class="work-case-body">
                <div class="work-tags">${tagsHtml}</div>
                <div class="work-cols">
                  <div class="work-col"><strong>${c.ownedLabel || "Owned"}:</strong> ${c.ownedText || ""}</div>
                  <div class="work-col"><strong>${c.collabLabel || "Scope"}:</strong> ${c.collabText || ""}</div>
                </div>
                <div class="work-case-actions">${clipBtnHtml}${linksHtml}</div>
              </div>
            </article>
          `;
        })
        .join("");

      casesWrap.querySelectorAll(".work-case-head").forEach((head) => {
        head.addEventListener("click", () => {
          const card = head.closest(".work-case");
          if (!card) return;
          card.classList.toggle("is-open");
          const tog = card.querySelector(".work-case-toggle");
          if (tog) tog.textContent = card.classList.contains("is-open") ? "−" : "+";
        });
      });

      casesWrap.querySelectorAll("[data-launch-group]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const grp = btn.getAttribute("data-launch-group");
          if (grp) launchWorkClips(grp);
        });
      });
    }
  }

  document.querySelectorAll("[data-work-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeWorkTab = tab.getAttribute("data-work-tab") || "receipts";
      document.querySelectorAll("[data-work-tab]").forEach((t) => t.classList.toggle("is-active", t === tab));
      document.querySelectorAll("[data-work-panel]").forEach((p) => {
        p.classList.toggle("is-active", p.getAttribute("data-work-panel") === activeWorkTab);
      });
    });
  });

  const copyWorkBtn = document.getElementById("copy-work-url");
  if (copyWorkBtn) {
    copyWorkBtn.addEventListener("click", async () => {
      const workUrl = `${location.origin}${location.pathname}#work`;
      try { await navigator.clipboard.writeText(workUrl); } catch (_) {}
      const prev = copyWorkBtn.textContent;
      copyWorkBtn.textContent = "Copied #work ✓";
      setTimeout(() => { copyWorkBtn.textContent = prev; }, 1600);
    });
  }

  // --- INITIAL BOOT ---
  applyLang("en");
  setMode(currentMode, { skipHash: true });
})();
