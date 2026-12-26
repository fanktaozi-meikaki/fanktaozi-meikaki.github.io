/* 家祺 · 汉语汉字 公共功能 */
(function(){
  const D = window.HANZI_DATA;
  const REVIEW_KEY = 'jiaqi-hanzi-review-v1';
  const LEARN_KEY = 'jiaqi-hanzi-learn-v1';

  function load(key, def){
    try{ const v = JSON.parse(localStorage.getItem(key) || 'null'); return v && typeof v === 'object' ? Object.assign({}, def, v) : Object.assign({}, def); }
    catch(e){ return Object.assign({}, def); }
  }
  function save(key, v){ try{ localStorage.setItem(key, JSON.stringify(v)); }catch(e){} }

  const review = {
    get(){ return load(REVIEW_KEY, {mastered:{}, weak:{}, stars:0, groups:{}, quizBest:{}}); },
    set(v){ save(REVIEW_KEY, v); },
    markKnown(c){ const v=this.get(); v.mastered[c]=1; delete v.weak[c]; v.stars=(v.stars||0)+1; this.set(v); },
    markWeak(c){ const v=this.get(); v.weak[c]=1; delete v.mastered[c]; this.set(v); },
    addStars(n){ const v=this.get(); v.stars=(v.stars||0)+n; this.set(v); },
  };
  const learn = {
    get(){ return load(LEARN_KEY, {learned:{}, stars:0, quizBest:{}}); },
    set(v){ save(LEARN_KEY, v); },
    markLearned(c){ const v=this.get(); if(!v.learned[c]){ v.learned[c]=1; v.stars=(v.stars||0)+1; } this.set(v); },
    addStars(n){ const v=this.get(); v.stars=(v.stars||0)+n; this.set(v); },
  };

  // ---------- speech ----------
  let voices = [];
  function refreshVoices(){ try{ voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; }catch(e){ voices=[]; } }
  if (window.speechSynthesis){ refreshVoices(); try{ speechSynthesis.onvoiceschanged = refreshVoices; }catch(e){} }
  function zhVoice(){
    if(!voices.length) refreshVoices();
    return voices.find(v=>/^zh[-_]CN/i.test(v.lang)) || voices.find(v=>/^zh/i.test(v.lang)) || voices.find(v=>/cmn/i.test(v.lang)) || null;
  }
  let speakSeq = 0;
  function speak(text, opts){
    opts = opts || {};
    if(!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined'){ if(opts.onend) opts.onend(); return false; }
    const my = ++speakSeq;
    try{ speechSynthesis.cancel(); }catch(e){}
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN'; u.rate = opts.rate || 0.85; u.pitch = 1.05;
    const v = zhVoice(); if(v) u.voice = v;
    let done = false;
    const fin = ()=>{ if(done) return; done = true; if(my===speakSeq && opts.onend) opts.onend(); };
    u.onend = fin; u.onerror = fin;
    try{ speechSynthesis.speak(u); }catch(e){ fin(); }
    // safety: some browsers never fire onend
    setTimeout(fin, 1200 + text.length * 420);
    return true;
  }
  function stopSpeak(){ speakSeq++; try{ if(window.speechSynthesis) speechSynthesis.cancel(); }catch(e){} }

  // ---------- pinyin helpers ----------
  const TONE_MAP = {'ā':'a','á':'a','ǎ':'a','à':'a','ē':'e','é':'e','ě':'e','è':'e','ī':'i','í':'i','ǐ':'i','ì':'i','ō':'o','ó':'o','ǒ':'o','ò':'o','ū':'u','ú':'u','ǔ':'u','ù':'u','ǖ':'v','ǘ':'v','ǚ':'v','ǜ':'v','ü':'v','ń':'n','ň':'n','ǹ':'n','ḿ':'m'};
  function baseSyllable(py){ return String(py||'').toLowerCase().replace(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüńňǹḿ]/g, ch=>TONE_MAP[ch]||ch).replace(/[0-9\s]/g,''); }

  function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }

  // pick n distractors whose base syllable differs from target and from each other
  function pickDistractors(target, pools, n){
    n = n || 3;
    const used = new Set([baseSyllable(target.pinyin)]);
    const chars = new Set([target.char]);
    const out = [];
    for(const pool of pools){
      for(const e of shuffle(pool)){
        if(out.length >= n) break;
        if(chars.has(e.char)) continue;
        const b = baseSyllable(e.pinyin);
        if(used.has(b)) continue;
        used.add(b); chars.add(e.char); out.push(e);
      }
      if(out.length >= n) break;
    }
    return out;
  }

  // ---------- rendering helpers ----------
  function esc(s){ return String(s).replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
  function highlightWord(word, c){
    return [...word].map(ch => ch===c ? '<b>'+esc(ch)+'</b>' : esc(ch)).join('');
  }
  function storyHtml(entry){
    if(entry.storyParts) return entry.storyParts.map(p => p.c ? '<span class="'+p.c+'">'+esc(p.t)+'</span>' : esc(p.t)).join('');
    return esc(entry.story || '');
  }
  function starsText(n, max){ max = max || 3; let s=''; for(let i=0;i<max;i++) s += i<n ? '★' : '☆'; return s; }
  function scoreStars(correct, total){ if(correct>=total) return 3; if(correct >= Math.ceil(total*0.8)) return 2; if(correct >= Math.ceil(total*0.5)) return 1; return 0; }

  // parent pinyin toggle (default OFF, remembered for parents)
  const PY_KEY = 'jiaqi-hanzi-show-pinyin';
  function pinyinOn(){ try{ return localStorage.getItem(PY_KEY) === '1'; }catch(e){ return false; } }
  function bindPinyinToggle(btn, onChange){
    function render(){ const on = pinyinOn(); btn.classList.toggle('on', on); btn.textContent = on ? '家长：隐藏拼音' : '家长：显示拼音'; btn.setAttribute('aria-pressed', on ? 'true':'false'); }
    btn.addEventListener('click', ()=>{ try{ localStorage.setItem(PY_KEY, pinyinOn() ? '0' : '1'); }catch(e){} render(); if(onChange) onChange(pinyinOn()); });
    render();
  }

  function burst(x, y){
    const icons = ['⭐','✨','🌟','🎉','💫'];
    for(let i=0;i<8;i++){
      const s = document.createElement('div');
      s.className = 'burst'; s.textContent = icons[i % icons.length];
      s.style.left = x+'px'; s.style.top = y+'px';
      const ang = (Math.PI*2*i)/8;
      s.style.setProperty('--dx', Math.cos(ang)*120+'px');
      s.style.setProperty('--dy', Math.sin(ang)*120+'px');
      document.body.appendChild(s);
      setTimeout(()=>s.remove(), 1050);
    }
  }

  window.HZ = { D, review, learn, speak, stopSpeak, baseSyllable, shuffle, pickDistractors, esc, highlightWord, storyHtml, starsText, scoreStars, pinyinOn, bindPinyinToggle, burst };
})();
