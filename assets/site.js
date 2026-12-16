(function(){
  "use strict";

  /* ---------- header shadow ---------- */
  var header = document.getElementById('siteHeader');
  if(header){
    var onScroll = function(){ header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
  }

  /* ---------- mobile menu ---------- */
  var menu = document.getElementById('mobileMenu');
  var menuBtn = document.getElementById('menuBtn');
  var menuClose = document.getElementById('menuClose');
  if(menu && menuBtn){
    var setMenu = function(open){
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    };
    menuBtn.addEventListener('click', function(){ setMenu(true); });
    if(menuClose) menuClose.addEventListener('click', function(){ setMenu(false); });
    Array.prototype.forEach.call(menu.querySelectorAll('a'), function(a){
      a.addEventListener('click', function(){ setMenu(false); });
    });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false); });
  }

  /* ---------- live Seoul clock ---------- */
  function seoulTime(){
    try{
      return new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Seoul', hour:'2-digit', minute:'2-digit', hour12:false}).format(new Date());
    }catch(e){ return ''; }
  }
  function paintClock(){
    var t = seoulTime();
    var a = document.getElementById('seoulTime'), b = document.getElementById('mmTime');
    if(a) a.textContent = t;
    if(b) b.textContent = t + ' KST';
  }
  paintClock(); setInterval(paintClock, 20000);

  /* ---------- video postcard (real 33-second mp4) ---------- */
  var postcard = document.getElementById('postcard');
  var video = document.getElementById('postcardVideo');
  var playBtn = document.getElementById('pcPlay');
  var veil = document.getElementById('pcVeil');
  var veilCap = document.getElementById('pcVeilCap');
  var bar = document.getElementById('pcBar');
  var code = document.getElementById('pcCode');
  var label = document.getElementById('pcLabel');

  if(postcard && video && playBtn && bar && code && label){
    var duration = 33;
    var raf = 0;

    var fmt = function(sec){
      sec = Math.max(0, Math.floor(sec || 0));
      var m = Math.floor(sec / 60), s = sec % 60;
      return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    };
    var paint = function(){
      var d = (isFinite(duration) && duration > 0) ? duration : 33;
      code.textContent = fmt(video.currentTime) + ' / ' + fmt(d);
      var pct = Math.min(1, Math.max(0, video.currentTime / d));
      bar.style.width = (pct * 100) + '%';
    };
    var loop = function(){
      paint();
      if(!video.paused && !video.ended) raf = requestAnimationFrame(loop);
    };
    var setVeil = function(aria, cap){
      if(veil) veil.setAttribute('aria-label', aria);
      if(veilCap) veilCap.textContent = cap;
    };
    var seconds = function(){
      return Math.round((isFinite(duration) && duration > 0) ? duration : 33);
    };
    var render = function(state){
      var playing = (state === 'playing');
      postcard.classList.toggle('is-playing', playing);
      postcard.setAttribute('data-playing', playing ? 'true' : 'false');
      playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      playBtn.setAttribute('aria-label', playing ? 'Pause the video postcard' : 'Play the video postcard');
      cancelAnimationFrame(raf);
      if(playing){
        label.textContent = 'Now playing';
        setVeil('Pause the video postcard', seconds() + ' seconds · with sound');
        raf = requestAnimationFrame(loop);
        return;
      }
      if(state === 'paused'){
        label.textContent = 'Paused';
        setVeil('Resume the video postcard', 'Paused · tap to resume');
      }else if(state === 'ended'){
        label.textContent = 'Replay the postcard';
        setVeil('Replay the video postcard', 'Replay · ' + seconds() + ' seconds');
      }else{
        label.textContent = 'The wrong exit, 21:40';
        setVeil('Play the ' + seconds() + '-second video postcard', seconds() + ' seconds · with sound');
      }
      paint();
    };
    /* Called straight from a click handler, so iOS Safari lets the audio start. */
    var play = function(){
      if(video.ended){ try{ video.currentTime = 0; }catch(e){} }
      var p = null;
      try{ p = video.play(); }catch(e){ p = null; }
      if(p && typeof p.catch === 'function'){
        p.catch(function(){ render(video.currentTime > 0 ? 'paused' : 'idle'); });
      }
    };
    var toggle = function(){
      if(video.paused || video.ended) play(); else video.pause();
    };

    video.addEventListener('loadedmetadata', function(){
      if(isFinite(video.duration) && video.duration > 0) duration = video.duration;
      paint();
      render(video.paused ? (video.ended ? 'ended' : 'idle') : 'playing');
    });
    video.addEventListener('play', function(){
      postcard.setAttribute('data-started','true');
      render('playing');
    });
    video.addEventListener('pause', function(){
      render(video.ended ? 'ended' : (video.currentTime > 0.2 ? 'paused' : 'idle'));
    });
    video.addEventListener('timeupdate', paint);
    video.addEventListener('ended', function(){
      render('ended');
    });
    video.addEventListener('error', function(){
      label.textContent = 'Postcard unavailable';
      playBtn.disabled = true;
      if(veil) veil.setAttribute('aria-disabled','true');
    });

    if(veil) veil.addEventListener('click', function(e){ e.preventDefault(); toggle(); });
    playBtn.addEventListener('click', function(e){ e.preventDefault(); toggle(); });
    video.addEventListener('click', toggle);

    paint();
  }

  /* ---------- story language tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.lang-tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.panel'));
  tabs.forEach(function(tab){
    tab.addEventListener('click', function(){
      if(tab.classList.contains('is-active')) return;
      tabs.forEach(function(t){
        var on = (t === tab);
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panels.forEach(function(p){
        var on = (p.id === tab.dataset.panel);
        p.hidden = !on;
        p.classList.toggle('is-fading', on);
      });
    });
  });

  /* ---------- korean audio clips (native mp3) + speech fallback ---------- */
  var AUDIO_DIR = '/assets/audio/';
  var AUDIO_FILES = {
    '따라오세요. 같이 가요.': 'today-01.mp3',
    '출구': 'word-chulgu.mp3',
    '대파': 'word-daepa.mp3',
    '귤': 'word-gyul.mp3',
    '정': 'word-jeong.mp3',
    '출구가 반대쪽이에요.': 'quiz-01.mp3',
    '삼각김밥': 'word-samgakgimbap.mp3',
    '얼죽아': 'word-eoljuka.mp3',
    '양머리': 'word-yangmeori.mp3',
    '썸 타다': 'word-sseomtada.mp3',
    '내릴게요': 'word-naerilgeyo.mp3',
    '반찬 더 주세요': 'word-banchan.mp3',
    '눈치': 'word-nunchi.mp3',
    '올리브영 인기 제품': 'word-oliveyoung.mp3',
    '화각': 'word-hwagak.mp3',
    '소뿔': 'word-soppul.mp3',
    '장인의 손길': 'phrase-jangin-son-gil.mp3',
    '따라오세요': 'today-01.mp3',
    '정 들었어요.': 'phrase-jeong-deulda.mp3',
    '미운 정이 들었어요.': 'phrase-miun-jeong.mp3',
    '이건 덤이에요.': 'phrase-deom.mp3',
    '삼각김밥 하나 주세요.': 'phrase-samgakgimbap-hana.mp3',
    '전자레인지에 돌려 주세요.': 'phrase-jeonjareinji.mp3',
    '1-2-3 순서대로 당기면 돼요.': 'phrase-il-i-sam.mp3',
    '1-2-3 순서대로 당기면 돼요': 'phrase-il-i-sam.mp3',
    /* K-Nuance 50 — 2026-12-16, ko-kr-storyteller-9 (word + one line) */
    '설렘': 'n-seollem.mp3',
    '밀당': 'n-mildang.mp3',
    '오빠': 'n-oppa.mp3',
    '이모': 'n-imo.mp3',
    '우리': 'n-uri.mp3',
    '서운하다': 'n-seounhada.mp3',
    '선배': 'n-seonbae.mp3',
    '갑질': 'n-gapjil.mp3',
    '수고하셨습니다': 'n-sugohaesseumnida.mp3',
    '어쩔 수 없다': 'n-eojjeol-su-eopda.mp3',
    '정성': 'n-jeongseong.mp3',
    '괜찮아요, 이거 드세요.': 'phrase-gwaenchanayo-igeo-deuseyo.mp3'
  };
  var clip = { el:null, owner:null, reset:null };

  var clearClip = function(){
    if(clip.el){
      try{ clip.el.pause(); clip.el.currentTime = 0; }catch(e){}
      clip.el = null;
    }
    var owner = clip.owner, reset = clip.reset;
    clip.owner = null; clip.reset = null;
    if(owner){
      owner.classList.remove('is-speaking');
      if(owner.hasAttribute('aria-pressed')) owner.setAttribute('aria-pressed','false');
    }
    try{ window.speechSynthesis.cancel(); }catch(e){}
    if(reset) reset();
  };

  /* Plays the mapped mp3 for a phrase. Returns false when there is no clip
     to play or audio is unavailable, so the caller can fall back to speech. */
  var playClip = function(text, owner, onReset, onFail){
    clearClip();
    var file = AUDIO_FILES[text];
    if(!file || typeof Audio === 'undefined') return false;
    var a;
    try{ a = new Audio(AUDIO_DIR + file); a.preload = 'auto'; }catch(e){ return false; }
    clip.el = a; clip.owner = owner || null; clip.reset = onReset || null;
    if(owner) owner.classList.add('is-speaking');
    a.addEventListener('ended', function(){ if(clip.el === a) clearClip(); });
    a.addEventListener('error', function(){
      if(clip.el !== a) return;
      clearClip();
      if(onFail) onFail();
    });
    var p = null;
    try{ p = a.play(); }catch(e){ p = null; }
    if(p && typeof p.catch === 'function'){
      p.catch(function(){
        if(clip.el !== a) return;
        clearClip();
        if(onFail) onFail();
      });
    }
    return true;
  };
  window.addEventListener('pagehide', clearClip);

  /* ---------- listen — mp3 first, speechSynthesis as fallback ---------- */
  var btn = document.getElementById('listenBtn');
  var note = document.getElementById('listenNote');

  if(btn && note){
    var NOTE_DEFAULT = 'Tap to hear it · Korean native audio';
    var NOTE_NO_VOICE = 'No Korean voice on this browser — open this page on your iPhone to hear it.';
    /* The line for the day comes from the page, so Today can change without
       a code change; the old sentence stays as the fallback. */
    var lineEl = document.querySelector('.line-kr');
    var SENTENCE = (lineEl && lineEl.textContent.trim()) || btn.getAttribute('data-say') || '따라오세요. 같이 가요.';
    var speaking = false, timers = [];

    var clearTimers = function(){ timers.forEach(clearTimeout); timers = []; };
    var setSpeaking = function(on){
      speaking = on;
      btn.classList.toggle('is-speaking', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      note.classList.remove('is-warn');
      note.textContent = on ? 'Playing · ' + SENTENCE : NOTE_DEFAULT;
    };
    var hardStop = function(){
      clearTimers();
      clearClip();
      try{ window.speechSynthesis.cancel(); }catch(e){}
      setSpeaking(false);
    };
    var startSpeech = function(){
      if(!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined'){
        note.textContent = 'This browser has no speech engine — the sentence is in the text above.';
        note.classList.add('is-warn');
        return;
      }
      try{ window.speechSynthesis.cancel(); }catch(e){}
      clearTimers();
      var u = new SpeechSynthesisUtterance(SENTENCE);
      u.lang = 'ko-KR';
      u.rate = 0.82;
      u.pitch = 1.0;
      u.volume = 1.0;
      var voices = [];
      try{ voices = window.speechSynthesis.getVoices() || []; }catch(e){ voices = []; }
      var ko = voices.filter(function(v){ return (v.lang || '').replace('_','-').toLowerCase().indexOf('ko') === 0; });
      if(ko.length){ u.voice = ko[0]; }

      var settled = false, heard = false;
      var visualUntil = performance.now() + 1500;
      var done = function(warnNoVoice){
        if(settled) return;
        settled = true;
        clearTimers();
        setSpeaking(false);
        if(warnNoVoice){
          note.textContent = NOTE_NO_VOICE;
          note.classList.add('is-warn');
        }
      };
      u.onstart = function(){ heard = true; };
      u.onend = function(){ done(false); };
      u.onerror = function(ev){
        var e = (ev && ev.error) || '';
        if(e === 'canceled' || e === 'interrupted') return;
        var wait = Math.max(0, visualUntil - performance.now());
        timers.push(setTimeout(function(){ done(!heard); }, wait + 40));
      };
      setSpeaking(true);
      try{ window.speechSynthesis.speak(u); }
      catch(e){ done(true); return; }
      timers.push(setTimeout(function(){ if(!heard) done(true); }, 3400));
    };
    btn.addEventListener('click', function(){
      if(speaking){ hardStop(); return; }
      var stopNote = function(){ setSpeaking(false); };
      if(playClip(SENTENCE, btn, stopNote, function(){ startSpeech(); })){
        setSpeaking(true);
      }else{
        startSpeech();
      }
    });
    window.addEventListener('beforeunload', function(){ try{ window.speechSynthesis.cancel(); }catch(e){} });
  }

  /* ---------- korean lab ---------- */
  function speakText(text, target){
    if(!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return;
    try{ window.speechSynthesis.cancel(); }catch(e){}
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR'; u.rate = 0.86; u.pitch = 1.0; u.volume = 1.0;
    var voices = [];
    try{ voices = window.speechSynthesis.getVoices() || []; }catch(e){ voices = []; }
    var ko = voices.filter(function(v){ return (v.lang || '').replace('_','-').toLowerCase().indexOf('ko') === 0; });
    if(ko.length) u.voice = ko[0];
    if(target){
      var off = function(){ target.classList.remove('is-speaking'); };
      target.classList.add('is-speaking');
      u.onend = off; u.onerror = off;
      setTimeout(off, 4000);
    }
    try{ window.speechSynthesis.speak(u); }catch(e){ if(target) target.classList.remove('is-speaking'); }
  }

  function labSpeak(text, target){
    if(target && clip.owner === target){ clearClip(); return; }
    if(playClip(text, target, null, function(){ speakText(text, target); })) return;
    speakText(text, target);
  }

  /* ---------- 101 Guides — one Korean phrase per card ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.lk'), function(lb){
    lb.addEventListener('click', function(){
      var say = lb.getAttribute('data-say') || '';
      if(clip.owner === lb){ clearClip(); return; }
      var reset = function(){
        lb.classList.remove('is-speaking');
        lb.setAttribute('aria-pressed','false');
      };
      lb.setAttribute('aria-pressed','true');
      if(playClip(say, lb, reset, function(){ reset(); speakText(say, lb); })) return;
      reset();
      speakText(say, lb);
    });
  });

  /* nuance word cards + scene vocabulary — one shared listen handler */
  Array.prototype.forEach.call(document.querySelectorAll('.nlbtn'), function(b){
    b.addEventListener('click', function(){
      var say = b.getAttribute('data-say') || '';
      if(clip.owner === b){ clearClip(); return; }
      labSpeak(say, b);
    });
  });

  var labTabs = Array.prototype.slice.call(document.querySelectorAll('.lab-tab'));
  var labPanels = Array.prototype.slice.call(document.querySelectorAll('.lab-panel'));

  function selectLabTab(tab){
    labTabs.forEach(function(t){
      var on = (t === tab);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    labPanels.forEach(function(p){
      var on = (p.id === tab.getAttribute('aria-controls'));
      p.hidden = !on;
      if(on){ p.classList.remove('is-in'); void p.offsetWidth; p.classList.add('is-in'); }
    });
    if(tab.getAttribute('data-lab') === 'quiz') startQuizClock();
  }
  if(labTabs.length){
    labTabs.forEach(function(tab, i){
      tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
      tab.addEventListener('click', function(){ selectLabTab(tab); });
      tab.addEventListener('keydown', function(e){
        var n = null;
        if(e.key === 'ArrowRight') n = (i + 1) % labTabs.length;
        else if(e.key === 'ArrowLeft') n = (i - 1 + labTabs.length) % labTabs.length;
        else if(e.key === 'Home') n = 0;
        else if(e.key === 'End') n = labTabs.length - 1;
        if(n !== null){ e.preventDefault(); labTabs[n].focus(); selectLabTab(labTabs[n]); }
      });
    });
  }

  /* word cards — 3D flip */
  Array.prototype.forEach.call(document.querySelectorAll('.wcard'), function(card){
    var front = card.querySelector('.wface.front');
    var back = card.querySelector('.wface.back');
    var setFlip = function(on){
      card.classList.toggle('is-flipped', on);
      card.setAttribute('aria-pressed', on ? 'true' : 'false');
      if(front) front.setAttribute('aria-hidden', on ? 'true' : 'false');
      if(back) back.setAttribute('aria-hidden', on ? 'false' : 'true');
    };
    card.addEventListener('click', function(e){
      if(e.target.closest('.wl')) return;
      setFlip(!card.classList.contains('is-flipped'));
    });
    card.addEventListener('keydown', function(e){
      if(e.target.closest('.wl')) return;
      if(e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar'){
        e.preventDefault();
        setFlip(!card.classList.contains('is-flipped'));
      }
    });
    var lb = card.querySelector('.wl');
    if(lb) lb.addEventListener('click', function(e){
      e.stopPropagation();
      labSpeak(lb.getAttribute('data-say') || '', lb);
    });
  });

  /* 10-second quiz */
  var quizOpts = Array.prototype.slice.call(document.querySelectorAll('.quiz-opt'));
  var quizFb = document.getElementById('quizFb');
  var quizBlank = document.getElementById('quizBlank');
  var quizListen = document.getElementById('quizListen');
  var quizClock = document.getElementById('quizClock');
  var quizTime = document.getElementById('quizTime');
  var quizBarEl = document.getElementById('quizBar');
  var QUIZ_MS = 10000;
  var quiz = {answered:false, left:QUIZ_MS, timer:null, ran:false};

  function quizPaint(){
    if(!quizTime || !quizBarEl) return;
    quizTime.textContent = String(Math.max(0, Math.ceil(quiz.left / 1000)));
    quizBarEl.style.width = Math.max(0, (quiz.left / QUIZ_MS) * 100) + '%';
  }
  function startQuizClock(){
    if(!quizOpts.length || quiz.answered || quiz.timer || quiz.ran) return;
    quiz.ran = true;
    quiz.timer = setInterval(function(){
      quiz.left = Math.max(0, quiz.left - 100);
      quizPaint();
      if(quiz.left <= 0){
        clearInterval(quiz.timer); quiz.timer = null;
        if(quizClock) quizClock.classList.add('is-out');
        if(!quiz.answered && quizFb && !quizFb.innerHTML.trim()){
          quizFb.className = 'quiz-fb is-soft';
          quizFb.innerHTML = '<p><span class="mark" aria-hidden="true">·</span><span><strong>시간 종료</strong> — 그래도 계속 골라 보세요. <span class="en">Time’s up, but the options stay open.</span></span></p>';
        }
      }
    }, 100);
  }
  quizOpts.forEach(function(option){
    option.addEventListener('click', function(){
      if(quiz.answered) return;
      if(option.getAttribute('data-correct') === 'true'){
        quiz.answered = true;
        if(quiz.timer){ clearInterval(quiz.timer); quiz.timer = null; }
        option.classList.add('is-correct');
        quizOpts.forEach(function(b){ b.disabled = true; });
        quizBlank.textContent = '출구';
        quizBlank.classList.add('is-filled');
        quizFb.className = 'quiz-fb is-good';
        quizFb.innerHTML = '<p><span class="mark" aria-hidden="true">✓</span><span><strong lang="ko">정답! 출구(Exit)</strong><span class="kr"> — 1번 출구, 4번 출구처럼 숫자와 함께 가장 많이 써요.</span><span class="en">Correct — 출구 is the exit. You will use it most with a number: 1번 출구, 4번 출구.</span></span></p>';
        if(quizListen) quizListen.disabled = false;
      }else{
        option.classList.add('is-wrong');
        quizFb.className = 'quiz-fb is-bad';
        quizFb.innerHTML = '<p><span class="mark" aria-hidden="true">↺</span><span><strong lang="ko">아쉬워요!</strong><span class="kr"> 바깥으로 나가는 문이에요. 다시 골라 보세요.</span><span class="en">Not quite — it’s the door that takes you outside. Try again.</span></span></p>';
      }
    });
  });
  if(quizListen) quizListen.addEventListener('click', function(){ labSpeak('출구가 반대쪽이에요.', quizListen); });
  quizPaint();

  /* k-nuance toggles */
  var nuTabs = Array.prototype.slice.call(document.querySelectorAll('.nu-tab'));
  var nuBodies = Array.prototype.slice.call(document.querySelectorAll('.nu-body'));
  nuTabs.forEach(function(nuBtn){
    nuBtn.addEventListener('click', function(){
      var key = nuBtn.getAttribute('data-nu');
      nuTabs.forEach(function(b){ b.setAttribute('aria-pressed', b === nuBtn ? 'true' : 'false'); });
      nuBodies.forEach(function(el){
        var on = (el.getAttribute('data-nu') === key);
        el.hidden = !on;
        if(on){ el.classList.remove('is-in'); void el.offsetWidth; el.classList.add('is-in'); }
      });
    });
  });

  /* ---------- guides category filter ---------- */
  var gfBtns = Array.prototype.slice.call(document.querySelectorAll('.gf'));
  var gfGrid = document.getElementById('gcards');
  var gfCards = gfGrid ? Array.prototype.slice.call(gfGrid.querySelectorAll('[data-cat]')) : [];
  var gfStatus = document.getElementById('gfStatus');
  var gfEmpty = document.getElementById('gfEmpty');

  if(gfBtns.length && gfCards.length){
    var gfBusy = false;
    var gfApply = function(key, label){
      var shown = 0;
      gfCards.forEach(function(card){
        var on = (key === 'all' || card.getAttribute('data-cat') === key);
        card.hidden = !on;
        if(on) shown++;
      });
      if(gfStatus){
        gfStatus.textContent = (key === 'all')
          ? shown + ' guides'
          : label + ' · ' + shown + (shown === 1 ? ' guide' : ' guides');
      }
      if(gfEmpty) gfEmpty.hidden = (shown !== 0);
    };
    gfBtns.forEach(function(gfBtn){
      gfBtn.addEventListener('click', function(){
        if(gfBtn.getAttribute('aria-pressed') === 'true' || gfBusy) return;
        gfBusy = true;
        gfBtns.forEach(function(other){ other.setAttribute('aria-pressed', other === gfBtn ? 'true' : 'false'); });
        var key = gfBtn.getAttribute('data-filter');
        var label = (gfBtn.childNodes[0] && gfBtn.childNodes[0].nodeValue || gfBtn.textContent || '').replace(/\s+/g, ' ').trim();
        if(gfGrid) gfGrid.classList.add('is-swapping');
        setTimeout(function(){
          gfApply(key, label);
          if(gfGrid){ void gfGrid.offsetWidth; gfGrid.classList.remove('is-swapping'); }
          setTimeout(function(){ gfBusy = false; }, 190);
        }, 180);
      });
    });
  }

  /* ---------- K-Nuance 50 chapter filter ---------- */
  var nfBtns = Array.prototype.slice.call(document.querySelectorAll('.nf'));
  var nfGrid = document.getElementById('ncards');
  var nfCards = nfGrid ? Array.prototype.slice.call(nfGrid.querySelectorAll('.ncard')) : [];
  var nfStatus = document.getElementById('nfStatus');

  if(nfBtns.length && nfCards.length){
    var nfBusy = false;
    var nfApply = function(key, label){
      var shown = 0;
      nfCards.forEach(function(card){
        var on = (key === 'all' || card.getAttribute('data-ch') === key);
        card.hidden = !on;
        if(on) shown++;
      });
      if(nfStatus){
        nfStatus.textContent = (key === 'all')
          ? shown + ' words · 5 chapters'
          : label + ' · ' + shown + ' words';
      }
    };
    nfBtns.forEach(function(nfBtn){
      nfBtn.addEventListener('click', function(){
        if(nfBtn.getAttribute('aria-pressed') === 'true' || nfBusy) return;
        nfBusy = true;
        nfBtns.forEach(function(other){ other.setAttribute('aria-pressed', other === nfBtn ? 'true' : 'false'); });
        var key = nfBtn.getAttribute('data-filter');
        var label = nfBtn.getAttribute('data-label') || nfBtn.textContent;
        if(nfGrid) nfGrid.classList.add('is-swapping');
        setTimeout(function(){
          nfApply(key, label);
          if(nfGrid){ void nfGrid.offsetWidth; nfGrid.classList.remove('is-swapping'); }
          setTimeout(function(){ nfBusy = false; }, 190);
        }, 170);
      });
    });
  }

  /* ---------- nuance quiz ---------- */
  var nqList = document.getElementById('nqList');
  if(nqList){
    var nqs = Array.prototype.slice.call(nqList.querySelectorAll('.nq'));
    var nqDoneEl = document.getElementById('nqDone');
    var nqRightEl = document.getElementById('nqRight');
    var nqState = { answered:0, right:0 };
    var nqPaint = function(){
      if(nqDoneEl) nqDoneEl.textContent = nqState.answered + ' / ' + nqs.length;
      if(nqRightEl) nqRightEl.textContent = String(nqState.right);
    };
    nqs.forEach(function(q){
      var opts = Array.prototype.slice.call(q.querySelectorAll('.nq-opt'));
      var fb = q.querySelector('.nq-fb');
      var verdict = fb ? fb.querySelector('.nq-verdict') : null;
      opts.forEach(function(opt){
        opt.addEventListener('click', function(){
          if(q.classList.contains('is-done')) return;
          q.classList.add('is-done');
          var ok = opt.getAttribute('data-correct') === 'true';
          nqState.answered++;
          if(ok) nqState.right++;
          opts.forEach(function(other){
            other.disabled = true;
            if(other.getAttribute('data-correct') === 'true') other.classList.add('is-correct');
          });
          if(!ok) opt.classList.add('is-wrong');
          if(fb && verdict){
            var mark = document.createElement('span');
            mark.className = 'mark';
            mark.setAttribute('aria-hidden','true');
            mark.textContent = ok ? '✓' : '↺';
            var body = document.createElement('span');
            var strong = document.createElement('strong');
            strong.textContent = ok ? (fb.getAttribute('data-ok') || 'Correct.') : (fb.getAttribute('data-no') || 'Not quite.');
            body.appendChild(strong);
            verdict.textContent = '';
            verdict.appendChild(mark);
            verdict.appendChild(body);
            fb.className = 'nq-fb ' + (ok ? 'is-good' : 'is-bad');
            fb.hidden = false;
          }
          nqPaint();
        });
      });
    });
    nqPaint();
  }

  /* ---------- newsletter ---------- */
  var nl = document.getElementById('nl');
  var form = document.getElementById('nlForm');
  var email = document.getElementById('nlEmail');
  var msg = document.getElementById('nlMsg');
  if(nl && form && email && msg){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var v = (email.value || '').trim();
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      if(!ok){
        msg.textContent = 'Please check the email address — one “@” and a dot after it.';
        email.focus();
        return;
      }
      msg.textContent = '';
      nl.classList.add('is-done');
      nl.querySelector('.nl-done').setAttribute('tabindex','-1');
      nl.querySelector('.nl-done').focus();
    });
  }
})();
