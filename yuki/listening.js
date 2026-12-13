(function () {
  function sentenceCard(s) {
    var art = document.createElement("article");
    art.className = "lcard";
    var row = document.createElement("div");
    row.className = "wtop";
    row.appendChild(YUKI.playButton(s.en, YUKI.safeSrc(s.audio || ""), "播放这句话"));
    var side = document.createElement("div");
    side.className = "wmain";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "reveal";
    btn.textContent = "看句子";
    var shown = document.createElement("div");
    shown.hidden = true;
    var en = document.createElement("p");
    en.className = "wen";
    en.textContent = s.en;
    shown.appendChild(en);
    if (s.zh) {
      var zh = document.createElement("p");
      zh.className = "wexzh";
      zh.textContent = s.zh;
      shown.appendChild(zh);
    }
    btn.addEventListener("click", function () {
      shown.hidden = false;
      btn.hidden = true;
    });
    side.appendChild(btn);
    side.appendChild(shown);
    row.appendChild(side);
    art.appendChild(row);
    var check = s.check;
    if (check && check.type === "choice" && Array.isArray(check.choices)) {
      var q = document.createElement("p");
      q.className = "qprompt";
      q.textContent = check.q || "听完选一选。";
      art.appendChild(q);
      var choices = document.createElement("div");
      choices.className = "choices";
      check.choices.forEach(function (text, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "choice";
        b.textContent = text;
        b.addEventListener("click", function () {
          var all = choices.querySelectorAll(".choice");
          for (var k = 0; k < all.length; k++) all[k].classList.remove("ok", "bad");
          b.classList.add(i === check.answer ? "ok" : "bad");
          if (i !== check.answer && all[check.answer]) all[check.answer].classList.add("ok");
        });
        choices.appendChild(b);
      });
      art.appendChild(choices);
    } else if (check && check.type === "dictation") {
      var form = document.createElement("form");
      form.className = "dictrow";
      form.addEventListener("submit", function (e) { e.preventDefault(); });
      var input = document.createElement("input");
      input.className = "dict";
      input.type = "text";
      input.autocomplete = "off";
      input.autocapitalize = "off";
      input.spellcheck = false;
      input.setAttribute("aria-label", "把听到的句子打出来");
      input.placeholder = "把听到的句子打出来";
      var go = document.createElement("button");
      go.type = "button";
      go.className = "reveal";
      go.textContent = "对一下";
      var note = document.createElement("p");
      note.className = "qnote";
      note.hidden = true;
      function norm(t) { return String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
      go.addEventListener("click", function () {
        note.hidden = false;
        if (norm(input.value) && norm(input.value) === norm(s.en)) note.textContent = "对了。";
        else note.textContent = "再听一次。句子是：" + s.en;
      });
      form.appendChild(input);
      form.appendChild(go);
      art.appendChild(form);
      art.appendChild(note);
    }
    return art;
  }

  YUKI.ready(function () {
    var host = document.getElementById("passage-slot");
    var empty = document.getElementById("empty");
    var list = YUKI.forLesson(YUKI.passages().filter(function (p) { return YUKI.listeningSentences(p).length; }));
    if (!list.length) return;
    empty.hidden = true;
    list.forEach(function (p) {
      var lines = YUKI.listeningSentences(p);
      var sec = document.createElement("section");
      sec.className = "pblock";
      sec.appendChild(YUKI.heading(p, lines.length + " 句"));
      lines.forEach(function (s) { sec.appendChild(sentenceCard(s)); });
      host.appendChild(sec);
    });
  });
})();
