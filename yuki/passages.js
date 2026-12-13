(function () {
  YUKI.ready(function () {
    var list = YUKI.passages().filter(function (p) { return p && (p.title || p.href); });
    if (!list.length) return;
    var empty = document.getElementById("empty");
    var host = document.getElementById("passage-list");
    if (empty) empty.hidden = true;
    list.forEach(function (p, i) {
      var idOk = p.id && /^[a-z0-9_-]+$/i.test(p.id);
      var href = idOk ? ("lesson.html?id=" + encodeURIComponent(p.id)) : "";
      var card = document.createElement(href ? "a" : "div");
      card.className = "card card-passages";
      if (href) card.href = href;
      var mark = document.createElement("span");
      mark.className = "mark";
      mark.setAttribute("aria-hidden", "true");
      mark.textContent = String(i + 1);
      var txt = document.createElement("span");
      txt.className = "txt";
      var title = document.createElement("span");
      title.className = "card-title";
      title.textContent = p.title || "课文";
      var sub = document.createElement("span");
      sub.className = "card-sub";
      sub.textContent = href ? "课文、单词、单词测试、语法、听力、写作" : "这一课还在整理";
      txt.appendChild(title);
      txt.appendChild(sub);
      var chev = document.createElement("span");
      chev.className = "chev";
      chev.setAttribute("aria-hidden", "true");
      chev.textContent = href ? "›" : "";
      card.appendChild(mark);
      card.appendChild(txt);
      card.appendChild(chev);
      host.appendChild(card);
    });
  });
})();
