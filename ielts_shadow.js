/* 影子跟读：依赖页面已有的 au / ARTICLE / playFrom / speak / 词卡函数。 */
(function(){
  const GAP_KEY="ielts-shadow-gap";
  const LOOP_KEY="ielts-shadow-loop";
  const AUTO_KEY="ielts-shadow-autorec";
  const MIME_CANDIDATES=["audio/mp4","audio/mp4;codecs=mp4a.40.2","audio/aac","audio/webm;codecs=opus","audio/webm"];
  const SILENT_WAV="data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
  const MAX_REC_SEC=90;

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
  let recs={}; // i -> {url, blob, type}
  let mineAu=null;
  let audioCtx=null, wavNodes=null, wavChunks=[], wavRate=44100, recordingNow=false;
  let mineSrc=null;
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
    const AC=window.AudioContext||window.webkitAudioContext;
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (AC || window.MediaRecorder));
  }
  let audioUnlocked=false;
  function unlockAudio(){
    const AC=window.AudioContext||window.webkitAudioContext;
    if(AC){
      if(!audioCtx) audioCtx=new AC();
      if(audioCtx.state==="suspended"){
        const p=audioCtx.resume();
        if(p&&p.catch) p.catch(()=>{});
      }
    }
    ensureMineAu();
    if(audioUnlocked) return;
    try{
      mineAu.muted=true;
      mineAu.src=SILENT_WAV;
      const p=mineAu.play();
      const done=()=>{
        audioUnlocked=true;
        try{
          if((mineAu.getAttribute("src")||"")===SILENT_WAV) mineAu.pause();
          mineAu.muted=false;
        }catch(e){}
      };
      if(p&&p.then) p.then(done).catch(()=>{ mineAu.muted=false; });
      else done();
    }catch(e){ try{mineAu.muted=false;}catch(e2){} }
  }
  function ensureMineAu(){
    if(mineAu) return mineAu;
    mineAu=document.createElement("audio");
    mineAu.id="shmineau";
    mineAu.setAttribute("playsinline","");
    mineAu.setAttribute("webkit-playsinline","");
    mineAu.playsInline=true;
    mineAu.preload="auto";
    mineAu.controls=false;
    document.body.appendChild(mineAu);
    return mineAu;
  }
  function releaseMic(){
    if(recStream){
      try{ recStream.getTracks().forEach(t=>{ try{t.stop();}catch(e){} }); }catch(e){}
      recStream=null;
    }
  }
  function encodeWav(chunks, sampleRate){
    let len=0;
    chunks.forEach(c=>{ len+=c.length; });
    const pcm=new Int16Array(len);
    let o=0;
    chunks.forEach(c=>{
      for(let i=0;i<c.length;i++){
        let s=Math.max(-1, Math.min(1, c[i]));
        pcm[o++]=s<0 ? s*0x8000 : s*0x7fff;
      }
    });
    const bytes=pcm.length*2;
    const buf=new ArrayBuffer(44+bytes);
    const v=new DataView(buf);
    function ws(off, str){ for(let i=0;i<str.length;i++) v.setUint8(off+i, str.charCodeAt(i)); }
    ws(0,"RIFF"); v.setUint32(4, 36+bytes, true); ws(8,"WAVE");
    ws(12,"fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate*2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    ws(36,"data"); v.setUint32(40, bytes, true);
    new Uint8Array(buf, 44).set(new Uint8Array(pcm.buffer));
    return new Blob([buf], {type:"audio/wav"});
  }
  function stopWavNodes(){
    if(!wavNodes) return;
    try{ wavNodes.proc.onaudioprocess=null; }catch(e){}
    try{ wavNodes.src.disconnect(); }catch(e){}
    try{ wavNodes.proc.disconnect(); }catch(e){}
    try{ wavNodes.mute.disconnect(); }catch(e){}
    wavNodes=null;
  }

  function setHint(msg){
    hint=msg||"";
    const el=document.getElementById("shhint");
    if(!el) return;
    el.hidden=!hint;
    el.textContent=hint;
  }

  function stopMine(){
    if(mineSrc){
      try{ mineSrc.onended=null; mineSrc.stop(); }catch(e){}
      try{ mineSrc.disconnect(); }catch(e){}
      mineSrc=null;
    }
    if(mineAu){
      try{mineAu.pause()}catch(e){}
      mineAu.onended=null;
      mineAu.onerror=null;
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
    const recording=!!recordingNow;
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
    if(recordingNow) stopRecord(true);
    releaseMic();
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
    if(recStream){
      const live=recStream.getTracks().some(t=>t.readyState==="live");
      if(live) return recStream;
      recStream=null;
    }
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

  function saveRecording(blob, type){
    if(!blob || blob.size<44 || recSent<0){
      setHint("录音太短或没有录到声音，请再录一次。");
      return false;
    }
    revokeSent(recSent);
    recs[recSent]={blob:blob, url:URL.createObjectURL(blob), type:type||blob.type||"audio/wav"};
    setHint("");
    return true;
  }

  function startWav(stream){
    unlockAudio();
    if(!audioCtx) return false;
    stopWavNodes();
    wavChunks=[];
    wavRate=audioCtx.sampleRate||44100;
    recSent=clampSent(sent);
    try{
      const src=audioCtx.createMediaStreamSource(stream);
      const proc=audioCtx.createScriptProcessor(4096, 1, 1);
      const mute=audioCtx.createGain();
      mute.gain.value=0;
      proc.onaudioprocess=ev=>{
        if(!recordingNow) return;
        const input=ev.inputBuffer;
        const ch0=input.getChannelData(0);
        let mono=ch0;
        if(input.numberOfChannels>1){
          mono=new Float32Array(ch0.length);
          for(let c=0;c<input.numberOfChannels;c++){
            const data=input.getChannelData(c);
            for(let i=0;i<data.length;i++) mono[i]+=data[i]/input.numberOfChannels;
          }
        }else{
          mono=new Float32Array(ch0);
        }
        wavChunks.push(mono);
        let samples=0;
        wavChunks.forEach(x=>{ samples+=x.length; });
        if(samples >= wavRate*MAX_REC_SEC) stopRecord();
      };
      src.connect(proc);
      proc.connect(mute);
      mute.connect(audioCtx.destination);
      wavNodes={src:src, proc:proc, mute:mute};
      recordingNow=true;
      return true;
    }catch(e){
      stopWavNodes();
      recordingNow=false;
      return false;
    }
  }

  function finishWav(){
    recordingNow=false;
    stopWavNodes();
    const chunks=wavChunks;
    wavChunks=[];
    releaseMic();
    let samples=0;
    chunks.forEach(c=>{ samples+=c.length; });
    if(samples < Math.floor((wavRate||44100)*0.18)){
      setHint("录音太短或没有录到声音，请再录一次。");
      return;
    }
    const blob=encodeWav(chunks, wavRate||44100);
    saveRecording(blob, "audio/wav");
  }

  function startMediaRecorder(stream){
    recMime=pickMime();
    if(recMime===null) return false;
    recChunks=[];
    recSent=clampSent(sent);
    try{
      rec=recMime? new MediaRecorder(stream, {mimeType:recMime}) : new MediaRecorder(stream);
    }catch(e){
      try{ rec=new MediaRecorder(stream); recMime=rec.mimeType||""; }
      catch(e2){ rec=null; return false; }
    }
    rec.ondataavailable=ev=>{ if(ev.data && ev.data.size) recChunks.push(ev.data); };
    rec.onerror=()=>{
      setHint("录音出错，请再试一次。影子跟读仍可继续。");
      recordingNow=false;
      releaseMic();
      rec=null;
      if(on) render();
    };
    rec.onstop=()=>{
      const chunkType=(recChunks[0] && recChunks[0].type) || "";
      const type=(rec && rec.mimeType) || chunkType || recMime || "audio/mp4";
      const blob=new Blob(recChunks, {type:type});
      recChunks=[];
      recordingNow=false;
      releaseMic();
      saveRecording(blob, type);
      rec=null;
      if(on) render();
    };
    try{ rec.start(250); recordingNow=true; return true; }
    catch(e){
      try{ rec.start(); recordingNow=true; return true; }
      catch(e2){ rec=null; recordingNow=false; return false; }
    }
  }

  async function startRecord(){
    if(!on) return;
    unlockAudio();
    const keepPause=phase==="pause"||phase==="manual";
    if(keepPause){
      stopMine();
      pauseMain();
      if(recordingNow) stopRecord(true);
    }else{
      interrupt(true);
    }
    const stream=await ensureMic();
    if(!stream){ render(); return; }
    if(audioCtx && audioCtx.state==="suspended"){
      try{ await audioCtx.resume(); }catch(e){}
    }
    let started=startWav(stream);
    if(!started) started=startMediaRecorder(stream);
    if(!started){
      releaseMic();
      setHint("当前浏览器不支持录音，影子跟读仍可继续使用。");
    }
    if(!keepPause) phase="idle";
    render();
  }

  function stopRecord(silent){
    if(wavNodes || (recordingNow && !rec)){
      finishWav();
    }else if(rec && rec.state==="recording"){
      try{ rec.stop(); }catch(e){ recordingNow=false; releaseMic(); }
    }else{
      recordingNow=false;
      releaseMic();
      rec=null;
    }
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
    if(recordingNow) stopRecord(true);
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

  function playMineViaWebAudio(item){
    unlockAudio();
    if(!audioCtx) return Promise.reject(new Error("noctx"));
    return item.blob.arrayBuffer().then(buf=>audioCtx.decodeAudioData(buf.slice(0))).then(decoded=>{
      if(mineSrc){ try{mineSrc.stop();}catch(e){} }
      mineSrc=audioCtx.createBufferSource();
      mineSrc.buffer=decoded;
      mineSrc.connect(audioCtx.destination);
      mineSrc.onended=()=>{ mineSrc=null; phase="idle"; if(on) render(); };
      mineSrc.start(0);
    });
  }

  function playMine(){
    const item=recFor(sent);
    if(!item){
      setHint("这一句还没有录音。");
      return;
    }
    if(!item.blob || item.blob.size<44){
      setHint("录音太短或没有录到声音，请再录一次。");
      return;
    }
    unlockAudio();
    releaseMic();
    stopWord();
    pauseMain();
    clearPauseClock();
    stopWatch();
    stopMine();
    phase="mine";
    setHint("");
    ensureMineAu();
    mineAu.muted=false;
    mineAu.src=item.url;
    mineAu.onended=()=>{ phase="idle"; if(on) render(); };
    mineAu.onerror=()=>{
      playMineViaWebAudio(item).catch(()=>{
        phase="idle";
        setHint("录音无法播放。请再点一次「听自己」，并确认手机没有静音、音量已打开。");
        if(on) render();
      });
    };
    const p=mineAu.play();
    if(p&&p.catch){
      p.catch(()=>{
        playMineViaWebAudio(item).catch(()=>{
          phase="idle";
          setHint("录音无法播放。请再点一次「听自己」，并确认手机没有静音、音量已打开。");
          if(on) render();
        });
      });
    }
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
    if(!item){
      setHint("这一句还没有录音。");
      return;
    }
    unlockAudio();
    releaseMic();
    interrupt(true);
    stopWord();
    phase="ab";
    // 先在这次点击里解锁播放器，后面原句结束后才能接着播自己的录音。
    ensureMineAu();
    mineAu.muted=true;
    mineAu.src=item.url;
    const prime=mineAu.play();
    const afterPrime=()=>{
      try{ mineAu.pause(); mineAu.currentTime=0; mineAu.muted=false; }catch(e){}
      playClipThen(()=>{
        const token=abToken;
        const goMine=()=>{
          if(token!==abToken) return;
          playMine();
        };
        setTimeout(goMine, 380);
      });
    };
    if(prime&&prime.then) prime.then(afterPrime).catch(afterPrime);
    else afterPrime();
  }

  function goPrev(){
    if(!on) return;
    playSentence(Math.max(0, sent-1));
  }
  function goNext(){
    if(!on) return;
    if(phase==="pause"||phase==="manual"){
      clearPauseClock();
      if(recordingNow) stopRecord(true);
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
    unlockAudio();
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
    unlockAudio();
    if(recordingNow) stopRecord();
    else startRecord();
  };
  document.getElementById("shauto").onclick=async()=>{
    unlockAudio();
    if(!autoRec){
      const stream=await ensureMic();
      if(!stream){ autoRec=false; localStorage.setItem(AUTO_KEY,"off"); render(); return; }
      releaseMic();
      autoRec=true;
    }else autoRec=false;
    localStorage.setItem(AUTO_KEY, autoRec?"on":"off");
    render();
  };
  document.getElementById("shmine").onclick=()=>{ unlockAudio(); playMine(); };
  document.getElementById("shab").onclick=playAB;
  document.getElementById("shclr").onclick=()=>{
    stopMine();
    revokeSent(sent);
    setHint("");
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
      if(recordingNow) stopRecord(true);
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
        if(recordingNow) stopRecord(true);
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
    state:()=>({on, phase, sent, gap, loopOn, autoRec, pauseLeft, recording:recordingNow, hint:hint}),
    recording:(i)=>recs[i==null?sent:i]||null,
    micLive:()=>!!(recStream && recStream.getTracks().some(t=>t.readyState==="live"))
  };

  syncToggle();
})();
