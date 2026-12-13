(function () {
  function renderPassages() {
    var host = document.getElementById("passage-slot");
    var empty = document.getElementById("empty");
    var list = YUKI.forLesson(YUKI.passages().filter(function (p) { return YUKI.grammarPoints(p).length; }));
    if (!list.length) return;
    empty.hidden = true;
    list.forEach(function (p) {
      var points = YUKI.grammarPoints(p);
      var sec = document.createElement("section");
      sec.className = "pblock";
      sec.appendChild(YUKI.heading(p, points.length + " 个点"));
      points.forEach(function (point) { sec.appendChild(YUKI.pointDetails(point)); });
      host.appendChild(sec);
    });
  }
  function renderRef() {
    var body = document.getElementById("ref-body");
    var points = window.YUKI_GRAMMAR_REF || [];
    var note = document.createElement("p");
    note.className = "ref-note";
    note.textContent = "下面是英检 3 级常考的语法，不跟某一篇课文走。点开一条就能看讲解、例句和小测。课文里出现的语法会排在上面。";
    body.appendChild(note);
    points.forEach(function (item) {
      var point = YUKI.grammarPoint(item);
      if (point) body.appendChild(YUKI.pointDetails(point));
    });
  }
  YUKI.ready(function () {
    renderPassages();
    renderRef();
  });
})();
