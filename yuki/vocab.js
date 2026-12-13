(function () {
  function renderPassages() {
    var host = document.getElementById("passage-slot");
    var empty = document.getElementById("empty");
    var list = YUKI.forLesson(YUKI.passages().filter(function (p) { return YUKI.wordCards(p).length; }));
    if (!list.length) return;
    empty.hidden = true;
    list.forEach(function (p) {
      var words = YUKI.wordCards(p);
      var sec = document.createElement("section");
      sec.className = "pblock";
      sec.appendChild(YUKI.heading(p, words.length + " 个词"));
      words.forEach(function (w) { sec.appendChild(YUKI.wordCard(w)); });
      host.appendChild(sec);
    });
  }
  function renderRef() {
    var body = document.getElementById("ref-body");
    var themes = window.YUKI_VOCAB_REF || [];
    var n = 0;
    themes.forEach(function (theme) { n += (theme.words || []).length; });
    var note = document.createElement("p");
    note.className = "ref-note";
    note.textContent = "下面是英检 3 级常见的 " + n + " 个词，不跟某一篇课文走。发音是英式女声。课文里标出的词会排在上面。";
    body.appendChild(note);
    themes.forEach(function (theme) {
      var det = document.createElement("details");
      det.className = "theme";
      var sum = document.createElement("summary");
      sum.textContent = theme.theme + " · " + (theme.words || []).length;
      det.appendChild(sum);
      var box = document.createElement("div");
      box.className = "gbody";
      (theme.words || []).forEach(function (item) {
        var w = YUKI.normWord(item);
        if (w) box.appendChild(YUKI.wordCard(w));
      });
      det.appendChild(box);
      body.appendChild(det);
    });
  }
  YUKI.ready(function () {
    renderPassages();
    renderRef();
  });
})();
