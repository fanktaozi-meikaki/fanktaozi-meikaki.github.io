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

  // Chinese Explanation Drawer elements
  const btnExplain = document.getElementById("btnExplain");
  const explainBackdrop = document.getElementById("explainBackdrop");
  const explainPageBadge = document.getElementById("explainPageBadge");
  const btnExplainAudio = document.getElementById("btnExplainAudio");
  const explainAudioIcon = document.getElementById("explainAudioIcon");
  const explainAudioLabel = document.getElementById("explainAudioLabel");
  const btnExplainClose = document.getElementById("btnExplainClose");
  const explainBody = document.getElementById("explainBody");
  const explainEnQuote = document.getElementById("explainEnQuote");
  const explainStoryText = document.getElementById("explainStoryText");
  const explainWhyText = document.getElementById("explainWhyText");
  const explainPhrases = document.getElementById("explainPhrases");
  const btnExplainPrev = document.getElementById("btnExplainPrev");
  const btnExplainDone = document.getElementById("btnExplainDone");
  const btnExplainNext = document.getElementById("btnExplainNext");

  let currentIndex = 0;
  let wholeMode = false;
  let hasUserGesture = false;
  let renderSeq = 0;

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
    // Automatically detect dropped-in anim/pNN.mp4 when served over http/https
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
    img.alt = "Fly Guy page " + page.bookPage;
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
    // Seamless fallback to still image if clip fails to load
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

  function isExplainOpen() {
    return Boolean(explainBackdrop && !explainBackdrop.hidden);
  }

  function setExplainAudioUI(isPlaying) {
    if (!btnExplainAudio) return;
    btnExplainAudio.classList.toggle("playing", isPlaying);
    if (isPlaying) {
      explainAudioIcon.textContent = "⏸";
      explainAudioLabel.textContent = "暂停讲解";
    } else {
      explainAudioIcon.textContent = "🔊";
      explainAudioLabel.textContent = "听老师讲";
    }
  }

  function stopExplainAudio() {
    if (!explainAudio) return;
    explainAudio.pause();
    try {
      explainAudio.currentTime = 0;
    } catch (_) {}
    setExplainAudioUI(false);
  }

  function pauseEnglishAudio() {
    stopPageAudio();
    if (wholeMode && !fullAudio.paused) {
      fullAudio.pause();
    }
    setPlayingUI(false);
  }

  function playExplainAudio() {
    const page = pages[currentIndex];
    const exp = explainMap[page.id];
    if (!exp || !exp.audio || !explainAudio) return;
    pauseEnglishAudio();
    if (explainAudio.dataset.pageId !== page.id) {
      explainAudio.src = exp.audio;
      explainAudio.dataset.pageId = page.id;
    }
    try {
      explainAudio.currentTime = 0;
    } catch (_) {}
    const p = explainAudio.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        setExplainAudioUI(true);
      }).catch(() => {
        setExplainAudioUI(false);
      });
    }
  }

  function populateExplain(page) {
    const exp = explainMap[page.id];
    if (!exp) return;
    explainPageBadge.textContent = page.bookPage === "封面" ? "封面" : "第 " + page.bookPage + " 页";
    explainEnQuote.textContent = page.sentences.map((s) => s.text).join(" ");
    explainStoryText.textContent = exp.story || "";
    explainWhyText.textContent = exp.why || "";

    explainPhrases.innerHTML = "";
    (exp.phrases || []).forEach((item) => {
      const pill = document.createElement("span");
      pill.className = "explain-phrase-pill";
      const en = document.createElement("span");
      en.className = "explain-phrase-en";
      en.textContent = item.en;
      const zh = document.createElement("span");
      zh.className = "explain-phrase-zh";
      zh.textContent = item.zh;
      pill.appendChild(en);
      pill.appendChild(zh);
      explainPhrases.appendChild(pill);
    });

    btnExplainPrev.disabled = currentIndex === 0;
    btnExplainNext.disabled = currentIndex === pages.length - 1;
    if (explainBody) explainBody.scrollTop = 0;
  }

  function openExplain(autoPlayAudio = true) {
    pauseEnglishAudio();
    populateExplain(pages[currentIndex]);
    explainBackdrop.hidden = false;
    btnExplain.setAttribute("aria-expanded", "true");
    if (autoPlayAudio) {
      playExplainAudio();
    } else {
      setExplainAudioUI(false);
    }
  }

  function closeExplain() {
    stopExplainAudio();
    explainBackdrop.hidden = true;
    btnExplain.setAttribute("aria-expanded", "false");
  }

  function playCurrentPageClip(startOffset = 0) {
    stopExplainAudio();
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
        // iPad Safari may block autoplay before first tap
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
      stopExplainAudio();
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
    currentIndex = Math.max(0, Math.min(pages.length - 1, index));
    const page = pages[currentIndex];
    const seq = ++renderSeq;

    // Update header & progress
    pageIndicator.textContent = page.bookPage === "封面" ? "封面" : "第 " + page.bookPage + " 页";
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

    // Sync URL hash lightly without polluting history
    if (window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      url.searchParams.set("page", page.id);
      window.history.replaceState(null, "", url.toString());
    }

    // Sync Chinese explanation drawer if open; never leave stale page content or overlapping audio
    stopExplainAudio();
    if (isExplainOpen()) {
      populateExplain(page);
      stopPageAudio();
      setPlayingUI(false);
      return;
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

  // Audio timeupdate listeners for sentence-level highlighting & whole-story page turning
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
    // Find which page corresponds to timestamp t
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

  // Touch swipe on book stage
  let touchStartX = 0;
  let touchStartY = 0;
  bookStage.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  bookStage.addEventListener("touchend", (e) => {
    if (!e.changedTouches.length) return;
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
      if (isExplainOpen()) closeExplain();
      if (!pickerBackdrop.hidden) pickerBackdrop.hidden = true;
      return;
    }
    if (isExplainOpen()) {
      if (e.key === "ArrowRight" && !btnExplainNext.disabled) btnExplainNext.click();
      else if (e.key === "ArrowLeft" && !btnExplainPrev.disabled) btnExplainPrev.click();
      else if (e.key === " ") {
        e.preventDefault();
        btnExplainAudio.click();
      }
      return;
    }
    if (e.key === "ArrowRight") btnNext.click();
    else if (e.key === "ArrowLeft") btnPrev.click();
    else if (e.key === " ") {
      e.preventDefault();
      btnReplay.click();
    }
  });

  // Chinese Explanation Drawer events
  if (btnExplain) {
    btnExplain.addEventListener("click", () => {
      hasUserGesture = true;
      if (isExplainOpen()) {
        closeExplain();
      } else {
        openExplain(true);
      }
    });
  }

  if (btnExplainAudio) {
    btnExplainAudio.addEventListener("click", () => {
      hasUserGesture = true;
      if (!explainAudio.paused) {
        explainAudio.pause();
        setExplainAudioUI(false);
      } else {
        if (explainAudio.dataset.pageId === pages[currentIndex].id && explainAudio.currentTime > 0 && explainAudio.currentTime < (explainAudio.duration || Infinity)) {
          pauseEnglishAudio();
          explainAudio.play().then(() => setExplainAudioUI(true)).catch(() => setExplainAudioUI(false));
        } else {
          playExplainAudio();
        }
      }
    });
  }

  if (explainAudio) {
    explainAudio.addEventListener("ended", () => {
      setExplainAudioUI(false);
    });
  }

  if (btnExplainClose) btnExplainClose.addEventListener("click", closeExplain);
  if (btnExplainDone) btnExplainDone.addEventListener("click", closeExplain);
  if (explainBackdrop) {
    explainBackdrop.addEventListener("click", (e) => {
      if (e.target === explainBackdrop) closeExplain();
    });
  }

  if (btnExplainPrev) {
    btnExplainPrev.addEventListener("click", () => {
      hasUserGesture = true;
      if (currentIndex > 0) {
        renderPage(currentIndex - 1, -1, false);
        playExplainAudio();
      }
    });
  }

  if (btnExplainNext) {
    btnExplainNext.addEventListener("click", () => {
      hasUserGesture = true;
      if (currentIndex < pages.length - 1) {
        renderPage(currentIndex + 1, 1, false);
        playExplainAudio();
      }
    });
  }

  // Page Picker Drawer
  function buildPicker() {
    pickerGrid.innerHTML = "";
    pages.forEach((p, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "picker-item" + (idx === currentIndex ? " current" : "");
      btn.innerHTML =
        '<img src="' + p.image + '" alt="Page ' + p.bookPage + '" loading="lazy">' +
        '<span>' + (p.bookPage === "封面" ? "封面" : "第 " + p.bookPage + " 页") + '</span>' +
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
