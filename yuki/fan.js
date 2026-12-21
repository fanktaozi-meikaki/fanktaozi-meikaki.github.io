/* 帆的英检 · 单词测试
 * Word data comes from vocab_2100_data.js and is reusable.
 * Progress keys are namespaced to 帆 so another person's version will not collide.
 */
(function () {
  var KNOWN_KEY = "fan_eiken_known_v1";
  var PREFS_KEY = "fan_eiken_prefs_v1";
  var PAGE = 40;
  var BOOK_LABEL = {
    1: "第一部分",
    2: "第二部分",
    3: "小学补充"
  };

  var words = Array.isArray(window.VOCAB_2100_WORDS) ? window.VOCAB_2100_WORDS : [];
  var meta = window.VOCAB_2100_META || { counts: { total: words.length, book1: 0, book2: 0, book3: 0 } };
  var known = loadKnown();
  var prefs = loadPrefs();
  var shown = PAGE;
  var exportKind = "known";
  var peek = {};

  var els = {
    known: document.getElementById("cnt-known"),
    unknown: document.getElementById("cnt-unknown"),
    total: document.getElementById("cnt-total"),
    live: document.getElementById("live-line"),
    books: document.getElementById("book-progress"),
    tabs: document.getElementById("book-tabs"),
    pills: document.getElementById("status-pills"),
    jump: document.getElementById("section-jump"),
    search: document.getElementById("search-box"),
    hideZh: document.getElementById("btn-hide-zh"),
    showZh: document.getElementById("btn-show-zh"),
    markGroup: document.getElementById("btn-mark-group"),
    list: document.getElementById("word-list"),
    head: document.getElementById("group-head"),
    more: document.getElementById("btn-more"),
    empty: document.getElementById("list-empty"),
    dayNav: document.getElementById("day-nav"),
    dayNavEnd: document.getElementById("day-nav-end"),
    prevDay: document.getElementById("btn-prev-day"),
    nextDay: document.getElementById("btn-next-day"),
    nextDayMain: document.getElementById("next-day-main"),
    nextDaySub: document.getElementById("next-day-sub"),
    study: document.getElementById("study-view"),
    print: document.getElementById("print-view"),
    printRoot: document.getElementById("print-root"),
    band: document.getElementById("fan-band"),
    modal: document.getElementById("export-modal"),
    exportTitle: document.getElementById("export-title"),
    exportSub: document.getElementById("export-sub"),
    copyStatus: document.getElementById("copy-status"),
    importFile: document.getElementById("import-file")
  };

  function loadKnown() {
    try {
      var raw = localStorage.getItem(KNOWN_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      var set = {};
      if (Array.isArray(arr)) arr.forEach(function (id) { if (typeof id === "string") set[id] = true; });
      return set;
    } catch (e) {
      return {};
    }
  }
  function saveKnown() {
    localStorage.setItem(KNOWN_KEY, JSON.stringify(Object.keys(known).sort()));
  }
  function loadPrefs() {
    var base = { book: 0, status: "all", section: "", query: "", hideZh: false };
    try {
      var raw = localStorage.getItem(PREFS_KEY);
      var obj = raw ? JSON.parse(raw) : {};
      if (obj && typeof obj === "object") {
        if (obj.book === 0 || obj.book === 1 || obj.book === 2 || obj.book === 3) base.book = obj.book;
        if (obj.status === "all" || obj.status === "known" || obj.status === "unknown") base.status = obj.status;
        if (typeof obj.section === "string") base.section = obj.section;
        if (typeof obj.query === "string") base.query = obj.query;
        base.hideZh = !!obj.hideZh;
      }
    } catch (e) {}
    return base;
  }
  function savePrefs() {
    localStorage.setItem(PREFS_KEY, JSON.stringify({
      book: prefs.book,
      status: prefs.status,
      section: prefs.section,
      query: prefs.query,
      hideZh: prefs.hideZh
    }));
  }

  function isKnown(id) { return !!known[id]; }
  function bookWords(book) {
    if (!book) return words;
    return words.filter(function (w) { return w.book === book; });
  }
  function sectionsFor(book) {
    var seen = {};
    var out = [];
    bookWords(book).forEach(function (w) {
      var key = w.book + "|" + w.section;
      if (!seen[key]) {
        seen[key] = true;
        out.push({ book: w.book, section: w.section, group: w.group });
      }
    });
    return out;
  }
  function currentSection() {
    var secs = sectionsFor(prefs.book);
    if (!secs.length) return null;
    var found = secs.filter(function (s) {
      return s.section === prefs.section && (!prefs.book || s.book === prefs.book);
    })[0];
    return found || secs[0];
  }
  function sectionIndex() {
    var secs = sectionsFor(prefs.book);
    var cur = currentSection();
    if (!cur) return -1;
    for (var i = 0; i < secs.length; i++) {
      if (secs[i].book === cur.book && secs[i].section === cur.section) return i;
    }
    return -1;
  }
  function sectionLabel(sec) {
    if (!sec) return "";
    return sec.section;
  }
  function dayNavApplies() {
    var q = (prefs.query || "").trim();
    if (q) return false;
    if (els.print && !els.print.hidden) return false;
    if (els.study && els.study.hidden) return false;
    return sectionIndex() >= 0;
  }

  function filteredWords() {
    var q = (prefs.query || "").trim().toLowerCase();
    var sec = currentSection();
    return words.filter(function (w) {
      if (prefs.book && w.book !== prefs.book) return false;
      if (prefs.status === "known" && !isKnown(w.id)) return false;
      if (prefs.status === "unknown" && isKnown(w.id)) return false;
      if (q) {
        var blob = (w.word + " " + w.meaning + " " + (w.phonetic || "")).toLowerCase();
        if (blob.indexOf(q) === -1) return false;
      } else if (sec) {
        if (w.section !== sec.section || w.book !== sec.book) return false;
      }
      return true;
    });
  }

  function counts() {
    var total = words.length;
    var k = 0;
    words.forEach(function (w) { if (isKnown(w.id)) k += 1; });
    return { known: k, unknown: total - k, total: total };
  }
  function bookCount(book) {
    var list = bookWords(book);
    var k = 0;
    list.forEach(function (w) { if (isKnown(w.id)) k += 1; });
    return { known: k, total: list.length };
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function renderDash() {
    var c = counts();
    els.known.textContent = String(c.known);
    els.unknown.textContent = String(c.unknown);
    els.total.textContent = String(c.total);
    els.live.textContent = "已会 " + c.known + " 词 / 不会 " + c.unknown + " 词 / 总计 " + c.total + " 词";
    var html = "";
    [1, 2, 3].forEach(function (b) {
      var bc = bookCount(b);
      var pct = bc.total ? Math.round(bc.known * 100 / bc.total) : 0;
      var name = b === 1 ? "第一部分·词根" : b === 2 ? "第二部分·直接背" : "小学补充";
      html += '<div class="fan-book-row"><div class="meta"><span>' + name + "</span><span>" +
        bc.known + " / " + bc.total + "</span></div><div class=\"fan-bar\"><i style=\"width:" + pct + '%"></i></div></div>';
    });
    els.books.innerHTML = html;
  }

  function renderTabs() {
    var items = [
      { id: 0, label: "全部" },
      { id: 1, label: "第一部分·词根 (907)" },
      { id: 2, label: "第二部分·直接背 (1193)" },
      { id: 3, label: "小学补充 (283)" }
    ];
    els.tabs.innerHTML = items.map(function (it) {
      return '<button type="button" class="tab' + (prefs.book === it.id ? " on" : "") +
        '" data-book="' + it.id + '" role="tab" aria-selected="' + (prefs.book === it.id) + '">' +
        it.label + "</button>";
    }).join("");
  }

  function renderPills() {
    Array.prototype.forEach.call(els.pills.querySelectorAll(".pill"), function (btn) {
      btn.classList.toggle("on", btn.getAttribute("data-status") === prefs.status);
    });
  }

  function renderJump() {
    var secs = sectionsFor(prefs.book);
    var cur = currentSection();
    els.jump.innerHTML = secs.map(function (s) {
      var label = (prefs.book ? "" : BOOK_LABEL[s.book] + " · ") + s.section;
      var selected = cur && s.book === cur.book && s.section === cur.section ? " selected" : "";
      return '<option value="' + esc(s.book + "|" + s.section) + '"' + selected + ">" + esc(label) + "</option>";
    }).join("");
  }

  function renderToggle() {
    els.hideZh.classList.toggle("on", prefs.hideZh);
    els.showZh.classList.toggle("on", !prefs.hideZh);
    els.hideZh.setAttribute("aria-pressed", prefs.hideZh ? "true" : "false");
    els.showZh.setAttribute("aria-pressed", prefs.hideZh ? "false" : "true");
  }

  function cardHtml(w) {
    var k = isKnown(w.id);
    var hide = prefs.hideZh && !peek[w.id];
    var html = '<button type="button" class="fan-card' + (k ? " known" : "") + (prefs.hideZh ? " hide-zh" : "") +
      (peek[w.id] ? " peeked" : "") + '" data-id="' + esc(w.id) + '" aria-pressed="' + (k ? "true" : "false") + '">';
    html += '<span class="top"><span class="word">' + esc(w.word) + '</span><span class="badge" aria-hidden="true">✓</span></span>';
    html += '<p class="meta">/' + esc(w.phonetic) + "/ · " + esc(w.pos) +
      (w.forms ? " · " + esc(w.forms) : "") + "</p>";
    html += '<p class="zh">' + esc(w.meaning) + "</p>";
    if (w.breakdown) html += '<p class="extra">' + esc(w.breakdown) + "</p>";
    if (w.example) html += '<p class="extra">' + esc(w.example) + "</p>";
    html += "</button>";
    if (prefs.hideZh) {
      html += '<button type="button" class="peek" data-peek="' + esc(w.id) + '">' +
        (peek[w.id] ? "再遮住" : "看一眼中文") + "</button>";
    }
    return html;
  }

  function renderList() {
    var list = filteredWords();
    var sec = currentSection();
    var q = (prefs.query || "").trim();
    if (q) {
      els.head.innerHTML = "<span>搜索结果</span><span class=\"sub\">" + list.length + " 词</span>";
    } else if (sec) {
      els.head.innerHTML = "<span>" + esc((prefs.book ? "" : BOOK_LABEL[sec.book] + " · ") + sec.section) +
        "</span><span class=\"sub\">" + esc(sec.group || "") + " · " + list.length + " 词</span>";
    } else {
      els.head.innerHTML = "";
    }
    var slice = list.slice(0, shown);
    els.list.innerHTML = slice.map(cardHtml).join("");
    els.more.hidden = slice.length >= list.length;
    els.empty.hidden = list.length !== 0;
    var groupKnown = list.length && list.every(function (w) { return isKnown(w.id); });
    els.markGroup.textContent = groupKnown ? "整组取消" : "整组全选";
    renderDayNav();
  }

  function renderDayNav() {
    if (!els.dayNav) return;
    if (!dayNavApplies()) {
      els.dayNav.hidden = true;
      return;
    }
    var secs = sectionsFor(prefs.book);
    var idx = sectionIndex();
    var last = idx >= secs.length - 1;
    var first = idx <= 0;
    els.dayNav.hidden = false;
    els.prevDay.hidden = first;
    els.dayNavEnd.hidden = !last;
    if (last) {
      els.nextDayMain.textContent = "回到第一组";
      els.nextDaySub.textContent = sectionLabel(secs[0]);
      els.nextDay.setAttribute("aria-label", "已是最后一组，回到第一组 " + sectionLabel(secs[0]));
    } else {
      els.nextDayMain.textContent = "Next DAY →";
      els.nextDaySub.textContent = sectionLabel(secs[idx + 1]);
      els.nextDay.setAttribute("aria-label", "Next DAY，下一组 " + sectionLabel(secs[idx + 1]));
    }
  }

  function scrollToDayHeader() {
    var target = els.head || els.study;
    if (!target) return;
    if (target.scrollIntoView) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    var top = target.getBoundingClientRect().top + (window.pageYOffset || 0);
    window.scrollTo(0, Math.max(0, top));
  }

  function jumpToSectionAt(index) {
    var secs = sectionsFor(prefs.book);
    if (!secs.length) return;
    var next = secs[Math.max(0, Math.min(index, secs.length - 1))];
    prefs.section = next.section;
    shown = PAGE;
    savePrefs();
    renderStudy();
    scrollToDayHeader();
  }

  function renderStudy() {
    renderDash();
    renderTabs();
    renderPills();
    renderJump();
    renderToggle();
    renderList();
  }

  function setKnown(id, on) {
    if (on) known[id] = true;
    else delete known[id];
    saveKnown();
  }

  function download(filename, text, mime) {
    var blob = new Blob([text], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function exportRows(kind) {
    return words.filter(function (w) {
      return kind === "known" ? isKnown(w.id) : !isKnown(w.id);
    });
  }
  function csvEscape(s) {
    s = String(s == null ? "" : s);
    if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }
  function toCsv(rows, kind) {
    var lines = ["分册,Day/主题,单词,音标,词性,释义,状态"];
    rows.forEach(function (w) {
      lines.push([
        BOOK_LABEL[w.book],
        w.section,
        w.word,
        "/" + w.phonetic + "/",
        w.pos,
        w.meaning,
        kind === "known" ? "会的" : "不会的"
      ].map(csvEscape).join(","));
    });
    return "\uFEFF" + lines.join("\n");
  }
  function toTxt(rows) {
    return rows.map(function (w) {
      return w.word + "  /" + w.phonetic + "/  " + w.pos + "  " + w.meaning;
    }).join("\n");
  }
  function toJson(rows, kind) {
    return JSON.stringify({
      app: "帆的英检",
      kind: kind === "known" ? "known" : "unknown",
      count: rows.length,
      words: rows.map(function (w) {
        return {
          id: w.id,
          book: w.book,
          section: w.section,
          group: w.group,
          word: w.word,
          phonetic: w.phonetic,
          pos: w.pos,
          meaning: w.meaning
        };
      })
    }, null, 2);
  }
  function fileStem(kind) {
    return kind === "known" ? "帆的英检_会的" : "帆的英检_不会的";
  }

  function openExport(kind) {
    exportKind = kind;
    var rows = exportRows(kind);
    els.exportTitle.textContent = kind === "known" ? "导出会的" : "导出不会的";
    els.exportSub.textContent = (kind === "known" ? "会的 " : "不会的 ") + rows.length + " 词。CSV 带 UTF-8 BOM，方便手机表格打开。";
    els.copyStatus.hidden = true;
    els.modal.hidden = false;
  }
  function closeExport() { els.modal.hidden = true; }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        resolve();
      } catch (e) {
        reject(e);
      }
      ta.remove();
    });
  }

  function renderPrint() {
    var html = "";
    [1, 2, 3].forEach(function (b) {
      var title = b === 1 ? "第一部分 · 词根词缀拆解" : b === 2 ? "第二部分 · 直接背" : "小学基础词补充";
      html += '<section class="fan-print-book"><h3>' + title + "</h3>";
      var last = "";
      bookWords(b).forEach(function (w) {
        if (w.section !== last) {
          if (last) html += "</div>";
          html += '<div class="fan-print-sec"><h4>' + esc(w.section) + (w.group && w.group !== w.section ? " · " + esc(w.group) : "") + "</h4>";
          last = w.section;
        }
        var k = isKnown(w.id);
        html += '<div class="fan-prow ' + (k ? "known" : "unknown") + '"><span class="pw">' +
          (k ? "✓ " : "") + esc(w.word) + '</span><span class="pz">' + esc(w.meaning) + "</span></div>";
      });
      if (last) html += "</div>";
      html += "</section>";
    });
    els.printRoot.innerHTML = html;
  }

  function showPrint(on) {
    els.print.hidden = !on;
    els.study.hidden = on;
    els.band.hidden = on;
    document.getElementById("study-hint").hidden = on;
    document.querySelector(".fan-dash").hidden = on;
    document.getElementById("book-tabs").hidden = on;
    document.getElementById("status-pills").hidden = on;
    document.querySelector(".fan-tools").hidden = on;
    document.querySelector(".fan-toggle-row").hidden = on;
    Array.prototype.forEach.call(document.querySelectorAll(".fan-actions"), function (n) { n.hidden = on; });
    if (on) {
      renderPrint();
      if (els.dayNav) els.dayNav.hidden = true;
    }
    window.scrollTo(0, 0);
  }

  function applyImport(text) {
    var data = JSON.parse(text);
    var ids = [];
    if (Array.isArray(data)) ids = data;
    else if (data && Array.isArray(data.known)) ids = data.known;
    else if (data && Array.isArray(data.ids)) ids = data.ids;
    else if (data && Array.isArray(data.words)) {
      data.words.forEach(function (w) {
        if (typeof w === "string") ids.push(w);
        else if (w && typeof w.id === "string") ids.push(w.id);
      });
      if (data.kind === "unknown") {
        var unknown = {};
        ids.forEach(function (id) { unknown[id] = true; });
        known = {};
        words.forEach(function (w) { if (!unknown[w.id]) known[w.id] = true; });
        saveKnown();
        renderStudy();
        return;
      }
    }
    var valid = {};
    var ok = {};
    words.forEach(function (w) { valid[w.id] = true; });
    ids.forEach(function (id) { if (valid[id]) ok[id] = true; });
    known = ok;
    saveKnown();
    renderStudy();
  }

  els.tabs.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-book]");
    if (!btn) return;
    prefs.book = Number(btn.getAttribute("data-book"));
    prefs.section = "";
    shown = PAGE;
    savePrefs();
    renderStudy();
  });
  els.pills.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-status]");
    if (!btn) return;
    prefs.status = btn.getAttribute("data-status");
    shown = PAGE;
    savePrefs();
    renderStudy();
  });
  els.jump.addEventListener("change", function () {
    var parts = els.jump.value.split("|");
    prefs.section = parts[1] || "";
    if (!prefs.book) prefs.book = 0;
    shown = PAGE;
    savePrefs();
    renderStudy();
  });
  els.search.addEventListener("input", function () {
    prefs.query = els.search.value;
    shown = PAGE;
    savePrefs();
    renderList();
  });
  els.hideZh.addEventListener("click", function () {
    prefs.hideZh = true;
    peek = {};
    savePrefs();
    renderStudy();
  });
  els.showZh.addEventListener("click", function () {
    prefs.hideZh = false;
    peek = {};
    savePrefs();
    renderStudy();
  });
  els.markGroup.addEventListener("click", function () {
    var list = filteredWords();
    var allOn = list.length && list.every(function (w) { return isKnown(w.id); });
    list.forEach(function (w) { setKnown(w.id, !allOn); });
    renderStudy();
  });
  els.list.addEventListener("click", function (e) {
    var peekBtn = e.target.closest("[data-peek]");
    if (peekBtn) {
      var pid = peekBtn.getAttribute("data-peek");
      peek[pid] = !peek[pid];
      renderList();
      return;
    }
    var card = e.target.closest(".fan-card");
    if (!card) return;
    var id = card.getAttribute("data-id");
    setKnown(id, !isKnown(id));
    renderDash();
    renderList();
  });
  els.more.addEventListener("click", function () {
    shown += PAGE;
    renderList();
  });
  els.prevDay.addEventListener("click", function () {
    var idx = sectionIndex();
    if (idx > 0) jumpToSectionAt(idx - 1);
  });
  els.nextDay.addEventListener("click", function () {
    var secs = sectionsFor(prefs.book);
    var idx = sectionIndex();
    if (idx < 0 || !secs.length) return;
    if (idx >= secs.length - 1) jumpToSectionAt(0);
    else jumpToSectionAt(idx + 1);
  });
  document.getElementById("btn-export-known").addEventListener("click", function () { openExport("known"); });
  document.getElementById("btn-export-unknown").addEventListener("click", function () { openExport("unknown"); });
  document.getElementById("exp-close").addEventListener("click", closeExport);
  els.modal.addEventListener("click", function (e) { if (e.target === els.modal) closeExport(); });
  document.getElementById("exp-csv").addEventListener("click", function () {
    var rows = exportRows(exportKind);
    download(fileStem(exportKind) + ".csv", toCsv(rows, exportKind), "text/csv;charset=utf-8");
  });
  document.getElementById("exp-txt").addEventListener("click", function () {
    download(fileStem(exportKind) + ".txt", toTxt(exportRows(exportKind)), "text/plain;charset=utf-8");
  });
  document.getElementById("exp-json").addEventListener("click", function () {
    download(fileStem(exportKind) + ".json", toJson(exportRows(exportKind), exportKind), "application/json;charset=utf-8");
  });
  document.getElementById("exp-copy").addEventListener("click", function () {
    copyText(toTxt(exportRows(exportKind))).then(function () {
      els.copyStatus.hidden = false;
      els.copyStatus.textContent = "已复制到剪贴板。";
    }).catch(function () {
      els.copyStatus.hidden = false;
      els.copyStatus.textContent = "复制失败，请改用下载。";
    });
  });
  document.getElementById("btn-print-view").addEventListener("click", function () { showPrint(true); });
  document.getElementById("btn-back-study").addEventListener("click", function () { showPrint(false); renderStudy(); });
  document.getElementById("btn-print").addEventListener("click", function () { window.print(); });
  document.getElementById("btn-reset").addEventListener("click", function () {
    if (!confirm("确定清空帆的英检进度吗？会的标记都会去掉。")) return;
    known = {};
    saveKnown();
    renderStudy();
  });
  document.getElementById("btn-import").addEventListener("click", function () { els.importFile.click(); });
  els.importFile.addEventListener("change", function () {
    var file = els.importFile.files && els.importFile.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try { applyImport(String(reader.result || "")); }
      catch (e) { alert("进度文件读不出来。"); }
      els.importFile.value = "";
    };
    reader.readAsText(file);
  });

  if (!words.length) {
    els.live.textContent = "词表没有加载出来。";
    return;
  }
  els.search.value = prefs.query || "";
  var start = currentSection();
  if (start) prefs.section = start.section;
  renderStudy();
})();
