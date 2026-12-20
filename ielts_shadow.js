/* 影子跟读：依赖页面已有的 au / ARTICLE / playFrom / speak / 词卡函数。 */
(function(){
  const GAP_KEY="ielts-shadow-gap";
  const LOOP_KEY="ielts-shadow-loop";
  const AUTO_KEY="ielts-shadow-autorec";
  const MIME_CANDIDATES=["audio/mp4","audio/webm;codecs=opus","audio/webm"];

  const bar=document.getElementById("shadowbar");
  const tog=document.getElementById("shtog");
  if(!bar||!tog||typeof au==="undefined"||!window.ARTICLE) return;

  let on=false;
  let phase="idle"; // idle | playing | pause | manual | clip | mine | ab
  let sent=0;
  let loopOn=localStorage.getItem(LOOP_KEY)==="on";
  let gap=localStorage.getItem(GAP_KEY)||"1";
  if(["1","1.3","1.5","manual"].indexOf(gap)<0) gap="1";
  let autoRec=localStorage.getItem(AUTO_KEY)==="on";
  let pauseTotal=0, pauseLeft=0, pauseTimer=0, pauseRaf=0, watchRaf=0;
  let rec=null, recStream=null, recChunks=[], recSent=-1, recMime="";
  let recs={}; // i -> {url, blob}
  let mineAu=null;
  let hint="";
  let abToken=0;
  let ignorePause=false;
  let starting=false;
  let playGen=0;

  function nSent(){return (ARTICLE.times&&ARTICLE.times.length)|| (ARTICLE.sentences&&ARTICLE.sentences.length)||0}
  function startAt(i){const t=ARTICLE.times; return (t&&t[i]!=null)?t[i]:0}
  function endAt(i){
    const t=ARTICLE.times||[];
    if(i+1<t.length) return t[i+1];
    return au.duration||ARTICLE.dur|| (startAt(i)+4);
  }
  function sentLen(i){
    const rate=au.playbackRate||1;
    return Math.max(0.45, (endAt(i)-startAt(i))/rate);
  }
  function clampSent(i){
    const n=nSent();
    if(!n) return 0;
    if(i<0) return 0;
    if(i>=n) return n-1;
    return i;
  }
  function currentFromAudio(){
    if(typeof indexAt==="function"){
      const i=indexAt(au.currentTime);
      if(i>=0) return i;
    }
    return sent;
  }
  function sheetOpen(){return document.body.classList.contains("sheet-open")}

  function pickMime(){
    if(!window.MediaRecorder) return null;
    for(let i=0;i<MIME_CANDIDATES.length;i++){
      const t=MIME_CANDIDATES[i];
      try{ if(MediaRecorder.isTypeSupported(t)) return t; }catch(e){}
    }
    return "";
  }
  function recSupported(){
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  }

  function setHint(msg){
    hint=msg||"";
    const el=document.getElementById("shhint");
    if(!el) return;
    el.hidden=!hint;
    el.textContent=hint;
  }

  function stopMine(){
    if(mineAu){
      try{mineAu.pause()}catch(e){}
      mineAu.removeAttribute("src");
      try{mineAu.load()}catch(e){}
    }
  }
  function stopWord(){
    try{ if(typeof wordAu!=="undefined" && wordAu){ wordAu.pause(); } }catch(e){}
    try{ if(window.speechSynthesis) speechSynthesis.cancel(); }catch(e){}
  }
  function pauseMain(){
    ignorePause=true;
    if(!au.paused) au.pause();
    ignorePause=false;
  }

  function clearPauseClock(){
    if(pauseTimer){clearTimeout(pauseTimer); pauseTimer=0}
    if(pauseRaf){cancelAnimationFrame(pauseRaf); pauseRaf=0}
  }
  function stopWatch(){
    if(watchRaf){cancelAnimationFrame(watchRaf); watchRaf=0}
  }

  function highlight(i, scroll){
    const n=nSent();
    for(let k=0;k<n;k++){
      if(sentEls[k]) sentEls[k].classList.toggle("cur", k===i);
    }
    cur=i;
    if(scroll && follow && sentEls[i] && !sheetOpen()){
      sentEls[i].scrollIntoView({block:"center",behavior:"smooth"});
    }
  }

  function syncToggle(){
    tog.classList.toggle("on", on);
    tog.setAttribute("aria-pressed", on?"true":"false");
    tog.textContent=on?"影子跟读 开":"影子跟读";
    document.body.classList.toggle("shadow-on", on);
    bar.hidden=!on;
  }

  function recFor(i){return recs[i]||null}

  function render(){
    const n=nSent()||0;
    const i=clampSent(sent);
    document.getElementById("shidx").textContent="第 "+(i+1)+" / "+n+" 句";
    document.getElementById("shloop").classList.toggle("on", loopOn);
    document.getElementById("shloop").setAttribute("aria-pressed", loopOn?"true":"false");
    document.getElementById("shauto").classList.toggle("on", autoRec);
    document.getElementById("shauto").setAttribute("aria-pressed", autoRec?"true":"false");
    document.querySelectorAll("#shgap button").forEach(b=>{
      b.classList.toggle("on", b.dataset.gap===gap);
    });
    const recBtn=document.getElementById("shrec");
    const recording=!!(rec && rec.state==="recording");
    recBtn.textContent=recording?"⏹ 停止":"🎙 录音";
    recBtn.classList.toggle("on", recording);
    recBtn.classList.toggle("rec", true);
    recBtn.setAttribute("aria-pressed", recording?"true":"false");

    const has=!!recFor(i);
    document.getElementById("shmine").hidden=!has;
    document.getElementById("shab").hidden=!has;
    document.getElementById("shclr").hidden=!has;

    const badge=document.getElementById("shbadge");
    const prog=document.getElementById("shprog");
    const fill=prog.querySelector("i");
    badge.className="shbadge";
    if(recording){
      badge.classList.add("recing");
      badge.textContent="正在录音 · 第 "+(i+1)+" 句";
      prog.hidden=true;
    }else if(phase==="playing"){
      badge.textContent="正在听原句 · 请先听完";
      prog.hidden=true;
    }else if(phase==="pause"){
      badge.classList.add("wait");
      badge.textContent="轮到你跟读 · "+pauseLeft.toFixed(1)+"s";
      prog.hidden=false;
      const p=pauseTotal? Math.max(0, Math.min(1, 1-pauseLeft/pauseTotal)) : 0;
      fill.style.width=(p*100).toFixed(1)+"%";
    }else if(phase==="manual"){
      badge.classList.add("wait");
      badge.textContent="轮到你跟读 · 点「下一句」继续";
      prog.hidden=true;
    }else if(phase==="clip"||phase==="ab"){
      badge.textContent=phase==="ab"?"原声对比 · 正在听原句":"正在重听原句";
      prog.hidden=true;
    }else if(phase==="mine"){
      badge.textContent="正在听自己的录音";
      prog.hidden=true;
    }else{
      badge.textContent=on?"影子跟读已开启 · 点播放或「从这里听」":"";
      prog.hidden=true;
    }
    const prev=document.getElementById("shprev");
    const next=document.getElementById("shnext");
    prev.disabled=i<=0;
    next.disabled=i>=n-1 && phase!=="pause" && phase!=="manual";
  }

  function interrupt(keepHint){
    playGen++;
    abToken++;
    clearPauseClock();
    stopWatch();
    stopMine();
    if(rec && rec.state==="recording") stopRecord(true);
    pauseMain();
    phase="idle";
    starting=false;
    if(!keepHint) {/* keep mic hint */}
    if(on) render();
  }

  async function ensureMic(){
    if(!recSupported()){
      setHint("当前浏览器不支持录音，影子跟读仍可继续使用。");
      return null;
    }
    if(recStream) return recStream;
    try{
      recStream=await navigator.mediaDevices.getUserMedia({audio:true});
      setHint("");
      return recStream;
    }catch(e){
      setHint("未能使用麦克风。请允许麦克风权限后重试。影子跟读仍可继续。");
      return null;
    }
  }

  function revokeSent(i){
    if(recs[i] && recs[i].url){
      try{URL.revokeObjectURL(recs[i].url)}catch(e){}
    }
    delete recs[i];
  }

  async function startRecord(){
    if(!on) return;
    const keepPause=phase==="pause"||phase==="manual";
    if(keepPause){
      stopMine();
      pauseMain();
      if(rec && rec.state==="recording") stopRecord(true);
    }else{
      interrupt(true);
    }
    const stream=await ensureMic();
    if(!stream){ render(); return; }
    recMime=pickMime();
    if(recMime===null){
      setHint("当前浏览器不支持录音，影子跟读仍可继续使用。");
      render();
      return;
    }
    recChunks=[];
    recSent=clampSent(sent);
    try{
      rec=recMime? new MediaRecorder(stream, {mimeType:recMime}) : new MediaRecorder(stream);
    }catch(e){
      try{ rec=new MediaRecorder(stream); recMime=""; }
      catch(e2){
        setHint("当前浏览器不支持录音，影子跟读仍可继续使用。");
        rec=null; render(); return;
      }
    }
    rec.ondataavailable=ev=>{ if(ev.data && ev.data.size) recChunks.push(ev.data); };
    rec.onstop=()=>{
      const type=(rec && rec.mimeType) || recMime || "audio/webm";
      const blob=new Blob(recChunks, {type:type});
      recChunks=[];
      if(blob.size>0 && recSent>=0){
        revokeSent(recSent);
        recs[recSent]={blob:blob, url:URL.createObjectURL(blob)};
      }
      rec=null;
      if(on) render();
    };
    try{ rec.start(); }
    catch(e){
      setHint("录音未能开始。影子跟读仍可继续。");
      rec=null;
    }
    if(!keepPause) phase="idle";
    render();
  }

  function stopRecord(silent){
    if(rec && rec.state==="recording"){
      try{ rec.stop(); }catch(e){}
    }else rec=null;
    if(!silent && on) render();
  }

  function tickPause(){
    if(phase!=="pause") return;
    const now=performance.now();
    pauseLeft=Math.max(0, (pauseTimerEnd-now)/1000);
    render();
    if(pauseLeft<=0.02){
      finishPause();
      return;
    }
    pauseRaf=requestAnimationFrame(tickPause);
  }
  let pauseTimerEnd=0;

  function beginPause(){
    pauseMain();
    highlight(sent, true);
    if(gap==="manual"){
      phase="manual";
      render();
      if(autoRec) startRecord();
      return;
    }
    const mul=gap==="1.3"?1.3: gap==="1.5"?1.5: 1;
    pauseTotal=Math.max(0.8, sentLen(sent)*mul);
    pauseLeft=pauseTotal;
    pauseTimerEnd=performance.now()+pauseTotal*1000;
    phase="pause";
    render();
    pauseRaf=requestAnimationFrame(tickPause);
    if(autoRec) startRecord();
  }

  function finishPause(){
    clearPauseClock();
    if(rec && rec.state==="recording") stopRecord(true);
    if(loopOn){
      playSentence(sent);
      return;
    }
    if(sent>=nSent()-1){
      phase="idle";
      render();
      const badge=document.getElementById("shbadge");
      badge.textContent="本篇跟读完成";
      return;
    }
    playSentence(sent+1);
  }

  function watchEnd(){
    if(!on || phase!=="playing") return;
    const end=endAt(sent);
    if(au.currentTime >= end-0.05 || au.ended){
      stopWatch();
      try{ au.currentTime=Math.max(startAt(sent), end-0.08); }catch(e){}
      beginPause();
      return;
    }
    watchRaf=requestAnimationFrame(watchEnd);
  }

  function playSentence(i){
    if(!on) return;
    interrupt(true);
    sent=clampSent(i);
    highlight(sent, true);
    const t=startAt(sent);
    starting=true;
    phase="playing";
    const gen=++playGen;
    const go=()=>{
      if(gen!==playGen || !on){ starting=false; return; }
      try{ au.currentTime=Math.max(0, t+0.02); }catch(e){}
      const p=au.play();
      const after=()=>{
        if(gen!==playGen || !on){ starting=false; pauseMain(); return; }
        starting=false;
        phase="playing";
        render();
        stopWatch();
        watchRaf=requestAnimationFrame(watchEnd);
      };
      if(p&&p.then) p.then(after).catch(()=>{ if(gen===playGen){ starting=false; phase="idle"; render(); } });
      else after();
    };
    if(au.readyState>=1) go();
    else au.addEventListener("loadedmetadata", go, {once:true});
    render();
  }

  function startFrom(i){
    if(!on) return;
    playSentence(i==null? currentFromAudio() : i);
  }

  function playMine(){
    const item=recFor(sent);
    if(!item) return;
    interrupt(true);
    stopWord();
    if(!mineAu){
      mineAu=document.createElement("audio");
      mineAu.setAttribute("playsinline","");
      mineAu.preload="auto";
      document.body.appendChild(mineAu);
    }
    phase="mine";
    mineAu.src=item.url;
    mineAu.onended=()=>{ phase="idle"; if(on) render(); };
    const p=mineAu.play();
    if(p&&p.catch) p.catch(()=>{ phase="idle"; render(); });
    render();
  }

  function playClipThen(done){
    const token=++abToken;
    phase= phase==="ab" ? "ab" : "clip";
    highlight(sent, false);
    const t=startAt(sent);
    const end=endAt(sent);
    const onTick=()=>{
      if(token!==abToken){ au.removeEventListener("timeupdate", onTick); return; }
      if(au.currentTime>=end-0.05 || au.ended){
        au.removeEventListener("timeupdate", onTick);
        pauseMain();
        try{ au.currentTime=Math.max(t, end-0.08); }catch(e){}
        if(token===abToken && done) done();
      }
    };
    au.addEventListener("timeupdate", onTick);
    try{ au.currentTime=Math.max(0, t+0.02); }catch(e){}
    const p=au.play();
    if(p&&p.catch) p.catch(()=>{ au.removeEventListener("timeupdate", onTick); phase="idle"; render(); });
    render();
  }

  function playAB(){
    const item=recFor(sent);
    if(!item) return;
    interrupt(true);
    stopWord();
    phase="ab";
    playClipThen(()=>{
      const token=abToken;
      setTimeout(()=>{
        if(token!==abToken) return;
        playMine();
      }, 380);
    });
  }

  function goPrev(){
    if(!on) return;
    playSentence(Math.max(0, sent-1));
  }
  function goNext(){
    if(!on) return;
    if(phase==="pause"||phase==="manual"){
      clearPauseClock();
      if(rec && rec.state==="recording") stopRecord(true);
    }
    if(sent>=nSent()-1){
      interrupt(true);
      phase="idle";
      render();
      return;
    }
    playSentence(sent+1);
  }
  function replay(){
    if(!on) return;
    playSentence(sent);
  }

  function enable(){
    on=true;
    sent=clampSent(currentFromAudio()>=0? currentFromAudio(): 0);
    syncToggle();
    highlight(sent, false);
    render();
  }
  function disable(){
    interrupt(true);
    on=false;
    phase="idle";
    syncToggle();
    if(typeof upd==="function") upd("noscr");
  }

  // UI
  bar.innerHTML=
    '<div class="shrow">'+
      '<span class="shidx" id="shidx">第 1 / 1 句</span>'+
      '<button type="button" id="shprev">‹ 上一句</button>'+
      '<button type="button" id="shreplay">↻ 重听</button>'+
      '<button type="button" id="shnext">下一句 ›</button>'+
      '<button type="button" id="shloop" aria-pressed="false">单句循环</button>'+
    '</div>'+
    '<div class="shrow">'+
      '<div class="shgap" id="shgap" role="group" aria-label="停顿时长">'+
        '<span class="shlab">停顿</span>'+
        '<button type="button" data-gap="1">1× 句长</button>'+
        '<button type="button" data-gap="1.3">1.3×</button>'+
        '<button type="button" data-gap="1.5">1.5×</button>'+
        '<button type="button" data-gap="manual">手动</button>'+
      '</div>'+
    '</div>'+
    '<div class="shrow shstat">'+
      '<span class="shbadge" id="shbadge">影子跟读已开启</span>'+
      '<span class="shprog" id="shprog" hidden><i></i></span>'+
    '</div>'+
    '<div class="shrow">'+
      '<button type="button" class="rec" id="shrec" aria-pressed="false">🎙 录音</button>'+
      '<button type="button" id="shauto" aria-pressed="false">停顿自动录</button>'+
      '<button type="button" id="shmine" hidden>▶ 听自己</button>'+
      '<button type="button" id="shab" hidden>⇄ 原声对比</button>'+
      '<button type="button" id="shclr" hidden>清除</button>'+
    '</div>'+
    '<p class="shhintline" id="shhint" hidden></p>';

  tog.addEventListener("click",()=>{ on? disable(): enable(); });
  document.getElementById("shprev").onclick=goPrev;
  document.getElementById("shnext").onclick=goNext;
  document.getElementById("shreplay").onclick=replay;
  document.getElementById("shloop").onclick=()=>{
    loopOn=!loopOn;
    localStorage.setItem(LOOP_KEY, loopOn?"on":"off");
    render();
  };
  document.querySelectorAll("#shgap button").forEach(b=>{
    b.onclick=()=>{
      gap=b.dataset.gap;
      localStorage.setItem(GAP_KEY, gap);
      if(phase==="pause"||phase==="manual") beginPause();
      else render();
    };
  });
  document.getElementById("shrec").onclick=()=>{
    if(rec && rec.state==="recording") stopRecord();
    else startRecord();
  };
  document.getElementById("shauto").onclick=async()=>{
    if(!autoRec){
      const stream=await ensureMic();
      if(!stream){ autoRec=false; localStorage.setItem(AUTO_KEY,"off"); render(); return; }
      autoRec=true;
    }else autoRec=false;
    localStorage.setItem(AUTO_KEY, autoRec?"on":"off");
    render();
  };
  document.getElementById("shmine").onclick=playMine;
  document.getElementById("shab").onclick=playAB;
  document.getElementById("shclr").onclick=()=>{
    stopMine();
    revokeSent(sent);
    render();
  };

  // Wrap existing page functions so 从这里听 / 播放 / 词卡 / 单词发音 都能协同。
  const origUpd=upd;
  const wrappedUpd=function(force){
    origUpd(force);
    if(!on) return;
    const i=clampSent(sent);
    const n=nSent();
    for(let k=0;k<n;k++){
      if(sentEls[k]) sentEls[k].classList.toggle("cur", k===i);
    }
    cur=i;
  };
  try{ upd=wrappedUpd; }catch(e){}
  window.upd=wrappedUpd;

  const origPlayFrom=playFrom;
  const wrappedPlayFrom=function(i){
    if(on){ startFrom(i); return; }
    origPlayFrom(i);
  };
  try{ playFrom=wrappedPlayFrom; }catch(e){}
  window.playFrom=wrappedPlayFrom;

  const playBtn=document.getElementById("play");
  playBtn.onclick=()=>{
    if(!on){ au.paused? au.play(): au.pause(); return; }
    if(phase==="playing" && !au.paused){
      interrupt(true);
      phase="idle";
      render();
      return;
    }
    startFrom(clampSent(sent>=0? sent: currentFromAudio()));
  };

  const origSpeak=speak;
  const wrappedSpeak=function(text){
    if(on) interrupt(true);
    else {
      stopMine();
      if(rec && rec.state==="recording") stopRecord(true);
    }
    origSpeak(text);
  };
  try{ speak=wrappedSpeak; }catch(e){}
  window.speak=wrappedSpeak;

  function wrapOpen(name, orig){
    if(typeof orig!=="function") return;
    const wrapped=function(){
      if(on) interrupt(true);
      else {
        pauseMain();
        stopMine();
        if(rec && rec.state==="recording") stopRecord(true);
      }
      return orig.apply(this, arguments);
    };
    window[name]=wrapped;
    return wrapped;
  }
  try{ openWord=wrapOpen("openWord", openWord); }catch(e){ wrapOpen("openWord", window.openWord); }
  try{ openHfCard=wrapOpen("openHfCard", openHfCard); }catch(e){ wrapOpen("openHfCard", window.openHfCard); }
  try{ openLink=wrapOpen("openLink", openLink); }catch(e){ wrapOpen("openLink", window.openLink); }
  try{ openHF=wrapOpen("openHF", openHF); }catch(e){ wrapOpen("openHF", window.openHF); }

  au.addEventListener("pause",()=>{
    if(!on || ignorePause || starting) return;
    if(phase==="playing" && au.currentTime < endAt(sent)-0.12){
      stopWatch();
      phase="idle";
      render();
    }
  });
  au.addEventListener("ended",()=>{
    if(on && phase==="playing"){
      stopWatch();
      beginPause();
    }
  });

  const seek=document.getElementById("seek");
  seek.addEventListener("change",()=>{
    if(!on) return;
    const resume=phase==="playing"||phase==="clip"||phase==="ab"||!au.paused;
    interrupt(true);
    sent=clampSent(currentFromAudio());
    highlight(sent, true);
    if(resume) startFrom(sent);
    else { phase="idle"; render(); }
  });

  document.querySelectorAll(".spd").forEach(b=>{
    b.addEventListener("click",()=>{
      if(on && (phase==="pause"||phase==="manual")) beginPause();
    });
  });

  // 打开词卡时页面原逻辑会暂停主音频；这里再确保跟读计时停下。
  const mask=document.getElementById("mask");
  if(mask){
    const obs=new MutationObserver(()=>{
      if(sheetOpen() && on && phase!=="idle") interrupt(true);
    });
    obs.observe(document.body,{attributes:true, attributeFilter:["class"]});
  }

  window.IELTS_SHADOW={
    active:()=>on,
    startFrom:startFrom,
    interrupt:interrupt,
    state:()=>({on, phase, sent, gap, loopOn, autoRec, pauseLeft})
  };

  syncToggle();
})();
