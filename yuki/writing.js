(function () {
  function task(kind, block) {
    var art = document.createElement("article");
    art.className = "wtask";
    var h = document.createElement("h3");
    h.textContent = kind;
    art.appendChild(h);
    var prompt = document.createElement("p");
    prompt.className = "explain";
    prompt.textContent = block.prompt;
    art.appendChild(prompt);
    var phrases = block.phrases || [];
    if (phrases.length) {
      var lab = document.createElement("p");
      lab.className = "mini";
      lab.textContent = "可以借用的说法";
      art.appendChild(lab);
      var ul = document.createElement("ul");
      ul.className = "phrases";
      phrases.forEach(function (item) {
        var text = item, src = "";
        if (item && typeof item === "object") {
          text = item.en || "";
          src = item.audio || "";
        }
        if (typeof text !== "string" || !text) return;
        var li = document.createElement("li");
        li.appendChild(YUKI.playButton(text, YUKI.safeSrc(src), "播放这句"));
        var span = document.createElement("span");
        span.textContent = text;
        li.appendChild(span);
        ul.appendChild(li);
      });
      art.appendChild(ul);
    }
    if (block.model || block.notes) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "reveal";
      btn.textContent = "看范文";
      var model = null;
      if (block.model) {
        model = document.createElement("pre");
        model.className = "model";
        model.hidden = true;
        model.textContent = block.model;
      }
      var nlab = null, notes = null;
      if (block.notes) {
        nlab = document.createElement("p");
        nlab.className = "mini";
        nlab.hidden = true;
        nlab.textContent = "中文笔记";
        notes = document.createElement("p");
        notes.className = "explain";
        notes.hidden = true;
        notes.textContent = block.notes;
      }
      btn.addEventListener("click", function () {
        if (model) model.hidden = false;
        if (nlab) nlab.hidden = false;
        if (notes) notes.hidden = false;
        btn.hidden = true;
      });
      art.appendChild(btn);
      if (model) art.appendChild(model);
      if (nlab) art.appendChild(nlab);
      if (notes) art.appendChild(notes);
    }
    return art;
  }

  YUKI.ready(function () {
    var host = document.getElementById("passage-slot");
    var empty = document.getElementById("empty");
    var list = [];
    YUKI.forLesson(YUKI.passages()).forEach(function (p) {
      var block = YUKI.writingBlock(p);
      if (block) list.push({ passage: p, block: block });
    });
    if (!list.length) return;
    empty.hidden = true;
    list.forEach(function (item) {
      var sec = document.createElement("section");
      sec.className = "pblock";
      var label = item.block.topic ? item.block.topic : "";
      sec.appendChild(YUKI.heading(item.passage, label));
      if (item.block.essay) sec.appendChild(task("英作文", item.block.essay));
      if (item.block.email) sec.appendChild(task("Eメール", item.block.email));
      host.appendChild(sec);
    });
  });
})();
