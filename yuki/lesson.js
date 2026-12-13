(function () {
  function card(href, cls, title, sub) {
    var a = document.createElement("a");
    a.className = "card " + cls;
    a.href = href;
    var txt = document.createElement("span");
    txt.className = "txt";
    var h = document.createElement("span");
    h.className = "card-title";
    h.textContent = title;
    var s = document.createElement("span");
    s.className = "card-sub";
    s.textContent = sub;
    txt.appendChild(h);
    txt.appendChild(s);
    var chev = document.createElement("span");
    chev.className = "chev";
    chev.setAttribute("aria-hidden", "true");
    chev.textContent = "›";
    a.appendChild(txt);
    a.appendChild(chev);
    return a;
  }

  YUKI.ready(function () {
    var id = YUKI.queryId();
    var passage = null;
    YUKI.passages().forEach(function (p) { if (p && p.id === id) passage = p; });
    var host = document.getElementById("hub");
    var empty = document.getElementById("empty");
    if (!passage) {
      empty.hidden = false;
      document.getElementById("title").textContent = "没有这一课";
      return;
    }
    document.title = (passage.title || "这一课") + " · YUKI的英检复习";
    document.getElementById("title").textContent = passage.title || "这一课";
    var q = "id=" + encodeURIComponent(passage.id);
    var story = YUKI.safeSrc(passage.href || "");
    if (story) host.appendChild(card(story, "card-passages", "课文", "听全文，点绿色的词。句尾的「译」可以看中文。"));
    host.appendChild(card("vocab.html?" + q, "card-vocab", "单词", "只看这一课标出的词。"));
    host.appendChild(card("wordtest.html?" + q, "card-wordtest", "单词测试", "用这一课的词自己查一查。"));
    host.appendChild(card("grammar.html?" + q, "card-grammar", "语法", "只看这一课里出现的语法。"));
    host.appendChild(card("listening.html?" + q, "card-listening", "听力", "一句一句听这一课。"));
    host.appendChild(card("writing.html?" + q, "card-writing", "写作", "这一课的英作文和 Eメール。"));
    if (story) host.appendChild(card(story + "#pair", "card-reading", "读完查一查", "Pair Questions 和 Test Yourself。"));
  });
})();
