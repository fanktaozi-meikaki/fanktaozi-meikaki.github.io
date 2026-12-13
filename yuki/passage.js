/* 一篇课文一个 js 文件。文件里只做这一件事：
 *
 *   window.YUKI_PASSAGES = window.YUKI_PASSAGES || [];
 *   window.YUKI_PASSAGES.push({ ... });
 *
 * 然后把文件名加进 catalog.js 的 YUKI_CATALOG。
 * 下面这些栏目都读同一份对象，不要另抄一份词或句子。
 *
 * {
 *   id: "p1",                    // 唯一，英文或数字
 *   title: "课文标题",
 *   href: "p1.html",             // 课文页。没有可以先省略
 *   audio: "audio/p1.mp3",       // 可选。全文女声，课文页以后用
 *
 *   // (c) 单词：这一篇里标出的词。也给 (b) 单词测试用。
 *   words: [
 *     {
 *       w: "school",
 *       ipa: "/skuːl/",
 *       pos: "n.",
 *       zh: "学校",              // 字符串，或 ["学校", "上学"]
 *       ex: "I go to school.",
 *       exzh: "我去上学。",
 *       // 可选。不写就用 audio/ + 句子的文件名，缺文件时改用语音合成
 *       // audio: "audio/p1-school.mp3",
 *       // exAudio: "audio/p1-school-ex.mp3",
 *       // 单词测试若有多个词性，改用 senses，形状同 quiz 的 D：
 *       // senses: [["n.", ["学校"]], ["v.", ["上学"]]],
 *     },
 *   ],
 *
 *   // (d) 语法：这一篇里出现的点。
 *   // 只写 id 时，解释、例句和小测用 ref-grammar.js 里同 id 的那一条，再加 note。
 *   // 也可以自己写 title / explain / examples / quiz，盖过参考。
 *   // id 现有：present-simple, present-continuous, past-simple, past-continuous,
 *   // future, present-perfect, comparison, infinitive, gerund, passive,
 *   // modal, there-is, conjunction, relative
 *   grammar: [
 *     { id: "present-simple", note: "课文里用 walks 说每天做的事。" },
 *   ],
 *
 *   // 听力：用这一篇的句子。先听，点开才看英文和中文。
 *   listening: {
 *     sentences: [
 *       {
 *         en: "Yuki walks to school.",
 *         zh: "Yuki 走路去上学。",
 *         // 可选小测，二选一：
 *         // check: { type: "choice", q: "她怎么去学校？", choices: ["走路", "坐车"], answer: 0 },
 *         // check: { type: "dictation" },
 *       },
 *     ],
 *   },
 *
 *   // 课文页的「译」：每 2 到 3 句一组，不跨段。
 *   // sentences 是 listening.sentences 的下标，最后一句的句号后面出现按钮。
 *   // zh 可以不写，不写就把这几句的 zh 接成一段。
 *   groups: [
 *     { sentences: [0, 1] },
 *     { sentences: [2, 3, 4], zh: "也可以写成一整段更顺的中文。" },
 *   ],
 *
 *   // 写作：围绕这一篇的题目，英检 3 级的两种写法。范文默认藏着。
 *   writing: {
 *     topic: "去学校",
 *     essay: {
 *       prompt: "你喜欢走路去学校吗？写出一个理由。",
 *       phrases: ["I like walking because ..."],
 *       model: "I like walking to school because I can talk with my friends.",
 *     },
 *     email: {
 *       prompt: "朋友问你明天怎么去学校。写一封短回信。",
 *       phrases: ["Thanks for your email.", "I'm going to take the bus."],
 *       model: "Hi Tom,\n\nThanks for your email. I'm going to take the bus.\n\nYuki",
 *     },
 *   },
 * }
 *
 * 单词、语法页下面的「3级备考参考」不跟某一篇走，分别在 ref-vocab.js 和 ref-grammar.js。
 */
