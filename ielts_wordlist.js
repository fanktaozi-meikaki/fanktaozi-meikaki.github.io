/* 本文划线单词表：收集正文里的绿色标注词和青绿高频词。 */
(function(){
  const root=document.getElementById("wlist");
  if(!root || !window.ARTICLE || !window.LEX) return;

  function normHF(w){return String(w).toLowerCase().replace(/[^a-z]/g,"")}
  function isHF(w){
    const n=normHF(w);
    return n.length>=3 && window.HF && HF[n]===1;
  }
  function concise(text){
    const s=String(text||"").replace(/\s+/g," ").trim();
    if(!s) return "";
    const m=s.match(/^[^。！？；]+[。！？；]?/);
    return (m?m[0]:s).trim();
  }
  function hfCard(surface){
    const n=normHF(surface);
    const gid=window.HF_GREEN && HF_GREEN[n];
    if(gid && LEX[gid]) return {kind:"green", id:gid, data:LEX[gid]};
    const id=window.HF_LEMMA && HF_LEMMA[n];
    if(id && window.HFC && HFC[id]) return {kind:"hf", id:id, data:HFC[id]};
    return null;
  }

  function collect(){
    const items=[];
    const byKey=new Map();
    function add(item){
      const old=byKey.get(item.key);
      if(old){
        old.green=old.green||item.green;
        old.hf=old.hf||item.hf;
        if(item.green && item.zh) old.zh=item.zh;
        else if(!old.zh && item.zh) old.zh=item.zh;
        if(item.green && item.open) old.open=item.open;
        else if(!old.open && item.open) old.open=item.open;
        if(item.green && item.say) old.say=item.say;
        else if(!old.say && item.say) old.say=item.say;
        if(item.green) old.word=item.word;
        return old;
      }
      if(item.green){
        const n=normHF(item.word);
        const prev=n && items.find(it=>normHF(it.word)===n);
        if(prev){
          prev.green=true;
          prev.hf=prev.hf||item.hf;
          if(item.zh) prev.zh=item.zh;
          if(item.open) prev.open=item.open;
          if(item.say) prev.say=item.say;
          prev.word=item.word;
          byKey.set(item.key, prev);
          return prev;
        }
      }
      byKey.set(item.key, item);
      items.push(item);
      return item;
    }
    function addHF(surface, greenItem){
      if(!isHF(surface)) return;
      const n=normHF(surface);
      if(greenItem && normHF(greenItem.word)===n){
        greenItem.hf=true;
        return;
      }
      const exist=items.find(it=>normHF(it.word)===n);
      if(exist){
        exist.hf=true;
        return;
      }
      const card=hfCard(surface);
      add({
        key:"h:"+n,
        word:surface,
        green:false,
        hf:true,
        zh:concise(card && card.data && card.data.ctx),
        say:(card && card.data && (card.data.say||card.data.word)) || surface,
        open:card ? card : null
      });
    }
    function scanText(text, greenItem){
      const wr=/[A-Za-z]+(?:['’][A-Za-z]+)?/g;
      let wm;
      while((wm=wr.exec(text||""))) addHF(wm[0], greenItem);
    }

    (ARTICLE.sentences||[]).forEach(raw=>{
      const re=/\{([^{}]+)\}/g;
      let i=0, m;
      while((m=re.exec(raw))){
        if(m.index>i) scanText(raw.slice(i,m.index), null);
        const tok=m[1];
        if(tok.charAt(0)==="#" || /^\*+$/.test(tok)){
          i=m.index+m[0].length;
          continue;
        }
        let id=tok, show=null;
        const bar=tok.indexOf("|");
        if(bar>=0){ id=tok.slice(0,bar); show=tok.slice(bar+1); }
        const data=LEX[id]||null;
        const word=show || (data && data.word) || id;
        const item=add({
          key:"g:"+id,
          word:word,
          green:true,
          hf:isHF(word),
          zh:concise(data && data.ctx),
          say:(data && (data.say||data.word)) || word,
          open:{kind:"green", id:id, data:data}
        });
        scanText(word, item);
        i=m.index+m[0].length;
      }
      if(i<raw.length) scanText(raw.slice(i), null);
    });
    return items;
  }

  const items=collect();
  let filter="all";

  function counts(){
    return {
      all:items.length,
      green:items.filter(it=>it.green).length,
      hf:items.filter(it=>it.hf).length
    };
  }
  function visible(){
    if(filter==="green") return items.filter(it=>it.green);
    if(filter==="hf") return items.filter(it=>it.hf);
    return items;
  }

  function openItem(it){
    if(!it || !it.open) return;
    if(typeof closeLink==="function") closeLink();
    if(it.open.kind==="green" && typeof openWord==="function") openWord(it.open.id);
    else if(it.open.kind==="hf" && typeof openHfCard==="function") openHfCard(it.open.id);
    else if(typeof openHF==="function") openHF(it.word);
  }

  function render(){
    const c=counts();
    root.innerHTML="";
    const h=document.createElement("h2");
    h.id="wlist-title";
    h.textContent="本文划线单词表";
    root.appendChild(h);
    const lead=document.createElement("p");
    lead.className="wlead";
    lead.textContent="绿色是本文重点词，青绿是雅思高频词。同一词只列第一次出现。点单词打开原来的详解卡，点喇叭听发音。";
    root.appendChild(lead);

    const pills=document.createElement("div");
    pills.className="wpills";
    pills.setAttribute("role","tablist");
    [["all","全部 ("+c.all+")"],["green","绿色重点词 ("+c.green+")"],["hf","雅思高频词 ("+c.hf+")"]].forEach(pair=>{
      const b=document.createElement("button");
      b.type="button";
      b.textContent=pair[1];
      b.classList.toggle("on", filter===pair[0]);
      b.setAttribute("aria-pressed", filter===pair[0]?"true":"false");
      b.addEventListener("click",()=>{ filter=pair[0]; render(); });
      pills.appendChild(b);
    });
    root.appendChild(pills);

    const box=document.createElement("div");
    box.className="witems";
    const rows=visible();
    if(!rows.length){
      const empty=document.createElement("p");
      empty.className="wempty";
      empty.textContent="这一类暂时没有单词。";
      box.appendChild(empty);
    }
    rows.forEach(it=>{
      const row=document.createElement("div");
      row.className="witem";
      row.setAttribute("role","button");
      row.tabIndex=0;
      const main=document.createElement("div");
      main.className="wmain";
      const head=document.createElement("div");
      head.className="whead";
      const name=document.createElement("b");
      name.textContent=it.word;
      head.appendChild(name);
      if(it.green){
        const g=document.createElement("span");
        g.className="wbadge g";
        g.textContent="绿色重点";
        head.appendChild(g);
      }
      if(it.hf){
        const hf=document.createElement("span");
        hf.className="wbadge h";
        hf.textContent="雅思高频";
        head.appendChild(hf);
      }
      main.appendChild(head);
      const zh=document.createElement("p");
      zh.className="wzh";
      zh.textContent=it.zh || "这条暂无单独词卡，可先听发音，再回正文看上下文。";
      main.appendChild(zh);
      row.appendChild(main);
      if(typeof spkBtn==="function"){
        const spk=spkBtn(it.say, it.word);
        spk.addEventListener("click", ev=>{ ev.stopPropagation(); });
        row.appendChild(spk);
      }
      row.addEventListener("click", ev=>{
        if(ev.target && ev.target.closest && ev.target.closest(".spk")) return;
        openItem(it);
      });
      row.addEventListener("keydown", ev=>{
        if(ev.key==="Enter" || ev.key===" "){ ev.preventDefault(); openItem(it); }
      });
      box.appendChild(row);
    });
    root.appendChild(box);
  }

  render();
  window.IELTS_WORDLIST={items:items, counts:counts};
})();
