/* 单词测试。词从课文数据来，格式见 passage.js。也仍接受旧的数组形状：
 *   ["english", [["n.", ["中文意思"]]]]
 */
(function () {
  function start() {
  var raw = window.YUKI_PASSAGES;
  if (!Array.isArray(raw)) return;
  if (window.YUKI && YUKI.queryId && YUKI.queryId()) {
    var onlyId = YUKI.queryId();
    raw = raw.filter(function (g) { return g && g.id === onlyId; });
  }

  function safeHref(h) {
    if (typeof h !== "string") return "";
    if (/^[a-z0-9._/-]+$/i.test(h) && h.indexOf("..") === -1) return h;
    return "";
  }
  function asTuple(item) {
    if (Array.isArray(item) && typeof item[0] === "string" && item[0] && Array.isArray(item[1])) return item;
    if (item && typeof item.w === "string" && item.w && Array.isArray(item.senses) && item.senses.length) return [item.w, item.senses];
    var n = window.YUKI && YUKI.normWord ? YUKI.normWord(item) : null;
    if (!n) return null;
    var zh = Array.isArray(n.zh) ? n.zh.filter(Boolean) : (n.zh ? [n.zh] : []);
    if (!zh.length) return null;
    return [n.w, [[n.pos || "", zh]]];
  }

  var flat = [];
  var groups = [];
  raw.forEach(function (g) {
    if (!g || !Array.isArray(g.words)) return;
    var words = [];
    g.words.forEach(function (item) {
      var tuple = asTuple(item);
      if (tuple) words.push(tuple);
    });
    if (!words.length) return;
    var ids = [];
    words.forEach(function (w) {
      ids.push(flat.length);
      flat.push({ w: w[0], senses: w[1] });
    });
    groups.push({
      title: typeof g.title === "string" && g.title ? g.title : "课文",
      href: safeHref(g.href),
      ids: ids
    });
  });
  if (!flat.length) return;

  var flatM = flat.map(function (item) {
    var a = [];
    item.senses.forEach(function (sense) {
      if (!Array.isArray(sense) || !Array.isArray(sense[1])) return;
      var pos = typeof sense[0] === "string" ? sense[0] : "";
      sense[1].forEach(function (t) {
        if (typeof t === "string" && t) a.push([pos, t]);
      });
    });
    return a;
  });

  var NCOL = 8, mode = "en", open = {}, marked = {}, pinOn = false;
  var orders = groups.map(function (g) { return g.ids.slice(); });
  var pick = [];
  var root = document.getElementById("groups");
  var modeEl = document.getElementById("mode");
  var cntEl = document.getElementById("cnt");

  document.body.classList.add("has-words");
  var band = document.querySelector(".band");
  if (band) band.hidden = true;
  document.getElementById("quizbar").hidden = false;
  document.getElementById("hint").hidden = false;
  document.getElementById("empty").hidden = true;
  root.hidden = false;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function mask(t) {
    var r = t.replace(/[（(][^）)]*[A-Za-z][^）)]*[）)]/g, "").trim();
    return r || t;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pickMeaning(i, avoid) {
    var n = flatM[i].length;
    if (n < 2) return 0;
    var k;
    do { k = Math.floor(Math.random() * n); } while (k === avoid);
    return k;
  }
  function pickAll() {
    for (var i = 0; i < flat.length; i++) pick[i] = pickMeaning(i, -1);
  }
  function posHtml(p) { return p ? '<span class="pos">' + esc(p) + "</span>" : ""; }
  function fullHtml(i) {
    var h = "", seen = {};
    flat[i].senses.forEach(function (sense) {
      if (!Array.isArray(sense) || !Array.isArray(sense[1])) return;
      var pos = typeof sense[0] === "string" ? sense[0] : "";
      var bits = sense[1].filter(function (t) { return typeof t === "string" && t; });
      if (!bits.length) return;
      var key = pos + "\0" + bits.join("；");
      if (seen[key]) return;
      seen[key] = 1;
      h += '<span class="ln">' + posHtml(pos) + esc(bits.join("；")) + "</span>";
    });
    return h;
  }
  function tileHtml(i, pos) {
    var isOpen = !!open[i];
    var word = flat[i].w;
    var cls = "tile c" + (pos % NCOL) + (mode === "zh" ? " zh" : " en") + (isOpen ? " open" : "");
    var inner;
    if (mode === "en") {
      inner = '<span class="w">' + esc(word) + "</span>" + (isOpen ? '<span class="ans">' + fullHtml(i) + "</span>" : "");
    } else {
      var m = flatM[i][pick[i]] || ["", word];
      inner = '<span class="q">' + posHtml(m[0]) + esc(mask(m[1] || "")) + "</span>" +
        (isOpen ? '<span class="ans en">' + esc(word) + '</span><span class="ans">' + fullHtml(i) + "</span>" : "");
    }
    if (marked[i]) cls += " marked";
    var badge = '<span class="mk" data-mk="1" role="button" aria-label="取消 ❌ 标记"><span class="xb" aria-hidden="true"><svg viewBox="0 0 12 12" width="11" height="11"><path d="M2.6 2.6l6.8 6.8M9.4 2.6L2.6 9.4" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/></svg></span></span>';
    return '<div class="' + cls + '" role="button" tabindex="0" data-i="' + i + '" aria-expanded="' + (isOpen ? "true" : "false") + '">' + badge + inner + "</div>";
  }
  function countMarked() {
    var c = 0;
    for (var k in marked) c++;
    return c;
  }
  function orderedIds(gi) {
    var ids = orders[gi].slice();
    if (!pinOn) return { ids: ids, nTop: 0 };
    var top = [], rest = [];
    ids.forEach(function (id) { (marked[id] ? top : rest).push(id); });
    return { ids: top.concat(rest), nTop: top.length };
  }
  function updateCnt() {
    var c = countMarked();
    if (c === 0) {
      cntEl.className = "cnt";
      cntEl.textContent = "❌ 0";
      cntEl.setAttribute("aria-disabled", "true");
      cntEl.setAttribute("aria-pressed", "false");
    } else if (pinOn) {
      cntEl.className = "cnt on";
      cntEl.textContent = "📌 已置顶 (" + c + ")";
      cntEl.setAttribute("aria-disabled", "false");
      cntEl.setAttribute("aria-pressed", "true");
    } else {
      cntEl.className = "cnt has";
      cntEl.textContent = "❌ " + c + " · 置顶";
      cntEl.setAttribute("aria-disabled", "false");
      cntEl.setAttribute("aria-pressed", "false");
    }
  }
  function render() {
    var html = "";
    groups.forEach(function (g, gi) {
      var view = orderedIds(gi);
      var title = g.href
        ? '<a href="' + esc(g.href) + '">' + esc(g.title) + "</a>"
        : '<span class="gtitle">' + esc(g.title) + "</span>";
      html += '<section class="pgroup"><h2 class="glabel" id="g' + gi + '">' + title +
        '<span class="gcount">' + g.ids.length + " 个词</span></h2>";
      html += '<div class="grid" aria-labelledby="g' + gi + '">';
      view.ids.forEach(function (id, p) {
        if (pinOn && p === view.nTop && view.nTop > 0) {
          html += '<button type="button" class="pindiv"><span class="tx">上面是打了 ❌ 的词（' + view.nTop + " 个）· 点这里取消置顶</span></button>";
        }
        html += tileHtml(id, p);
      });
      html += "</div></section>";
    });
    root.innerHTML = html;
    modeEl.textContent = mode === "en" ? "英 → 中" : "中 → 英";
    updateCnt();
  }
  function setMarked(i, on) {
    if (on) marked[i] = true;
    else delete marked[i];
    if (pinOn && countMarked() === 0) pinOn = false;
    render();
    if (navigator.vibrate) { try { navigator.vibrate(15); } catch (e) {} }
  }
  function toggleOpen(t) {
    var i = +t.getAttribute("data-i");
    open[i] = !open[i];
    if (!open[i]) delete open[i];
    var pos = Array.prototype.indexOf.call(t.parentNode.querySelectorAll(".tile"), t);
    var tmp = document.createElement("div");
    tmp.innerHTML = tileHtml(i, pos < 0 ? 0 : pos);
    t.parentNode.replaceChild(tmp.firstChild, t);
  }

  var suppressClick = false, suppressTimer = null;
  function armSuppress() {
    suppressClick = true;
    clearTimeout(suppressTimer);
    suppressTimer = setTimeout(function () { suppressClick = false; }, 700);
  }
  root.addEventListener("click", function (e) {
    if (suppressClick) {
      suppressClick = false;
      clearTimeout(suppressTimer);
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (e.target.closest(".pindiv")) { pinOn = false; render(); return; }
    var mk = e.target.closest(".mk");
    if (mk) {
      e.stopPropagation();
      e.preventDefault();
      setMarked(+mk.closest(".tile").getAttribute("data-i"), false);
      return;
    }
    var t = e.target.closest(".tile");
    if (!t) return;
    toggleOpen(t);
  });
  root.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var t = e.target.closest(".tile");
    if (!t || e.target !== t) return;
    e.preventDefault();
    if (e.shiftKey) setMarked(+t.getAttribute("data-i"), !marked[+t.getAttribute("data-i")]);
    else toggleOpen(t);
  });

  var LP_MS = 400, LP_MOVE = 10, lpTimer = null, lpTile = null, lpX = 0, lpY = 0, lpMoved = false;
  function lpCancel() {
    if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; }
    if (lpTile) { lpTile.classList.remove("pressing"); lpTile = null; }
  }
  root.addEventListener("pointerdown", function (e) {
    suppressClick = false;
    clearTimeout(suppressTimer);
    lpMoved = false;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.target.closest(".mk") || e.target.closest(".pindiv")) return;
    var t = e.target.closest(".tile");
    if (!t) return;
    lpCancel();
    lpTile = t;
    lpX = e.clientX;
    lpY = e.clientY;
    lpTimer = setTimeout(function () {
      lpTimer = null;
      var tt = lpTile;
      lpTile = null;
      if (!tt || !tt.isConnected) return;
      tt.classList.remove("pressing");
      armSuppress();
      var i = +tt.getAttribute("data-i");
      setMarked(i, !marked[i]);
    }, LP_MS);
    setTimeout(function () { if (lpTile === t && lpTimer) t.classList.add("pressing"); }, 140);
  });
  root.addEventListener("pointermove", function (e) {
    if (!lpTimer) return;
    var dx = e.clientX - lpX, dy = e.clientY - lpY;
    if (dx * dx + dy * dy > LP_MOVE * LP_MOVE) { lpCancel(); lpMoved = true; }
  });
  root.addEventListener("pointerup", function () {
    lpCancel();
    if (lpMoved) { lpMoved = false; armSuppress(); }
  });
  root.addEventListener("pointercancel", lpCancel);
  root.addEventListener("pointerleave", lpCancel);
  window.addEventListener("scroll", lpCancel, { passive: true });
  root.addEventListener("contextmenu", function (e) { if (e.target.closest(".tile")) e.preventDefault(); });
  root.addEventListener("selectstart", function (e) { if (e.target.closest(".tile")) e.preventDefault(); });

  cntEl.addEventListener("click", function () {
    if (countMarked() === 0) return;
    pinOn = !pinOn;
    render();
    if (pinOn) window.scrollTo({ top: 0, behavior: "smooth" });
  });
  document.getElementById("flip").addEventListener("click", function () {
    mode = mode === "en" ? "zh" : "en";
    open = {};
    if (mode === "zh") pickAll();
    render();
  });
  document.getElementById("shuffle").addEventListener("click", function () {
    orders.forEach(shuffle);
    open = {};
    marked = {};
    pinOn = false;
    if (mode === "zh") {
      for (var i = 0; i < flat.length; i++) pick[i] = pickMeaning(i, pick[i]);
    }
    render();
    window.scrollTo(0, 0);
  });

  pickAll();
  render();
  window.__quiz = {
    N: flat.length,
    groups: groups.length,
    state: function () {
      return {
        mode: mode,
        pin: pinOn,
        marked: Object.keys(marked),
        orders: orders.map(function (a) { return a.slice(); })
      };
    }
  };
  }
  if (window.YUKI && typeof YUKI.ready === "function") YUKI.ready(start);
  else start();
})();