(function (root) {
  var YUKI = root.YUKI = root.YUKI || {};

  YUKI.slug = function (s) {
    return String(s || "").trim().toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
  };

  YUKI.safeSrc = function (h) {
    if (typeof h !== "string" || !h) return "";
    if (/^[a-z0-9._/-]+$/i.test(h) && h.indexOf("..") === -1) return h;
    return "";
  };

  YUKI.passages = function () {
    return Array.isArray(root.YUKI_PASSAGES) ? root.YUKI_PASSAGES : [];
  };

  YUKI.ready = function (fn) {
    var files = (root.YUKI_CATALOG || []).map(YUKI.safeSrc).filter(Boolean);
    var i = 0;
    function next() {
      if (i >= files.length) { YUKI.tuneBack(); YUKI.openRef(); fn(); return; }
      var s = document.createElement("script");
      s.src = files[i++];
      s.onload = next;
      s.onerror = next;
      document.body.appendChild(s);
    }
    next();
  };

  YUKI.normWord = function (item) {
    if (!item) return null;
    if (Array.isArray(item)) {
      if (typeof item[0] !== "string" || !item[0]) return null;
      var zhList = [];
      var pos = "";
      (item[1] || []).forEach(function (sense) {
        if (!Array.isArray(sense)) return;
        if (!pos && typeof sense[0] === "string") pos = sense[0];
        (sense[1] || []).forEach(function (t) { if (typeof t === "string" && t) zhList.push(t); });
      });
      return { w: item[0], ipa: "", pos: pos, zh: zhList, ex: "", exzh: "", audio: "", exAudio: "", say: item[0] };
    }
    if (typeof item.w !== "string" || !item.w) return null;
    var zh = item.zh;
    if ((zh == null || zh === "") && Array.isArray(item.senses)) {
      zh = [];
      item.senses.forEach(function (sense) {
        (sense[1] || []).forEach(function (t) { if (typeof t === "string" && t) zh.push(t); });
      });
    }
    var pos = item.pos || "";
    if (!pos && Array.isArray(item.senses) && item.senses[0]) pos = item.senses[0][0] || "";
    return {
      w: item.w,
      ipa: item.ipa || "",
      pos: pos,
      zh: zh || "",
      ex: item.ex || "",
      exzh: item.exzh || "",
      audio: YUKI.safeSrc(item.audio || ""),
      exAudio: YUKI.safeSrc(item.exAudio || ""),
      say: item.say || item.w
    };
  };

  YUKI.wordCards = function (passage) {
    if (!passage || !Array.isArray(passage.words)) return [];
    return passage.words.map(YUKI.normWord).filter(Boolean);
  };

  YUKI.grammarPoint = function (item) {
    if (!item) return null;
    if (typeof item === "string") item = { id: item };
    var base = null;
    var ref = root.YUKI_GRAMMAR_REF || [];
    if (item.id) {
      for (var i = 0; i < ref.length; i++) if (ref[i].id === item.id) { base = ref[i]; break; }
    }
    if (!base && !item.title && !item.explain) return null;
    return {
      id: item.id || (base && base.id) || "",
      title: item.title || (base && base.title) || "语法",
      note: item.note || "",
      explain: item.explain || (base && base.explain) || "",
      examples: item.examples || (base && base.examples) || [],
      quiz: item.quiz || (base && base.quiz) || []
    };
  };

  YUKI.grammarPoints = function (passage) {
    if (!passage || !Array.isArray(passage.grammar)) return [];
    return passage.grammar.map(YUKI.grammarPoint).filter(Boolean);
  };

  YUKI.listeningSentences = function (passage) {
    var block = passage && passage.listening;
    if (!block || !Array.isArray(block.sentences)) return [];
    return block.sentences.filter(function (s) { return s && typeof s.en === "string" && s.en; });
  };

  YUKI.queryId = function () {
    var q = "";
    try { q = new URLSearchParams(root.location.search).get("id") || ""; } catch (e) { q = ""; }
    return /^[a-z0-9_-]+$/i.test(q) ? q : "";
  };

  YUKI.forLesson = function (list) {
    var id = YUKI.queryId();
    if (!id) return list || [];
    return (list || []).filter(function (p) { return p && p.id === id; });
  };

  YUKI.sentenceGroups = function (passage) {
    var sentences = YUKI.listeningSentences(passage);
    var raw = passage && Array.isArray(passage.groups) ? passage.groups : [];
    var out = [];
    raw.forEach(function (g) {
      if (!g || !Array.isArray(g.sentences)) return;
      var idx = [];
      g.sentences.forEach(function (n) {
        if (typeof n === "number" && sentences[n]) idx.push(n);
      });
      if (!idx.length) return;
      var zh = typeof g.zh === "string" ? g.zh : "";
      if (!zh) zh = idx.map(function (n) { return sentences[n].zh || ""; }).filter(Boolean).join("");
      if (!zh) return;
      out.push({ sentences: idx, zh: zh });
    });
    return out;
  };

  YUKI.tuneBack = function () {
    var id = YUKI.queryId();
    if (!id) return;
    var path = String(root.location.pathname || "");
    if (/lesson\.html$/i.test(path)) return;
    var href = "lesson.html?id=" + encodeURIComponent(id);
    var links = root.document.querySelectorAll("a.back");
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      a.href = href;
      var mark = a.querySelector("span");
      a.textContent = "";
      if (mark) a.appendChild(mark);
      a.appendChild(root.document.createTextNode(" 回这篇"));
    }
  };

  YUKI.openRef = function () {
    var ref = root.document.getElementById("ref");
    if (!ref) return;
    if (YUKI.queryId()) {
      ref.hidden = true;
      var sub = root.document.querySelector(".band .sub");
      if (sub) sub.textContent = "只看这一课。";
      return;
    }
    if (root.location.hash === "#ref") ref.open = true;
  };

  YUKI.writingBlock = function (passage) {
    var w = passage && passage.writing;
    if (!w || typeof w !== "object") return null;
    var essay = w.essay && w.essay.prompt ? w.essay : null;
    var email = w.email && w.email.prompt ? w.email : null;
    if (!essay && !email) return null;
    return { topic: w.topic || "", essay: essay, email: email };
  };

  var speaker = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M4 9h3.2L12 4.5v15L7.2 15H4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 9.2a3.6 3.6 0 0 1 0 5.6M18.2 7a6.2 6.2 0 0 1 0 10"/></svg>';

  YUKI.playButton = function (text, src, label) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "play";
    b.setAttribute("aria-label", label || "播放");
    b.innerHTML = speaker;
    b.addEventListener("click", function () { YUKI.speak(text, src); });
    return b;
  };

  var audioEl = null;
  function fallback(text) {
    if (!root.speechSynthesis) return;
    var u = new SpeechSynthesisUtterance(text);
    u.lang = "en-GB";
    u.rate = 0.95;
    var vs = speechSynthesis.getVoices() || [];
    var fem = null, gb = null, en = null, i;
    for (i = 0; i < vs.length; i++) {
      if (/en-GB/i.test(vs[i].lang) && /female|sonia|libby|serena|kate|fiona|martha/i.test(vs[i].name)) fem = vs[i];
      else if (/en-GB/i.test(vs[i].lang) && !gb) gb = vs[i];
      else if (/^en/i.test(vs[i].lang) && !en) en = vs[i];
    }
    u.voice = fem || gb || en || null;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }
  if (root.speechSynthesis) {
    speechSynthesis.getVoices();
    speechSynthesis.onvoiceschanged = function () { speechSynthesis.getVoices(); };
  }

  YUKI.speak = function (text, src) {
    var say = String(text || "").trim();
    if (!say) return;
    var url = src || ("audio/" + YUKI.slug(say) + ".mp3");
    if (!audioEl) {
      audioEl = document.createElement("audio");
      audioEl.setAttribute("playsinline", "");
      audioEl.preload = "none";
      document.body.appendChild(audioEl);
    }
    audioEl.onerror = function () { fallback(say); };
    audioEl.src = url;
    var p = audioEl.play();
    if (p && p.catch) p.catch(function () { fallback(say); });
  };

  function heading(passage, countText) {
    var h = document.createElement("h2");
    h.className = "glabel";
    var title = passage.title || "课文";
    var href = YUKI.safeSrc(passage.href || "");
    if (href) {
      var a = document.createElement("a");
      a.href = href;
      a.textContent = title;
      h.appendChild(a);
    } else {
      var span = document.createElement("span");
      span.className = "gtitle";
      span.textContent = title;
      h.appendChild(span);
    }
    if (countText) {
      var c = document.createElement("span");
      c.className = "gcount";
      c.textContent = countText;
      h.appendChild(c);
    }
    return h;
  }
  YUKI.heading = heading;

  YUKI.wordCard = function (w) {
    var art = document.createElement("article");
    art.className = "wcard";
    var top = document.createElement("div");
    top.className = "wtop";
    top.appendChild(YUKI.playButton(w.say || w.w, w.audio, "播放 " + w.w));
    var main = document.createElement("div");
    main.className = "wmain";
    var name = document.createElement("p");
    name.className = "wname";
    var strong = document.createElement("strong");
    strong.textContent = w.w;
    name.appendChild(strong);
    if (w.pos) {
      var pos = document.createElement("span");
      pos.className = "wpos";
      pos.textContent = w.pos;
      name.appendChild(pos);
    }
    main.appendChild(name);
    if (w.ipa) {
      var ipa = document.createElement("p");
      ipa.className = "ipa";
      ipa.textContent = w.ipa;
      main.appendChild(ipa);
    }
    var zhText = Array.isArray(w.zh) ? w.zh.join("；") : (w.zh || "");
    if (zhText) {
      var zh = document.createElement("p");
      zh.className = "wzh";
      zh.textContent = zhText;
      main.appendChild(zh);
    }
    top.appendChild(main);
    art.appendChild(top);
    if (w.ex) {
      var ex = document.createElement("div");
      ex.className = "wex";
      ex.appendChild(YUKI.playButton(w.ex, w.exAudio, "播放例句"));
      var lines = document.createElement("div");
      var en = document.createElement("p");
      en.className = "wen";
      en.textContent = w.ex;
      lines.appendChild(en);
      if (w.exzh) {
        var z = document.createElement("p");
        z.className = "wexzh";
        z.textContent = w.exzh;
        lines.appendChild(z);
      }
      ex.appendChild(lines);
      art.appendChild(ex);
    }
    return art;
  };

  function fillExamples(box, examples) {
    (examples || []).forEach(function (ex) {
      if (!ex || !ex.en) return;
      var row = document.createElement("div");
      row.className = "wex";
      row.appendChild(YUKI.playButton(ex.en, YUKI.safeSrc(ex.audio || ""), "播放例句"));
      var lines = document.createElement("div");
      var en = document.createElement("p");
      en.className = "wen";
      en.textContent = ex.en;
      lines.appendChild(en);
      if (ex.zh) {
        var z = document.createElement("p");
        z.className = "wexzh";
        z.textContent = ex.zh;
        lines.appendChild(z);
      }
      row.appendChild(lines);
      box.appendChild(row);
    });
  }

  function fillQuiz(box, quiz) {
    (quiz || []).forEach(function (q) {
      if (!q || !q.q) return;
      var block = document.createElement("div");
      block.className = "qblock";
      var prompt = document.createElement("p");
      prompt.className = "qprompt";
      prompt.textContent = q.q;
      block.appendChild(prompt);
      if (q.type === "choice" && Array.isArray(q.choices)) {
        var choices = document.createElement("div");
        choices.className = "choices";
        q.choices.forEach(function (text, i) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "choice";
          b.textContent = text;
          b.addEventListener("click", function () {
            var all = choices.querySelectorAll(".choice");
            for (var k = 0; k < all.length; k++) all[k].classList.remove("ok", "bad");
            b.classList.add(i === q.answer ? "ok" : "bad");
            if (i !== q.answer && all[q.answer]) all[q.answer].classList.add("ok");
            var note = block.querySelector(".qnote");
            if (!note) {
              note = document.createElement("p");
              note.className = "qnote";
              block.appendChild(note);
            }
            note.textContent = i === q.answer ? "对了。" : "再看一看。答案是 " + q.choices[q.answer] + "。";
          });
          choices.appendChild(b);
        });
        block.appendChild(choices);
      } else {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "reveal";
        btn.textContent = "看答案";
        var ans = document.createElement("p");
        ans.className = "answer";
        ans.hidden = true;
        ans.textContent = q.answer || "";
        btn.addEventListener("click", function () {
          ans.hidden = false;
          btn.hidden = true;
        });
        block.appendChild(btn);
        block.appendChild(ans);
      }
      box.appendChild(block);
    });
  }

  YUKI.fillPoint = function (box, point) {
    if (point.note) {
      var note = document.createElement("p");
      note.className = "pnote";
      note.textContent = point.note;
      box.appendChild(note);
    }
    if (point.explain) {
      var exp = document.createElement("p");
      exp.className = "explain";
      exp.textContent = point.explain;
      box.appendChild(exp);
    }
    if (point.examples && point.examples.length) {
      var lab = document.createElement("p");
      lab.className = "mini";
      lab.textContent = "例句";
      box.appendChild(lab);
      fillExamples(box, point.examples);
    }
    if (point.quiz && point.quiz.length) {
      var qlab = document.createElement("p");
      qlab.className = "mini";
      qlab.textContent = "自己查一查";
      box.appendChild(qlab);
      fillQuiz(box, point.quiz);
    }
  };

  YUKI.pointDetails = function (point) {
    var det = document.createElement("details");
    det.className = "gpoint";
    var sum = document.createElement("summary");
    sum.textContent = point.title;
    det.appendChild(sum);
    var body = document.createElement("div");
    body.className = "gbody";
    YUKI.fillPoint(body, point);
    det.appendChild(body);
    return det;
  };
})(typeof window !== "undefined" ? window : globalThis);
