/* 帆的英检 · 不会的单词有声版
 * One <audio> element, pre-combined MP3s (female ×2 + male ×1) so iOS Safari
 * can auto-advance without opening a new media session per clip.
 */
(function () {
  var PREFS_KEY = "fan_eiken_audio_prefs_v1";
  var data = window.FAN_UNKNOWN_AUDIO || { books: [], words: [] };
  var books = data.books || [];
  var allWords = data.words || [];

  var params = new URLSearchParams(location.search);
  var bookId = parseInt(params.get("book") || "1", 10);
  if (bookId !== 1 && bookId !== 2 && bookId !== 3) bookId = 1;
  var book = books.filter(function (b) { return b.id === bookId; })[0] || {
    id: bookId, title: "有声单词", short: "", count: 0, sections: []
  };
  var words = allWords.filter(function (w) { return w.book === bookId; });

  var prefs = loadPrefs();
  var peek = {};
  var queue = [];
  var qPos = 0;
  var curId = "";
  var playingAll = false;
  var playMode = "";
  var playKind = "";
  var unlocked = false;
  var dragging = false;

  var au = document.getElementById("au");
  var els = {
    title: document.getElementById("book-title"),
    sub: document.getElementById("book-sub"),
    kicker: document.getElementById("now-kicker"),
    nowWord: document.getElementById("now-word"),
    nowMeta: document.getElementById("now-meta"),
    nowZh: document.getElementById("now-zh"),
    nowCount: document.getElementById("now-count"),
    seek: document.getElementById("seek"),
    t1: document.getElementById("t1"),
    t2: document.getElementById("t2"),
    jump: document.getElementById("section-jump"),
    search: document.getElementById("search-box"),
    hideZh: document.getElementById("btn-hide-zh"),
    showZh: document.getElementById("btn-show-zh"),
    speed: document.getElementById("speed-sel"),
    playDay: document.getElementById("btn-play-day"),
    playAll: document.getElementById("btn-play-all"),
    prev: document.getElementById("btn-prev"),
    pp: document.getElementById("btn-pp"),
    next: document.getElementById("btn-next"),
    list: document.getElementById("word-list"),
    head: document.getElementById("group-head"),
    empty: document.getElementById("list-empty"),
    study: document.getElementById("study-view"),
    dayNav: document.getElementById("day-nav"),
    dayNavEnd: document.getElementById("day-nav-end"),
    prevDay: document.getElementById("btn-prev-day"),
    nextDay: document.getElementById("btn-next-day"),
    nextDayMain: document.getElementById("next-day-main"),
    nextDaySub: document.getElementById("next-day-sub"),
    resume: document.getElementById("resume"),
    resumeBtn: document.getElementById("resume-btn"),
    dockWord: document.getElementById("dock-word"),
    dockPrev: document.getElementById("dock-prev"),
    dockPp: document.getElementById("dock-pp"),
    dockNext: document.getElementById("dock-next")
  };

  function loadPrefs() {
    var sections = book.sections || [];
    var base = {
      section: sections[0] || "",
      query: "",
      hideZh: true,
      speed: 1
    };
    try {
      var raw = localStorage.getItem(PREFS_KEY);
      var obj = raw ? JSON.parse(raw) : {};
      var mine = obj && obj[bookId] ? obj[bookId] : {};
      if (typeof mine.section === "string" && (!mine.section || sections.indexOf(mine.section) >= 0 || mine.section === "*")) {
        base.section = mine.section;
      }
      if (typeof mine.query === "string") base.query = mine.query;
      if (typeof mine.hideZh === "boolean") base.hideZh = mine.hideZh;
      var sp = Number(mine.speed);
      if (sp === 0.75 || sp === 1 || sp === 1.25 || sp === 1.5) base.speed = sp;
    } catch (e) {}
    return base;
  }
  function savePrefs() {
    var obj = {};
    try { obj = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") || {}; } catch (e) { obj = {}; }
    obj[bookId] = {
      section: prefs.section,
      query: prefs.query,
      hideZh: prefs.hideZh,
      speed: prefs.speed
    };
    localStorage.setItem(PREFS_KEY, JSON.stringify(obj));
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function fmt(t) {
    t = Math.max(0, t || 0);
    var m = Math.floor(t / 60);
    var s = Math.floor(t % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  function wordById(id) {
    for (var i = 0; i < words.length; i++) if (words[i].id === id) return words[i];
    return null;
  }
  function indexById(id) {
    for (var i = 0; i < words.length; i++) if (words[i].id === id) return i;
    return -1;
  }
  function filteredWords() {
    var q = (prefs.query || "").trim().toLowerCase();
    return words.filter(function (w) {
      if (!q && prefs.section && prefs.section !== "*" && w.section !== prefs.section) return false;
      if (!q) return true;
      return (w.word + " " + w.zh + " " + w.ipa + " " + w.pos + " " + w.section + " " + (w.ex || "") + " " + (w.exzh || "")).toLowerCase().indexOf(q) >= 0;
    });
  }
  function sectionWords(section) {
    return words.filter(function (w) { return w.section === section; });
  }
  function currentSectionName() {
    if (prefs.section && prefs.section !== "*") return prefs.section;
    return (book.sections && book.sections[0]) || "";
  }

  function setSrc(src) {
    if (au.dataset.src !== src) {
      au.src = src;
      au.dataset.src = src;
      au.load();
    }
  }
  function applyRate() {
    au.playbackRate = prefs.speed || 1;
  }
  function showResume(msg) {
    els.resume.hidden = false;
    els.resumeBtn.textContent = msg || "轻点继续播放";
  }
  function hideResume() {
    els.resume.hidden = true;
  }
  function tryPlay() {
    applyRate();
    var p = au.play();
    if (p && p.then) {
      p.then(function () {
        unlocked = true;
        hideResume();
        updatePP();
      }).catch(function (err) {
        if (err && err.name === "AbortError") return;
        showResume(au.error ? "重新加载并播放" : "轻点继续播放");
        updatePP();
      });
    } else {
      unlocked = true;
      hideResume();
      updatePP();
    }
  }

  function highlight(id, scroll) {
    curId = id;
    var cards = els.list.querySelectorAll(".fan-card");
    Array.prototype.forEach.call(cards, function (el) {
      el.classList.toggle("cur", el.getAttribute("data-id") === id);
    });
    var w = wordById(id);
    if (!w) return;
    if (!(prefs.query || "").trim() && prefs.section !== "*" && w.section !== prefs.section) {
      prefs.section = w.section;
      savePrefs();
      renderJump();
      renderList();
    }
    els.kicker.textContent = (playMode ? playMode + " · " : "") + w.section;
    els.nowWord.textContent = w.word;
    if (els.dockWord) els.dockWord.textContent = w.word + " · " + w.section;
    if (playKind === "sentence") {
      els.nowMeta.textContent = "男声例句 · " + (w.ex || "");
    } else {
      els.nowMeta.textContent = w.ipa + " · " + w.pos + " · 女声 ×2 → 男声 ×1";
    }
    var showZh = !prefs.hideZh || peek[w.id];
    els.nowZh.hidden = !showZh;
    els.nowZh.textContent = w.zh;
    var idx = indexById(id);
    els.nowCount.textContent = (idx + 1) + " / " + words.length;
    if (scroll) {
      var card = els.list.querySelector('.fan-card[data-id="' + id + '"]');
      if (card && card.scrollIntoView) {
        card.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    }
  }

  function playWord(id, fromGesture, modeLabel) {
    var w = wordById(id);
    if (!w) return;
    if (modeLabel) playMode = modeLabel;
    playKind = "word";
    try { au.pause(); } catch (e) {}
    setSrc(w.src);
    try { au.currentTime = 0; } catch (e) {}
    highlight(id, true);
    if (fromGesture) tryPlay();
    else tryPlay();
    preloadNext();
    updatePP();
    markExPlaying("");
  }

  function playSentence(id) {
    var w = wordById(id);
    if (!w || !w.exSrc) return;
    queue = [];
    qPos = 0;
    playingAll = false;
    playMode = "例句";
    playKind = "sentence";
    try { au.pause(); } catch (e) {}
    setSrc(w.exSrc);
    try { au.currentTime = 0; } catch (e) {}
    highlight(id, false);
    els.nowMeta.textContent = "男声例句 · " + (w.ex || "");
    tryPlay();
    updatePP();
    markExPlaying(id);
  }

  function markExPlaying(id) {
    var btns = els.list.querySelectorAll("[data-ex]");
    Array.prototype.forEach.call(btns, function (btn) {
      btn.classList.toggle("on", !!id && btn.getAttribute("data-ex") === id && playKind === "sentence" && !au.paused);
    });
  }

  function playQueue(ids, modeLabel, fromGesture) {
    queue = ids.slice();
    qPos = 0;
    playingAll = queue.length > 1;
    playMode = modeLabel || "";
    if (!queue.length) return;
    playWord(queue[0], fromGesture, playMode);
  }

  function preloadNext() {
    var nextId = "";
    if (queue.length && qPos + 1 < queue.length) nextId = queue[qPos + 1];
    else {
      var i = indexById(curId);
      if (i >= 0 && i + 1 < words.length) nextId = words[i + 1].id;
    }
    if (!nextId) return;
    var w = wordById(nextId);
    if (!w) return;
    var n = new Audio();
    n.preload = "auto";
    n.src = w.src;
    preloadNext._n = n;
  }

  function playNextInQueue() {
    if (queue.length && qPos < queue.length - 1) {
      qPos += 1;
      playWord(queue[qPos], false, playMode);
      return true;
    }
    playingAll = false;
    playMode = "";
    updatePP();
    return false;
  }

  function jumpRelative(delta) {
    var searching = !!(prefs.query || "").trim();
    var list = searching || prefs.section === "*" ? filteredWords() : words;
    if (!list.length) list = words;
    var i = -1;
    for (var k = 0; k < list.length; k++) if (list[k].id === curId) { i = k; break; }
    if (i < 0) i = delta > 0 ? -1 : 0;
    var n = i + delta;
    if (n < 0 || n >= list.length) return;
    queue = [list[n].id];
    qPos = 0;
    playingAll = false;
    playWord(list[n].id, true, "单词");
  }

  function updatePP() {
    var paused = au.paused;
    els.pp.textContent = paused ? "▶ 播放" : "❚❚ 暂停";
    if (els.dockPp) els.dockPp.textContent = paused ? "▶ 播放" : "❚❚ 暂停";
  }

  function renderJump() {
    var html = '<option value="*">全部</option>';
    (book.sections || []).forEach(function (sec) {
      html += '<option value="' + esc(sec) + '"' + (prefs.section === sec ? " selected" : "") + ">" +
        esc(sec) + " · " + sectionWords(sec).length + "</option>";
    });
    els.jump.innerHTML = html;
    els.jump.value = prefs.section || "*";
  }
  function renderToggle() {
    els.hideZh.classList.toggle("on", prefs.hideZh);
    els.showZh.classList.toggle("on", !prefs.hideZh);
    els.hideZh.setAttribute("aria-pressed", prefs.hideZh ? "true" : "false");
    els.showZh.setAttribute("aria-pressed", prefs.hideZh ? "false" : "true");
  }
  function cardHtml(w) {
    var hide = prefs.hideZh && !peek[w.id];
    var html = '<div class="fan-audio-card' + (prefs.hideZh ? " hide-zh" : "") +
      (peek[w.id] ? " peeked" : "") + '">';
    html += '<button type="button" class="fan-card' + (prefs.hideZh ? " hide-zh" : "") +
      (peek[w.id] ? " peeked" : "") + (curId === w.id ? " cur" : "") +
      '" data-id="' + esc(w.id) + '">';
    html += '<span class="top"><span class="word">' + esc(w.word) +
      '</span><span class="play-dot" aria-hidden="true">▶</span></span>';
    html += '<p class="meta">' + esc(w.ipa) + " · " + esc(w.pos) + "</p>";
    html += '<p class="zh">' + esc(w.zh) + "</p>";
    html += "</button>";
    html += '<div class="fan-audio-ex">';
    html += '<button type="button" class="fan-audio-ex-play" data-ex="' + esc(w.id) +
      '" aria-label="播放例句 ' + esc(w.word) + '">▶</button>';
    html += '<div class="fan-audio-ex-txt"><p class="ex-en">' + esc(w.ex || "") + "</p>";
    html += '<p class="ex-zh">' + esc(w.exzh || "") + "</p></div></div>";
    if (prefs.hideZh) {
      html += '<button type="button" class="fan-audio-peek" data-peek="' + esc(w.id) + '">' +
        (peek[w.id] ? "再遮住" : "看一眼中文") + "</button>";
    }
    html += "</div>";
    return html;
  }
  function renderList() {
    var list = filteredWords();
    var q = (prefs.query || "").trim();
    if (q) {
      els.head.innerHTML = "<span>搜索结果</span><span class=\"sub\">" + list.length + " 词</span>";
    } else if (prefs.section === "*") {
      els.head.innerHTML = "<span>全部</span><span class=\"sub\">" + list.length + " 词</span>";
    } else {
      els.head.innerHTML = "<span>" + esc(prefs.section) + "</span><span class=\"sub\">" + list.length + " 词</span>";
    }
    els.list.innerHTML = list.map(cardHtml).join("");
    els.empty.hidden = list.length !== 0;
    renderDayNav();
  }
  function renderDayNav() {
    var searching = !!(prefs.query || "").trim();
    var showAll = prefs.section === "*";
    if (searching || showAll) {
      els.dayNav.hidden = true;
      return;
    }
    els.dayNav.hidden = false;
    var secs = book.sections || [];
    var idx = secs.indexOf(prefs.section);
    if (idx < 0) idx = 0;
    els.prevDay.hidden = idx <= 0;
    if (idx >= secs.length - 1) {
      els.nextDay.hidden = false;
      els.dayNavEnd.hidden = false;
      els.nextDayMain.textContent = "回到第一组";
      els.nextDaySub.textContent = secs[0] || "";
    } else {
      els.nextDay.hidden = false;
      els.dayNavEnd.hidden = true;
      els.nextDayMain.textContent = "下一个 Day →";
      els.nextDaySub.textContent = secs[idx + 1];
    }
    if (idx > 0) els.prevDay.textContent = "← " + secs[idx - 1];
  }
  function renderAll() {
    renderJump();
    renderToggle();
    renderList();
    els.speed.value = String(prefs.speed);
    els.search.value = prefs.query || "";
  }

  function scrollToWordSection() {
    var target = els.head || els.study;
    if (!target) return;
    var top = target.getBoundingClientRect().top + (window.pageYOffset || window.scrollY || 0) - 8;
    window.scrollTo(0, Math.max(0, top));
  }

  function goSection(sec) {
    prefs.section = sec;
    prefs.query = "";
    peek = {};
    savePrefs();
    renderAll();
    scrollToWordSection();
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(function () { scrollToWordSection(); });
    }
  }

  els.title.textContent = book.title;
  els.sub.textContent = book.hint + " · " + book.count + " 词 · 女声读 2 遍，男声读 1 遍";
  document.title = "帆的英检 · " + book.title;

  els.jump.addEventListener("change", function () {
    goSection(els.jump.value);
  });
  els.search.addEventListener("input", function () {
    prefs.query = els.search.value;
    savePrefs();
    renderList();
  });
  els.hideZh.addEventListener("click", function () {
    prefs.hideZh = true;
    peek = {};
    savePrefs();
    renderToggle();
    renderList();
    if (curId) highlight(curId, false);
  });
  els.showZh.addEventListener("click", function () {
    prefs.hideZh = false;
    savePrefs();
    renderToggle();
    renderList();
    if (curId) highlight(curId, false);
  });
  els.speed.addEventListener("change", function () {
    prefs.speed = Number(els.speed.value) || 1;
    savePrefs();
    applyRate();
  });
  els.playDay.addEventListener("click", function () {
    var list = filteredWords();
    if (!list.length) return;
    playQueue(list.map(function (w) { return w.id; }), prefs.query ? "搜索连播" : "本组连播", true);
  });
  els.playAll.addEventListener("click", function () {
    playQueue(words.map(function (w) { return w.id; }), "整册连播", true);
  });
  els.pp.addEventListener("click", function () {
    if (!curId) {
      var list = filteredWords();
      if (list.length) playWord(list[0].id, true, "单词");
      return;
    }
    if (au.paused) tryPlay();
    else au.pause();
    updatePP();
    markExPlaying(playKind === "sentence" ? curId : "");
  });
  els.prev.addEventListener("click", function () { jumpRelative(-1); });
  els.next.addEventListener("click", function () { jumpRelative(1); });
  els.dockPrev.addEventListener("click", function () { jumpRelative(-1); });
  els.dockNext.addEventListener("click", function () { jumpRelative(1); });
  els.dockPp.addEventListener("click", function () { els.pp.click(); });
  els.prevDay.addEventListener("click", function () {
    var secs = book.sections || [];
    var idx = secs.indexOf(prefs.section);
    if (idx > 0) goSection(secs[idx - 1]);
  });
  els.nextDay.addEventListener("click", function () {
    var secs = book.sections || [];
    var idx = secs.indexOf(prefs.section);
    if (idx >= 0 && idx < secs.length - 1) goSection(secs[idx + 1]);
    else if (secs.length) goSection(secs[0]);
  });
  els.list.addEventListener("click", function (ev) {
    var peekBtn = ev.target.closest("[data-peek]");
    if (peekBtn) {
      var pid = peekBtn.getAttribute("data-peek");
      peek[pid] = !peek[pid];
      renderList();
      if (curId) highlight(curId, false);
      return;
    }
    var exBtn = ev.target.closest("[data-ex]");
    if (exBtn) {
      playSentence(exBtn.getAttribute("data-ex"));
      return;
    }
    var card = ev.target.closest(".fan-card");
    if (!card) return;
    var id = card.getAttribute("data-id");
    queue = [id];
    qPos = 0;
    playingAll = false;
    playWord(id, true, "单词");
  });
  els.resumeBtn.addEventListener("click", function () {
    tryPlay();
  });

  au.setAttribute("playsinline", "");
  au.setAttribute("webkit-playsinline", "");
  au.addEventListener("play", updatePP);
  au.addEventListener("pause", updatePP);
  au.addEventListener("ended", function () {
    if (playKind === "sentence") {
      playKind = "";
      markExPlaying("");
      updatePP();
      return;
    }
    if (!playNextInQueue()) updatePP();
  });
  au.addEventListener("loadedmetadata", function () {
    els.t2.textContent = fmt(au.duration);
    applyRate();
  });
  au.addEventListener("timeupdate", function () {
    if (dragging) return;
    var d = au.duration || 0;
    els.t1.textContent = fmt(au.currentTime);
    els.t2.textContent = fmt(d);
    els.seek.value = d ? String(Math.round((au.currentTime / d) * 1000)) : "0";
  });
  els.seek.addEventListener("input", function () {
    dragging = true;
    var d = au.duration || 0;
    els.t1.textContent = fmt((Number(els.seek.value) / 1000) * d);
  });
  els.seek.addEventListener("change", function () {
    dragging = false;
    var d = au.duration || 0;
    if (d) au.currentTime = (Number(els.seek.value) / 1000) * d;
  });

  renderAll();
  applyRate();
})();
