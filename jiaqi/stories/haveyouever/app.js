(() => {
  const story = window.FLYGUY_STORY;
  const pages = story.pages;
  const explainMap = window.FLYGUY_EXPLAIN || {};
  const knownAnim = new Set(window.KNOWN_ANIM_PAGES || []);
  const animProbeCache = new Map();

  // DOM elements
  const mediaSlot = document.getElementById("mediaSlot");
  const bookFrame = document.getElementById("bookFrame");
  const animBadge = document.getElementById("animBadge");
  const chapterTag = document.getElementById("chapterTag");
  const sentencesBox = document.getElementById("sentencesBox");
  const pageIndicator = document.getElementById("pageIndicator");
  const pageCount = document.getElementById("pageCount");
  const progressFill = document.getElementById("progressFill");
  const btnPrev = document.getElementById("btnPrev");
  const btnNext = document.getElementById("btnNext");
  const btnReplay = document.getElementById("btnReplay");
  const playIcon = document.getElementById("playIcon");
  const playLabel = document.getElementById("playLabel");
  const btnWholeStory = document.getElementById("btnWholeStory");
  const wholeIcon = document.getElementById("wholeIcon");
  const wholeLabel = document.getElementById("wholeLabel");
  const btnPagePicker = document.getElementById("btnPagePicker");
  const pickerBackdrop = document.getElementById("pickerBackdrop");
  const btnPickerClose = document.getElementById("btnPickerClose");
  const pickerGrid = document.getElementById("pickerGrid");
  const pageAudio = document.getElementById("pageAudio");
  const fullAudio = document.getElementById("fullAudio");
  const explainAudio = document.getElementById("explainAudio");
  const bookStage = document.getElementById("bookStage");

  // Chinese Explanation overlay controls
  const picturePane = document.getElementById("picturePane");
  const btnExplain = document.getElementById("btnExplain");
  const explainIcon = document.getElementById("explainIcon");
  const explainLabel = document.getElementById("explainLabel");
  const explainLivePill = document.getElementById("explainLivePill");
  const cueZoneTop = document.getElementById("cueZoneTop");
  const cueZoneBottom = document.getElementById("cueZoneBottom");
  const cueOverlay = document.getElementById("cueOverlay");
  const controlsPane = document.querySelector(".controls-pane");
  const allCueZones = [cueZoneTop, cueZoneBottom, cueOverlay].filter(Boolean);

  let currentIndex = 0;
  let wholeMode = false;
  let hasUserGesture = false;
  let renderSeq = 0;

  // Explain overlay state
  let explainActive = false;
  let shownCueMap = new Map();
  let lastCueIdx = -1;
  let explainPollTimer = null;
  let explainEndTimer = null;

  // Read initial page from URL (?page=23 or ?p=p23 or #p23)
  function getInitialIndex() {
    const params = new URLSearchParams(window.location.search);
    const qPage = params.get("page") || params.get("p") || window.location.hash.replace(/^#/, "");
    if (!qPage) return 0;
    const norm = qPage.toLowerCase();
    const byId = pages.findIndex((p) => p.id.toLowerCase() === norm || p.id.toLowerCase() === "p" + norm.padStart(2, "0"));
    if (byId >= 0) return byId;
    const byBook = pages.findIndex((p) => p.bookPage === qPage);
    if (byBook >= 0) return byBook;
    const asNum = parseInt(qPage, 10);
    if (!Number.isNaN(asNum) && asNum >= 0 && asNum < pages.length) return asNum;
    return 0;
  }

  function animUrlFor(page) {
    return "anim/" + page.id + ".mp4";
  }

  async function checkHasAnim(page) {
    if (knownAnim.has(page.id)) return true;
    if (animProbeCache.has(page.id)) return animProbeCache.get(page.id);
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      try {
        const res = await fetch(animUrlFor(page), { method: "HEAD" });
        const ok = res.ok;
        animProbeCache.set(page.id, ok);
        return ok;
      } catch (_) {
        animProbeCache.set(page.id, false);
        return false;
      }
    }
    animProbeCache.set(page.id, false);
    return false;
  }

  function createStillImg(page) {
    const img = document.createElement("img");
    img.className = "page-media";
    img.src = page.image;
    img.alt = "Page " + page.bookPage;
    img.draggable = false;
    return img;
  }

  function createAnimVideo(page) {
    const video = document.createElement("video");
    video.className = "page-media";
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.autoplay = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("loop", "");
    video.setAttribute("autoplay", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.poster = page.image;
    video.src = animUrlFor(page);
    video.addEventListener("error", () => {
      if (video.parentNode === mediaSlot) {
        mediaSlot.innerHTML = "";
        mediaSlot.appendChild(createStillImg(page));
        animBadge.hidden = true;
      }
    });
    const p = video.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
    return video;
  }

  function setPlayingUI(isPlaying) {
    btnReplay.classList.toggle("playing", isPlaying);
    if (isPlaying) {
      playIcon.textContent = "⏸";
      playLabel.textContent = wholeMode ? "暂停连播" : "暂停朗读";
    } else {
      playIcon.textContent = "🔊";
      playLabel.textContent = wholeMode ? "继续连播" : "再听一遍";
    }
  }

  function clearHighlight() {
    sentencesBox.querySelectorAll(".sentence.speaking").forEach((el) => {
      el.classList.remove("speaking");
    });
  }

  function updateHighlight(relTime) {
    const page = pages[currentIndex];
    const spans = sentencesBox.querySelectorAll(".sentence");
    let activeIdx = -1;
    for (let i = 0; i < page.sentences.length; i++) {
      const seg = page.sentences[i];
      if (relTime >= seg.s && relTime <= seg.e) {
        activeIdx = i;
        break;
      }
    }
    spans.forEach((el, idx) => {
      el.classList.toggle("speaking", idx === activeIdx);
    });
  }

  function stopPageAudio() {
    pageAudio.pause();
    clearHighlight();
  }

  // ===== Chinese Explanation Overlay (Picture-Book Comic Stickers) =====
  function isShoutCue(text) {
    if (!text) return false;
    if (text.includes("!")) return true;
    const letters = text.replace(/[^A-Za-z]/g, "");
    return letters.length >= 4 && letters === letters.toUpperCase();
  }

  function isCompactPhone() {
    return window.innerWidth <= 600;
  }

  function clearExplainCues() {
    if (explainEndTimer) {
      clearTimeout(explainEndTimer);
      explainEndTimer = null;
    }
    shownCueMap.clear();
    lastCueIdx = -1;
    allCueZones.forEach((z) => {
      z.innerHTML = "";
      z.hidden = true;
    });
    if (picturePane) {
      picturePane.classList.remove("explain-active", "explain-spread", "dense-cues");
    }
    if (bookStage) {
      bookStage.classList.remove("explain-mode");
    }
  }

  function setExplainUI(isPlaying) {
    explainActive = isPlaying;
    if (btnExplain) {
      btnExplain.classList.toggle("playing", isPlaying);
      btnExplain.setAttribute("aria-pressed", String(isPlaying));
    }
    if (explainIcon) explainIcon.textContent = isPlaying ? "⏹" : "💡";
    if (explainLabel) explainLabel.textContent = isPlaying ? "停止讲解" : "中文讲解";
    if (explainLivePill) explainLivePill.hidden = !isPlaying;
    if (bookStage) bookStage.classList.toggle("explain-mode", isPlaying);
    if (picturePane) {
      const page = pages[currentIndex];
      const exp = explainMap[page.id];
      const uniqCount = exp && Array.isArray(exp.cues)
        ? new Set(exp.cues.map((c) => c.key)).size
        : 0;
      picturePane.classList.toggle("explain-active", isPlaying);
      picturePane.classList.toggle("explain-spread", isPlaying && Boolean(page.wide));
      picturePane.classList.toggle("dense-cues", isPlaying && uniqCount >= 7);
    }
  }

  function stopExplainPoll() {
    if (explainPollTimer) {
      clearInterval(explainPollTimer);
      explainPollTimer = null;
    }
  }

  function stopExplain() {
    stopExplainPoll();
    if (explainAudio) {
      explainAudio.pause();
      try {
        explainAudio.currentTime = 0;
      } catch (_) {}
    }
    setExplainUI(false);
    clearExplainCues();
  }

  function pauseEnglishAudio() {
    stopPageAudio();
    if (wholeMode && !fullAudio.paused) {
      fullAudio.pause();
    }
    setPlayingUI(false);
  }

  // Per-page & archetype safe whitespace slots (coordinates in % of .book-frame)
  // Negative x straddles the book-frame edge slightly outward; positive x sits inside the page margin.
  const PAGE_SLOTS = {
    // Cover: purple zigzag edges below title & around Fly Guy (zero title or character overlap)
    p00: [
      { side: "left",  x: -26, top: 36, rot: -1.8 },
      { side: "right", x: -26, top: 36, rot: 1.6 },
      { side: "left",  x: 2, bottom: 3, rot: 2.0 },
      { side: "right", x: -20, top: 60, rot: -1.8 },
      { side: "left",  x: -24, top: 61, rot: -2.0 },
      { side: "right", x: -14, top: 80, rot: 2.1 },
      { side: "left",  x: -18, bottom: 2, rot: 1.5 },
    ],
    // Page 1: big white margins beside green BUZZ! bubble + wide white strip at bottom
    // Title page of The Fox and the Stork: keep chips on the side margins, above the credit lines.
    p01: [
      { side: "left",  x: 1, top: 30, rot: -2.1 },
      { side: "right", x: 1, top: 30, rot: 2.0 },
      { side: "left",  x: 1, top: 43, rot: -1.6 },
      { side: "right", x: 1, top: 43, rot: 1.8 },
      { side: "left",  x: 1, top: 56, rot: 1.5 },
      { side: "right", x: 1, top: 56, rot: -1.7 },
      { side: "left",  x: 30, top: 36, rot: -1.4 },
      { side: "left",  x: 38, top: 42, rot: 1.6 },
    ],
    // Page 23: generous white paper all around pink BUZZ! bubble & yellow pocket
    p23: [
      { side: "left",  x: -16, top: 20, rot: -2.0 },
      { side: "right", x: -20, top: 25, rot: 2.1 },
      { side: "left",  x: -16, bottom: 1, rot: -1.5 },
      { side: "right", x: -15, top: 64, rot: 1.9 },
    ],
  };

  // Have You Ever?: page-specific chip slots that avoid printed book text (landscape 1180x820).
  Object.assign(PAGE_SLOTS, {
    p00: [
      { side: "left",  x: 0, top: 47, rot: -1.8 },
      { side: "right", x: 0, top: 62, rot: 1.6 },
      { side: "left",  x: 0, top: 70, rot: 2.0 },
      { side: "right", x: 0, top: 80, rot: -1.8 },
    ],
    p01: [
      { side: "left",  x: 0, top: 44, rot: -2.1 },
      { side: "right", x: 0, top: 44, rot: 2.0 },
      { side: "left",  x: 0, top: 57, rot: -1.6 },
      { side: "right", x: 0, top: 57, rot: 1.8 },
      { side: "left",  x: 0, top: 15, rot: 1.5 },
      { side: "left",  x: 0, bottom: 0, rot: -1.7 },
      { side: "left",  x: 0, top: 28, rot: -1.4 },
      { side: "right", x: 0, bottom: 0, rot: 1.6 },
    ],
    p13: [
      { side: "left",  x: 0, top: 30, rot: -1.8 },
      { side: "right", x: 0, top: 22, rot: 1.6 },
      { side: "right", x: 0, top: 74, rot: -1.8 },
    ],
    p14: [
      { side: "right", x: 0, top: 12, rot: 1.6 },
      { side: "left",  x: 0, top: 80, rot: -1.8 },
    ],
    p16: [
      { side: "left",  x: 36, top: 66, rot: -1.8 },
      { side: "left",  x: 36, bottom: 0, rot: 1.6 },
      { side: "left",  x: 0, top: 60, rot: 2.0 },
      { side: "left",  x: 0, top: 27, rot: -1.8 },
      { side: "left",  x: 38, top: 11, rot: 1.5 },
    ],
  });

  // Have You Ever? (resume fixes)
  Object.assign(PAGE_SLOTS, {
    p00: [
      { side: "right", x: 0, top: 46, rot: -1.8 },
      { side: "right", x: 0, top: 62, rot: 1.6 },
      { side: "left",  x: 0, top: 70, rot: 2.0 },
      { side: "right", x: 0, top: 80, rot: -1.8 },
    ],
    p02: [
      { side: "left",  x: 28, top: 9, rot: -2.0 },
      { side: "right", x: -18, top: 26, rot: 1.9 },
      { side: "left",  x: -18, top: 46, rot: 1.7 },
      { side: "right", x: -18, top: 50, rot: -1.8 },
    ],
    p06: [
      { side: "left",  x: 28, top: 9, rot: -2.0 },
      { side: "right", x: -18, top: 26, rot: 1.9 },
      { side: "left",  x: -18, top: 46, rot: 1.7 },
      { side: "right", x: -18, top: 50, rot: -1.8 },
    ],
    p10: [
      { side: "left",  x: 28, top: 10, rot: -2.0 },
      { side: "right", x: -18, top: 26, rot: 1.9 },
      { side: "left",  x: -18, top: 46, rot: 1.7 },
      { side: "right", x: -18, top: 50, rot: -1.8 },
    ],
    p04: [
      { side: "left",  x: 28, top: 9, rot: -2.0 },
      { side: "right", x: -16, top: 28, rot: 1.9 },
      { side: "left",  x: -14, bottom: 2, rot: -1.5 },
      { side: "right", x: -14, bottom: 2, rot: 1.7 },
    ],
    p08: [
      { side: "left",  x: 28, top: 9, rot: -2.0 },
      { side: "right", x: -16, top: 28, rot: 1.9 },
      { side: "left",  x: -14, bottom: 2, rot: -1.5 },
      { side: "right", x: -14, bottom: 2, rot: 1.7 },
    ],
    p07: [
      { side: "left",  x: 30, top: 1, rot: -2.0 },
      { side: "right", x: -16, top: 28, rot: 1.9 },
    ],
    p12: [
      { side: "left",  x: 0, bottom: 1, rot: -2.0 },
      { side: "right", x: -16, top: 28, rot: 1.9 },
    ],
    p13: [
      { side: "left",  x: 2, bottom: 0, rot: -1.8 },
      { side: "right", x: 0, top: 1, rot: 1.6 },
      { side: "left",  x: 28, top: 1, rot: -1.8 },
    ],
    p14: [
      { side: "right", x: 0, top: 12, rot: 1.6 },
      { side: "right", x: 0, bottom: 1, rot: -1.8 },
    ],
    p16: [
      { side: "left",  x: 0, bottom: -2, rot: -1.8 },
      { side: "right", x: 1, bottom: -2, rot: 1.6 },
      { side: "left",  x: 36, top: 68, rot: 2.0 },
      { side: "left",  x: 0, top: 37, rot: -1.8 },
      { side: "left",  x: 38, top: 11, rot: 1.5 },
    ],
  });

  // Pages with printed text at bottom & clean space at top/sides
  const BOTTOM_TEXT_PAGES = new Set(["p03", "p05", "p18", "p19", "p27", "p28", "p29"]);
  // Pages with printed text at both top & bottom (use staggered side edges)
  const BOTH_TEXT_PAGES = new Set(["p02", "p06", "p07", "p09", "p10", "p14", "p16", "p17", "p22"]);

  const TYPE_A_SLOTS = [
    { side: "left",  x: -16, top: 26, rot: -2.0 },
    { side: "right", x: -16, top: 28, rot: 1.9 },
    { side: "left",  x: -14, bottom: 2, rot: -1.5 },
    { side: "right", x: -14, bottom: 2, rot: 1.7 },
    { side: "left",  x: -18, top: 54, rot: 1.6 },
    { side: "right", x: -18, top: 56, rot: -1.8 },
    { side: "left",  x: -16, top: 72, rot: -1.4 },
    { side: "right", x: -16, top: 74, rot: 1.5 },
    { side: "left",  x: -14, top: 10, rot: 1.8 },
  ];

  const TYPE_B_SLOTS = [
    { side: "left",  x: -14, top: 12, rot: -1.9 },
    { side: "right", x: -14, top: 14, rot: 1.8 },
    { side: "left",  x: -18, top: 38, rot: 1.7 },
    { side: "right", x: -18, top: 40, rot: -1.7 },
    { side: "left",  x: -18, top: 60, rot: -1.5 },
    { side: "right", x: -18, top: 62, rot: 1.6 },
    { side: "left",  x: -16, top: 25, rot: 1.5 },
    { side: "right", x: -16, top: 27, rot: -1.6 },
  ];

  const TYPE_C_SLOTS = [
    { side: "left",  x: -18, top: 22, rot: -2.0 },
    { side: "right", x: -18, top: 26, rot: 1.9 },
    { side: "left",  x: -18, top: 46, rot: 1.7 },
    { side: "right", x: -18, top: 50, rot: -1.8 },
    { side: "left",  x: -18, top: 68, rot: -1.6 },
    { side: "right", x: -18, top: 72, rot: 1.8 },
    { side: "left",  x: -16, top: 84, rot: 1.5 },
    { side: "right", x: -16, top: 86, rot: -1.5 },
  ];

  function getSlotsForPage(pageId) {
    if (PAGE_SLOTS[pageId]) return PAGE_SLOTS[pageId];
    if (BOTTOM_TEXT_PAGES.has(pageId)) return TYPE_B_SLOTS;
    if (BOTH_TEXT_PAGES.has(pageId)) return TYPE_C_SLOTS;
    return TYPE_A_SLOTS;
  }

  function applyOverlaySlot(chip, pageId, orderIdx) {
    const slots = getSlotsForPage(pageId);
    const slot = slots[orderIdx % slots.length];
    const compact = isCompactPhone();
    // On small phones, let chips straddle the outer frame edge (clampOverlayChips keeps them >=8px inside viewport)
    const xPct = compact ? Math.max(slot.x, -18) : slot.x;

    chip.style.setProperty("--rot", slot.rot + "deg");
    chip.style.left = "";
    chip.style.right = "";
    chip.style.top = "";
    chip.style.bottom = "";

    if (slot.side === "left") {
      chip.style.left = xPct + "%";
    } else {
      chip.style.right = xPct + "%";
    }
    if (slot.bottom !== undefined) {
      chip.style.bottom = slot.bottom + "%";
    } else {
      chip.style.top = slot.top + "%";
    }
  }

  function clampOverlayChips() {
    if (!cueOverlay || cueOverlay.hidden) return;
    const chips = Array.from(cueOverlay.querySelectorAll(".explain-cue-chip"));
    if (chips.length === 0) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isLandscapeSplit = vw >= 900 && vw > vh && controlsPane;
    const phoneInset = isCompactPhone() ? (picturePane.classList.contains('dense-cues') ? 12 : 30) : 8;
    const maxRight = isLandscapeSplit
      ? Math.min(vw - 10, controlsPane.getBoundingClientRect().left - 10)
      : vw - phoneInset;
    const minLeft = phoneInset;

    const placedRects = [];

    for (const chip of chips) {
      // Temporarily read current rect
      let r = chip.getBoundingClientRect();
      // Horizontal viewport / controls-pane clamp
      if (r.left < minLeft) {
        const dx = minLeft - r.left;
        if (chip.style.left) {
          const cur = parseFloat(getComputedStyle(chip).left) || 0;
          chip.style.left = (cur + dx) + "px";
        } else if (chip.style.right) {
          const cur = parseFloat(getComputedStyle(chip).right) || 0;
          chip.style.right = (cur - dx) + "px";
        }
        r = chip.getBoundingClientRect();
      }
      if (r.right > maxRight) {
        const dx = r.right - maxRight;
        if (chip.style.right) {
          const cur = parseFloat(getComputedStyle(chip).right) || 0;
          chip.style.right = (cur + dx) + "px";
        } else if (chip.style.left) {
          const cur = parseFloat(getComputedStyle(chip).left) || 0;
          chip.style.left = (cur - dx) + "px";
        }
        r = chip.getBoundingClientRect();
      }

      // Vertical non-overlap guard against previously placed chips
      const pad = 8;
      for (let pass = 0; pass < 4; pass++) {
        let hit = null;
        for (const prev of placedRects) {
          const overlapX = r.left < prev.right + pad && r.right > prev.left - pad;
          const overlapY = r.top < prev.bottom + pad && r.bottom > prev.top - pad;
          if (overlapX && overlapY) {
            hit = prev;
            break;
          }
        }
        if (!hit) break;
        const pushDown = (hit.bottom + pad) - r.top;
        const pushUp = r.bottom - (hit.top - pad);
        const dy = (r.bottom + pushDown < vh - 120) ? pushDown : -pushUp;
        if (chip.style.bottom) {
          const cur = parseFloat(getComputedStyle(chip).bottom) || 0;
          chip.style.bottom = (cur - dy) + "px";
        } else {
          const cur = parseFloat(getComputedStyle(chip).top) || 0;
          chip.style.top = (cur + dy) + "px";
        }
        r = chip.getBoundingClientRect();
      }

      placedRects.push(r);
    }
  }

  function pickSpreadZone(orderIdx) {
    return orderIdx % 2 === 0 ? cueZoneTop : cueZoneBottom;
  }

  function syncExplainCues(t) {
    if (!explainActive) return;
    const page = pages[currentIndex];
    const exp = explainMap[page.id];
    if (!exp || !Array.isArray(exp.cues)) return;

    let activeKey = null;
    let maxIdx = -1;
    let addedNew = false;

    for (let i = 0; i < exp.cues.length; i++) {
      const cue = exp.cues[i];
      if (t >= cue.at) {
        maxIdx = i;
        activeKey = cue.key;
        if (!shownCueMap.has(cue.key)) {
          const chip = document.createElement("span");
          const classes = ["explain-cue-chip"];
          const len = cue.text.length;
          if (isShoutCue(cue.text)) {
            classes.push("shout");
          } else if (len >= 27) {
            classes.push("very-long-phrase");
          } else if (len >= 19) {
            classes.push("long-phrase");
          } else if (len >= 12) {
            classes.push("med-phrase");
          } else if (cue.text.split(/\s+/).some((w) => w.length >= 10)) {
            classes.push("long-word");
          }
          chip.className = classes.join(" ");
          chip.textContent = cue.text;

          const orderIdx = shownCueMap.size;
          if (page.wide) {
            chip.style.setProperty("--rot", (orderIdx % 2 === 0 ? -1.4 : 1.4) + "deg");
            const zone = pickSpreadZone(orderIdx);
            if (zone) {
              zone.appendChild(chip);
              zone.hidden = false;
            }
          } else if (cueOverlay) {
            applyOverlaySlot(chip, page.id, orderIdx);
            cueOverlay.appendChild(chip);
            cueOverlay.hidden = false;
          }
          shownCueMap.set(cue.key, chip);
          addedNew = true;
        }
      }
    }

    if (addedNew && !page.wide) {
      clampOverlayChips();
      // Wide square pages fill the screen width: re-clamp after the pop-in wiggle settles
      [250, 720, 1100].forEach((ms) => setTimeout(() => {
        if (explainActive) clampOverlayChips();
      }, ms));
    }

    if (activeKey !== null) {
      shownCueMap.forEach((chip, key) => {
        chip.classList.toggle("active", key === activeKey);
      });
      if (maxIdx > lastCueIdx) {
        const activeChip = shownCueMap.get(activeKey);
        if (activeChip && maxIdx > 0 && exp.cues.slice(0, maxIdx).some((c) => c.key === activeKey)) {
          activeChip.classList.remove("repulse");
          void activeChip.offsetWidth;
          activeChip.classList.add("repulse");
        }
        lastCueIdx = maxIdx;
      }
    }
  }

  window.addEventListener("resize", () => {
    if (!explainActive) return;
    const page = pages[currentIndex];
    if (page && !page.wide && cueOverlay && !cueOverlay.hidden) {
      let idx = 0;
      shownCueMap.forEach((chip) => {
        applyOverlaySlot(chip, page.id, idx++);
      });
      clampOverlayChips();
    }
  });

  function startExplain() {
    const page = pages[currentIndex];
    const exp = explainMap[page.id];
    if (!exp || !exp.audio || !explainAudio) return;

    pauseEnglishAudio();
    clearExplainCues();
    stopExplainPoll();

    if (explainAudio.dataset.pageId !== page.id) {
      explainAudio.src = exp.audio;
      explainAudio.dataset.pageId = page.id;
    }
    try {
      explainAudio.currentTime = 0;
    } catch (_) {}

    setExplainUI(true);
    syncExplainCues(0);

    const p = explainAudio.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        explainPollTimer = setInterval(() => {
          if (explainActive && !explainAudio.paused) {
            syncExplainCues(explainAudio.currentTime);
          }
        }, 90);
      }).catch(() => {
        setExplainUI(false);
        clearExplainCues();
      });
    }
  }

  function playCurrentPageClip(startOffset = 0) {
    stopExplain();
    const page = pages[currentIndex];
    if (pageAudio.dataset.pageId !== page.id) {
      pageAudio.src = page.audio;
      pageAudio.dataset.pageId = page.id;
    }
    try {
      pageAudio.currentTime = startOffset;
    } catch (_) {}
    const p = pageAudio.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        setPlayingUI(true);
      }).catch(() => {
        setPlayingUI(false);
        playLabel.textContent = "点我听故事";
      });
    }
  }

  function setWholeMode(enabled) {
    wholeMode = enabled;
    btnWholeStory.classList.toggle("active", enabled);
    btnWholeStory.setAttribute("aria-pressed", String(enabled));
    wholeIcon.textContent = enabled ? "⏹" : "🎬";
    wholeLabel.textContent = enabled ? "停止连播" : "全本连播";

    if (enabled) {
      stopExplain();
      stopPageAudio();
      if (!fullAudio.src) {
        fullAudio.src = story.fullAudio;
      }
      const startAt = pages[currentIndex].fullStart;
      const playFull = () => {
        fullAudio.currentTime = startAt;
        const p = fullAudio.play();
        if (p && typeof p.then === "function") {
          p.then(() => setPlayingUI(true)).catch(() => setPlayingUI(false));
        }
      };
      if (fullAudio.readyState >= 1) {
        playFull();
      } else {
        fullAudio.addEventListener("loadedmetadata", playFull, { once: true });
        fullAudio.load();
      }
    } else {
      fullAudio.pause();
      clearHighlight();
      setPlayingUI(false);
    }
  }

  function renderPage(index, direction = 0, autoPlay = true) {
    // Always stop Chinese explanation & clear popped-up English when turning pages
    stopExplain();

    currentIndex = Math.max(0, Math.min(pages.length - 1, index));
    const page = pages[currentIndex];
    const seq = ++renderSeq;

    // Update header & progress
    pageIndicator.textContent = (page.bookPage === "封面" || page.bookPage === "扉页" || page.bookPage === "封底") ? page.bookPage : "第 " + page.bookPage + " 页";
    pageCount.textContent = (currentIndex + 1) + " / " + pages.length;
    progressFill.style.width = (((currentIndex + 1) / pages.length) * 100).toFixed(2) + "%";
    btnPrev.disabled = currentIndex === 0;
    btnNext.disabled = currentIndex === pages.length - 1;

    // Frame layout & page-turn transition
    bookFrame.classList.toggle("wide-spread", Boolean(page.wide));
    bookFrame.classList.remove("turn-next", "turn-prev");
    if (direction !== 0) {
      void bookFrame.offsetWidth;
      bookFrame.classList.add(direction > 0 ? "turn-next" : "turn-prev");
    }

    // Media slot: muted looping anim/pNN.mp4 if present, else still image
    mediaSlot.innerHTML = "";
    if (knownAnim.has(page.id)) {
      mediaSlot.appendChild(createAnimVideo(page));
      animBadge.hidden = false;
    } else {
      mediaSlot.appendChild(createStillImg(page));
      animBadge.hidden = true;
      checkHasAnim(page).then((hasAnim) => {
        if (hasAnim && seq === renderSeq) {
          mediaSlot.innerHTML = "";
          mediaSlot.appendChild(createAnimVideo(page));
          animBadge.hidden = false;
        }
      });
    }

    // Chapter tag & clickable sentences
    if (page.chapter) {
      chapterTag.textContent = page.chapter;
      chapterTag.hidden = false;
    } else {
      chapterTag.hidden = true;
    }

    sentencesBox.innerHTML = "";
    page.sentences.forEach((seg) => {
      const span = document.createElement("span");
      span.className = "sentence";
      if (seg.shout) span.classList.add("shout");
      if (seg.badge) span.classList.add("badge-line");
      span.textContent = seg.text;
      span.addEventListener("click", () => {
        hasUserGesture = true;
        stopExplain();
        if (wholeMode) {
          fullAudio.currentTime = page.fullStart + seg.s;
          fullAudio.play().catch(() => {});
          setPlayingUI(true);
        } else {
          playCurrentPageClip(seg.s);
        }
      });
      sentencesBox.appendChild(span);
    });

    // Sync URL lightly without polluting history
    if (window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      url.searchParams.set("page", page.id);
      window.history.replaceState(null, "", url.toString());
    }

    // Play narration for this page (when not driven by whole-story sync)
    if (!wholeMode) {
      stopPageAudio();
      setPlayingUI(false);
      if (autoPlay && hasUserGesture) {
        playCurrentPageClip(0);
      } else if (autoPlay) {
        playCurrentPageClip(0);
      }
    }
  }

  // Audio timeupdate listeners
  pageAudio.addEventListener("timeupdate", () => {
    if (!wholeMode && !pageAudio.paused) {
      updateHighlight(pageAudio.currentTime);
    }
  });

  pageAudio.addEventListener("ended", () => {
    clearHighlight();
    setPlayingUI(false);
  });

  fullAudio.addEventListener("timeupdate", () => {
    if (!wholeMode || fullAudio.paused) return;
    const t = fullAudio.currentTime;
    let targetIdx = currentIndex;
    for (let i = 0; i < pages.length; i++) {
      if (t >= pages[i].fullStart && t < pages[i].fullEnd) {
        targetIdx = i;
        break;
      }
    }
    if (targetIdx !== currentIndex) {
      renderPage(targetIdx, targetIdx > currentIndex ? 1 : -1, false);
    }
    const rel = t - pages[currentIndex].fullStart;
    updateHighlight(rel);
  });

  fullAudio.addEventListener("ended", () => {
    setWholeMode(false);
  });

  if (explainAudio) {
    explainAudio.addEventListener("timeupdate", () => {
      if (explainActive) {
        syncExplainCues(explainAudio.currentTime);
      }
    });
    explainAudio.addEventListener("ended", () => {
      stopExplainPoll();
      setExplainUI(false);
      // Keep the finished word list briefly (1.2s) so the last word doesn't vanish abruptly, then clear together
      explainEndTimer = setTimeout(() => {
        clearExplainCues();
      }, 1200);
    });
  }

  // Buttons
  btnPrev.addEventListener("click", () => {
    hasUserGesture = true;
    if (currentIndex > 0) {
      if (wholeMode) {
        renderPage(currentIndex - 1, -1, false);
        fullAudio.currentTime = pages[currentIndex].fullStart;
      } else {
        renderPage(currentIndex - 1, -1, true);
      }
    }
  });

  btnNext.addEventListener("click", () => {
    hasUserGesture = true;
    if (currentIndex < pages.length - 1) {
      if (wholeMode) {
        renderPage(currentIndex + 1, 1, false);
        fullAudio.currentTime = pages[currentIndex].fullStart;
      } else {
        renderPage(currentIndex + 1, 1, true);
      }
    }
  });

  btnReplay.addEventListener("click", () => {
    hasUserGesture = true;
    stopExplain();
    if (wholeMode) {
      if (fullAudio.paused) {
        fullAudio.play().then(() => setPlayingUI(true)).catch(() => {});
      } else {
        fullAudio.pause();
        setPlayingUI(false);
      }
      return;
    }
    if (!pageAudio.paused) {
      pageAudio.pause();
      setPlayingUI(false);
    } else {
      playCurrentPageClip(0);
    }
  });

  btnWholeStory.addEventListener("click", () => {
    hasUserGesture = true;
    setWholeMode(!wholeMode);
  });

  if (btnExplain) {
    btnExplain.addEventListener("click", () => {
      hasUserGesture = true;
      if (explainActive) {
        stopExplain();
      } else {
        startExplain();
      }
    });
  }

  if (explainLivePill) {
    explainLivePill.addEventListener("click", () => {
      hasUserGesture = true;
      stopExplain();
    });
  }

  // Touch swipe on book stage
  let touchStartX = 0;
  let touchStartY = 0;
  bookStage.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  bookStage.addEventListener("touchend", (e) => {
    if (e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      hasUserGesture = true;
      if (dx < 0 && currentIndex < pages.length - 1) {
        btnNext.click();
      } else if (dx > 0 && currentIndex > 0) {
        btnPrev.click();
      }
    }
  }, { passive: true });

  // Keyboard navigation
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (explainActive) stopExplain();
      if (!pickerBackdrop.hidden) pickerBackdrop.hidden = true;
      return;
    }
    if (e.key === "ArrowRight") btnNext.click();
    else if (e.key === "ArrowLeft") btnPrev.click();
    else if (e.key === " ") {
      e.preventDefault();
      if (explainActive) stopExplain();
      else btnReplay.click();
    }
  });

  // Page Picker Drawer
  function buildPicker() {
    pickerGrid.innerHTML = "";
    pages.forEach((p, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "picker-item" + (idx === currentIndex ? " current" : "");
      btn.innerHTML =
        '<img src="' + p.image + '" alt="Page ' + p.bookPage + '" loading="lazy">' +
        '<span>' + ((p.bookPage === "封面" || p.bookPage === "扉页" || p.bookPage === "封底") ? p.bookPage : "第 " + p.bookPage + " 页") + '</span>' +
        (knownAnim.has(p.id) ? '<i class="picker-anim-dot">✨动图</i>' : "");
      btn.addEventListener("click", () => {
        hasUserGesture = true;
        pickerBackdrop.hidden = true;
        if (wholeMode) {
          renderPage(idx, idx > currentIndex ? 1 : -1, false);
          fullAudio.currentTime = pages[idx].fullStart;
        } else {
          renderPage(idx, idx > currentIndex ? 1 : -1, true);
        }
      });
      pickerGrid.appendChild(btn);
    });
  }

  btnPagePicker.addEventListener("click", () => {
    buildPicker();
    pickerBackdrop.hidden = false;
  });

  btnPickerClose.addEventListener("click", () => {
    pickerBackdrop.hidden = true;
  });

  pickerBackdrop.addEventListener("click", (e) => {
    if (e.target === pickerBackdrop) pickerBackdrop.hidden = true;
  });

  // Init
  renderPage(getInitialIndex(), 0, true);
})();
