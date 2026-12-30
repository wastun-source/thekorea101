(function(){
  "use strict";

  /* ---------- header shadow ---------- */
  var header = document.getElementById('siteHeader');
  if(header){
    var onScroll = function(){ header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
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
    '썸': 'word-sseomtada.mp3',   /* 2026-12-26: 50 Korean Words hub — book headword 썸 plays the 썸 타다 clip (word only) */
    '내릴게요': 'word-naerilgeyo.mp3',
    '반찬 더 주세요': 'word-banchan.mp3',
    '눈치': 'word-nunchi.mp3',
    '올리브영 인기 제품': 'word-oliveyoung.mp3',
    '화각': 'word-hwagak.mp3',
    '소뿔': 'word-soppul.mp3',
    '장인의 손길': 'phrase-jangin-son-gil.mp3',
    '따라오세요': 'today-01.mp3',
    '정 들었어요.': 'phrase-jeong-deulda.mp3',
    '정들었어요.': 'phrase-jeong-deulda.mp3',
    '미운 정이 들었어요.': 'phrase-miun-jeong.mp3',
    '이건 덤이에요.': 'phrase-deom.mp3',
    '삼각김밥 하나 주세요.': 'phrase-samgakgimbap-hana.mp3',
    '전자레인지에 돌려 주세요.': 'phrase-jeonjareinji.mp3',
    '1-2-3 순서대로 당기면 돼요.': 'phrase-il-i-sam.mp3',
    '1-2-3 순서대로 당기면 돼요': 'phrase-il-i-sam.mp3',
    /* Scene Vocabulary — 2026-12-16, ko-kr-storyteller-9 */
    '봉투 필요하세요?': 'phrase-bongtu-piryohaseyo.mp3',
    '데워 드릴까요?': 'phrase-dewo-deurilkkayo.mp3',
    '영수증은 버려 주세요.': 'phrase-yeongsujeung-beoryeo-juseyo.mp3',
    '어디 가요?': 'phrase-eodi-gayo.mp3',
    '반대쪽이에요.': 'phrase-bandaejjogieyo.mp3',
    '같이 가요.': 'phrase-gachi-gayo.mp3',
    '어떻게 만든 거예요?': 'phrase-eotteoke-mandeun-geoyeyo.mp3',
    '사진 찍어도 돼요?': 'phrase-sajin-jjigeodo-dwaeyo.mp3',
    '가까이서 보니까 더 예뻐요.': 'phrase-gakkaiseo-bonikka-deo-yeppeoyo.mp3',
    '조선 시대부터 이어졌어요.': 'phrase-joseon-sidae-buteo-ieojyeosseoyo.mp3',
    '고마워서 어떡해요.': 'phrase-gomawooseo-eotteokhaeyo.mp3',
    '자주 오세요.': 'phrase-jaju-oseyo.mp3',
    '다음에 또 들를게요.': 'phrase-daeume-tto-deulleulgeyo.mp3',
    '정이라는 게 이런 거구나.': 'phrase-jeong-iraneun-ge-ireon-geoguna.mp3',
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
    '대박': 'n-daebak.mp3',
    '괜찮아요, 이거 드세요.': 'phrase-gwaenchanayo-igeo-deuseyo.mp3',
    /* K-Nuance 50 — the other 35 words, 2026-12-16, ko-kr-storyteller-9 (word + one line) */
    '심쿵': 'n-simkung.mp3',
    '애교': 'n-aegyo.mp3',
    '인연': 'n-inyeon.mp3',
    '운명': 'n-unmyeong.mp3',
    '첫사랑': 'n-cheotsarang.mp3',
    '짝사랑': 'n-jjaksarang.mp3',
    '고백': 'n-gobaek.mp3',
    '언니': 'n-eonni.mp3',
    '형': 'n-hyeong.mp3',
    '누나': 'n-nuna.mp3',
    '아저씨': 'n-ajeossi.mp3',
    '아줌마': 'n-ajumma.mp3',
    '삼촌': 'n-samchon.mp3',
    '할머니': 'n-halmeoni.mp3',
    '한': 'n-han.mp3',
    '체면': 'n-chaemyeon.mp3',
    '분위기': 'n-bunwigi.mp3',
    '기분': 'n-gibun.mp3',
    '답답하다': 'n-dapdaphada.mp3',
    '속상하다': 'n-soksanghada.mp3',
    '눈칫밥': 'n-nunchibap.mp3',   /* 2026-12-22: 표준어 표기 — 파일명은 그대로 n-nunchibap.mp3 */
    '눈치밥': 'n-nunchibap.mp3',   /* old spelling alias (keeps older data-say values working) */
    '후배': 'n-hubae.mp3',
    '반말': 'n-banmal.mp3',
    '존댓말': 'n-jondaetmal.mp3',
    '막내': 'n-mangnae.mp3',
    '회식': 'n-hoesik.mp3',
    '잘 부탁드립니다': 'n-jal-butakdeurimnida.mp3',
    '화이팅': 'n-hwaiting.mp3',
    '헐': 'n-heol.mp3',
    '진짜': 'n-jinjja.mp3',
    '아이고': 'n-aigo.mp3',
    '귀찮다': 'n-gwichanta.mp3',
    '민망하다': 'n-minmanghada.mp3',
    '뿌듯하다': 'n-ppudeuthada.mp3',
    '아쉽다': 'n-aswipda.mp3',
    /* 101 Guides № 03–09 — 2026-12-16, ko-kr-storyteller-9 */
    /* 아이스 아메리카노 한 잔 주세요. — same sentence as Easy Story No. 3; mapped in the Story 11 block below */
    '얼음 적게 주세요.': 'phrase-eoreum-jeokge.mp3',
    '수건 두 장 주세요.': 'phrase-sugeon-du-jang.mp3',
    '썸 타는 사람 있어요?': 'phrase-sseom-saram.mp3',
    '우리 무슨 사이야?': 'phrase-museun-sai.mp3',
    '갈아타야 돼요?': 'phrase-garataya.mp3',
    '여기 앉으세요.': 'phrase-yeogi-anjeuseyo.mp3',
    '이거 무슨 반찬이에요?': 'phrase-museun-banchan.mp3',
    '눈치가 빨라요.': 'phrase-nunchi-ppalla.mp3',
    '이거 요즘 인기 많아요?': 'phrase-in-gi-manayo.mp3',
    '반찬 더 주세요.': 'word-banchan.mp3',
    /* 101 Guides Nos. 04, 08, 09 — remaining native clips, 2026-12-16 */
    '사우나는 몇 층이에요?': 'phrase-sauna-myeot-cheung-ieyo.mp3',
    '눈치 보지 마세요.': 'phrase-nunchi-boji-maseyo.mp3',
    '테스트해 봐도 돼요?': 'phrase-teseuteu-bwado-dwaeyo.mp3',
    '발라 봐도 돼요?': 'phrase-balla-bwado-dwaeyo.mp3',
    /* 101 Guides No. 20 — 새해 복 많이 받으세요 (New Year 2027), 2026-12-30, ko-kr-storyteller-9 */
    '새해 복 많이 받으세요.': 'phrase-newyear-badeuseyo.mp3',
    '새해 복 많이 받아!': 'phrase-newyear-bada.mp3',
    '새해 복 많이 받으십시오.': 'phrase-newyear-badeusipsio.mp3',
    '떡국 먹었어요?': 'phrase-newyear-tteokguk-meogeosseoyo.mp3',
    '새해': 'word-saehae.mp3',
    '복': 'word-bok.mp3',
    '많이': 'word-mani.mp3',
    '받으세요': 'word-badeuseyo.mp3',
    '팀장님, 새해 복 많이 받으세요.': 'phrase-newyear-teamjang.mp3',
    '고마워요. 새해 복 많이 받으세요.': 'phrase-newyear-gomawoyo.mp3',
    '야, 새해 복 많이 받아!': 'phrase-newyear-ya-bada.mp3',
    '고마워. 너도 복 많이 받아!': 'phrase-newyear-neodo.mp3',
    '떡국': 'word-tteokguk.mp3',
    '만 나이': 'word-mannai.mp3',
    '세배': 'word-sebae.mp3',
    /* Stories No. 02 — 이발소 거울 속의 뒤통수, 2026-12-17, ko-kr-storyteller-9
       (re-recorded in ko-kr-assistant-5 on 2026-12-17; the featured line is now the
       whole sentence 거스름돈은 그냥 넣어, chosen from three takes by ear) */
    '거스름돈은 그냥 넣어.': 'story02-geunyang-neoheo.mp3',
    '그냥 넣어.': 'story02-geunyang-neoheo.mp3',
    '왔는가.': 'story02-wanneunga.mp3',
    '뒤통수': 'story02-dwitongsu.mp3',
    '제 일 하느라 바쁘지.': 'story02-je-il-haneura.mp3',
    '외투가 얇네.': 'story02-oetuga-yalne.mp3',
    /* From the Stories No. 03 — 운수 좋은 날 Part 1, 2026-12-19
       (the wife's line in ko-kr-storyteller-9; the rest in ko-kr-assistant-5) */
    '오늘은 나가지 말아요. 내가 이렇게 아픈데…': 'story03-oneul-nagaji-marayo.mp3',
    '압다, 별 소리를 다 하는군.': 'story03-appa-byeol-sori.mp3',
    '내가 집에 붙어 있으면 누가 먹여 살릴 줄 알아?': 'story03-nuguga-myeogyeo.mp3',
    '팔십 전이라…. 오늘은 아내에게 설렁탕 한 그릇 사다 줄 수 있겠어.': 'story03-seolleongtang-han-geureut.mp3',
    '남대문 정거장까지 얼마요?': 'story03-namdaemun-jeonggeojang.mp3',
    '일 원 오십 전만 주십시오.': 'story03-il-won-o-sip-jeon.mp3',
    '그러면 달라는 대로 줄 테니 빨리 가요.': 'story03-dalla-neun-daero.mp3',
    '오늘처럼 운이 좋은 날은 다시 없을지도 모르지.': 'story03-unsu-joheun-nal.mp3',
    /* From the Stories No. 04 — 운수 좋은 날 Part 2, 2026-12-19
       (the caped woman's snaps in ko-kr-storyteller-9; the rest in ko-kr-assistant-5) */
    '아씨, 인력거 아니 타시랍시요?': 'story04-assi-innyeokgeo.mp3',
    '왜 이래, 남 귀찮게!': 'story04-nam-gwichanke.mp3',
    '거스름돈은 됐소. 비 오는 날 고생했소.': 'story04-geoseureumdon.mp3',
    '오늘 내가 돈을 막 벌었어. 참 오늘 운수가 좋았느니.': 'story04-unsu-joanneuni.mp3',
    '우리 마누라가 죽었다네.': 'story04-manura-jugeotdanne.mp3',
    '죽기는 누가 죽어. 생때같이 살아만 있단다.': 'story04-saengttaegachi.mp3',
    '이놈아, 내가 미쳤다고 집에 안 들어가니?': 'story04-michyeotdago.mp3',
    '왜 남을 이렇게 귀찮게 굴어!': 'story04-gwichanke-gulgeo.mp3',
    '아따 이놈아, 사십 전이 그리 끔찍하냐.': 'story04-sasip-jeon.mp3',
    /* From the Stories No. 05 — 운수 좋은 날 Part 3 (완결), 2026-12-19, ko-kr-assistant-5 */
    '취하지 않았더라면, 대문에 한 발을 들여놓는 순간 그의 다리가 떨렸으리라.': 'story05-dari-tteollyeosseurira.mp3',
    '이 년아, 말을 해, 말을! 입이 붙었어, 이 오라질 년!': 'story05-mareul-hae.mp3',
    '이 눈깔! 이 눈깔! 왜 나를 바라보지 못하고 천장만 보느냐, 응.': 'story05-i-nunggal.mp3',
    '설렁탕을 사다 놓았는데 왜 먹지를 못하니…': 'story05-seolleongtang-sada.mp3',
    '개똥이가 엄마의 젖을 빼어 놓고 우는 것이었다.': 'story05-gaettongi-jeot.mp3',
    '그는 아내의 손을 잡아 제 이마에 대었다. 얼음장처럼 차가웠다.': 'story05-eoreumjang-chagawotda.mp3',
    '괴상하게도 오늘은, 운수가 좋더니만…': 'story05-unsuga-jotdeoniman.mp3',
    '이 난장맞을 년, 남편이 들어오는데 나와 보지도 않아!': 'story05-nampyeon-deureooneunde.mp3',
    '쿨룩거리는 기침 소리도, 그르렁거리는 숨소리도 들리지 않았다.': 'story05-kullukgeorineun-gichim.mp3',
    '그는 다급하게 얼굴을 들여다보다가 그만 숨이 멎었다.': 'story05-sumi-meomjeotda.mp3',
    '하얗게 식어 가는 국물 위로 마지막 김이 한 줄기 떠올랐다.': 'story05-majimak-gim.mp3',
    /* From the Stories No. 06 — 레디메이드 인생 Part 1, 2026-12-22, ko-kr-storyteller-9 */
    '뭐 어디 빈자리가 있어야지.': 'story06-binjari-isseoyaji.mp3',
    '신문사가 구제기관이 아닌데 남의 사정 난처한 것을 어떻게 하라느냐고 그럽디다.': 'story06-sinmunsa-gujegigwan.mp3',
    '농촌으로 돌아가서 무얼 합니까?': 'story06-nongchon-mueol-hamnida.mp3',
    '지식만 있으면 누구나 양반이 되고 잘 살 수 있다.': 'story06-jisik-yangban.mp3',
    '해태 주어요.': 'story06-haetae-jueoyo.mp3',
    '열여덟 번만 곱하면 백오십만 원이 된다.': 'story06-yeol-yeodeolbeon-gop.mp3',
    '흥! 체면! 공부! 죽여도 인텔리는 만들잖는다.': 'story06-chemyeon-gongbu.mp3',
    '담배 한 갑 주시오.': 'story06-dambae-han-gap.mp3',
    '봄이 발밑에서 짓밟히느라고.': 'story06-bomi-balmit.mp3',
    '이크! 봄을 덤핑하는구나!': 'story06-bom-eul-deomping.mp3',
    '자네 법률책 좀 삼사 구락부에 보내세.': 'story06-beomnyulchaek-samsa.mp3',
    /* From the Stories No. 07 — 레디메이드 인생 Part 2, 2026-12-22, ko-kr-storyteller-9 */
    '들어옵시오.': 'story07-deureoopsio.mp3',
    '가겠다.': 'story07-gagetda.mp3',
    '아따 돈!': 'story07-atta-don.mp3',
    '한턱 하오.': 'story07-hanteok-hao.mp3',
    '저이가 나더러 당신하고 오늘 저녁…… 어때?': 'story07-jeogie-nareora.mp3',
    '부모가 있으면 여기서 이 짓을 해?': 'story07-bumo-isseumyeon.mp3',
    '흥…… 나도 사람이야.': 'story07-nado-saramiya.mp3',
    '에―꾸! 나는 네가 신선인 줄 알았더니, 이제 알고 보니까 사람이로구나!': 'story07-sinseon-ieotdeoni.mp3',
    '계집애의 말이 떨어지기도 전에 P는 불에 덴 듯 벌떡 일어섰다.': 'story07-bure-deun-deut.mp3',
    '정조의 대가로 이십 전을 요구하는 것은 처음 보았다.': 'story07-jeongjo-daegaro.mp3',
    '정조가 그토록 고귀하다면 ‘이십 전에도 팔겠소’ 하며 태연히 사는 여자는 어떻게 설명할 것인가.': 'story07-isip-jeonedo-palgetsso.mp3',
    /* From the Stories No. 08 — 레디메이드 인생 Part 3 (완결), 2026-12-22, ko-kr-storyteller-9 */
    '왜? 내 자식이라고 공장에 못 보내란 법 있답디까?': 'story08-wae-nae-jasik.mp3',
    '정말 그래요? 그럼 왜 공부를 시키잖구?': 'story08-jeongmal-geuraeyo.mp3',
    '거 참 모를 일이오…… 우리 같은 놈은 이 짓을 해가면서도 자식을 공부시키느라고 애를 쓰는데, 되려 공부시킬 줄 아는 양반이 보통학교도 아니 마친 자제를 공장엘 보내요?': 'story08-geo-cham-moreul-ilio.mp3',
    '애차라운 거야 애비 된 내가 더하지요만, 그것이 제게는 약이니까…….': 'story08-aecharoun-geoya.mp3',
    '1934년의 이 세상에도 기적은 있었다. P가 굶어 죽지 않은 것이다.': 'story08-gijeok-1934.mp3',
    '최소한 이십 원은 있어야 했는데, 해 질 무렵에 겨우 십오 원이 변통되었다.': 'story08-gyeou-sibo-won.mp3',
    '월급도 바라지 않고 일만 배우게 해 달라며, 어린아이 하나를 써 달라고 졸랐다.': 'story08-wolgeup-baraji-ankeo.mp3',
    '보통학교나 마쳤나요?': 'story08-botonghakgyo-machyeonayo.mp3',
    '내 자식놈이랍니다.': 'story08-nae-jasiknom-irapnida.mp3',
    '한짐 벗어 놓은 것 같아 몸이 거뜬하고 마음이 느긋했다.': 'story08-hanjim-beoseo-noneun.mp3',
    '레디메이드 인생이 비로소 겨우 임자를 만나 팔리었구나.': 'story08-immja-manna-pallieotguna.mp3',
    /* Easy Story No. 1 — 반찬 더 주세요 (More Banchan, Please), Story 09, 2026-12-22, ko-kr-storyteller-9 */
    '몇 분이세요?': 'story09-myeot-buniseyo.mp3',
    '저기요, 이거 안 시켰어요.': 'story09-jeogiyo-igeo-an-sikyeosseoyo.mp3',
    '그냥 드세요.': 'story09-geunyang-deuseyo.mp3',
    '어묵볶음 더 주세요.': 'story09-eomuk-bokkeum-deo-juseyo.mp3',
    '잘 먹었습니다.': 'story09-jal-meogeotseumnida.mp3',
    '또 와요.': 'story09-tto-wayo.mp3',
    '이모, 여기 콩나물 더 주세요!': 'story09-imo-yeogi-kongnamul.mp3',
    '편한 자리에 앉으세요.': 'story09-pyeonhan-jarie-anjeuseyo.mp3',
    '물 더 주세요.': 'story09-mul-deo-juseyo.mp3',
    '추가 요금 있어요?': 'story09-chuga-yogeum-isseoyo.mp3',
    /* Easy Story No. 2 — 하나 더 가져오세요 (Bring One More), Story 10, 2026-12-22, ko-kr-storyteller-9 */
    '하나 더 가져오세요.': 'story10-hana-deo-gajyeooseyo.mp3',
    '하나만 주세요.': 'story10-hanaman-juseyo.mp3',
    '이거 원 플러스 원이에요.': 'story10-igeo-won-peulleoseu-wonieyo.mp3',
    '이거 하나 드세요.': 'story10-igeo-hana-deuseyo.mp3',
    '잘 마실게요.': 'story10-jal-masilgeyo.mp3',
    '저보다 더 잘 알아요.': 'story10-jeoboda-deo-jal-arayo.mp3',
    '하나 더 드세요.': 'story10-hana-deo-deuseyo.mp3',
    '한 번 더 말해 주세요.': 'story10-han-beon-deo-malhae-juseyo.mp3',
    '물만 주세요.': 'story10-mul-man-juseyo.mp3',
    '커피만 마셨어요.': 'story10-keopi-man-masyeosseoyo.mp3',
    '두 개를 사면 하나는 공짜예요.': 'story10-du-gaereul-samyeon-hana-neun-gongjjayeyo.mp3',
    '시간이 있으면 같이 가요.': 'story10-sigani-isseumyeon-gachi-gayo.mp3',
    /* Easy Story No. 3 — 아이스로 주세요 (Iced, Please), Story 11, 2026-12-22, ko-kr-storyteller-9 */
    '아이스 아메리카노 한 잔 주세요.': 'story11-aiseu-amerikano-han-jan-juseyo.mp3',
    '따뜻한 걸로 드릴까요, 아이스로 드릴까요?': 'story11-ttatteuthan-geollo-deurilkkayo-aiseuro-deurilkkayo.mp3',
    '아이스로 주세요.': 'story11-aiseuro-juseyo.mp3',
    '안 추워요?': 'story11-an-chuwoyo.mp3',
    '그게 뭐예요?': 'story11-geuge-mwoyeyo.mp3',
    '벌써 한 시예요.': 'story11-beolsseo-han-siyeyo.mp3',
    '큰 걸로 주세요.': 'story11-keun-geollo-juseyo.mp3',
    '이걸로 주세요.': 'story11-igeollo-juseyo.mp3',
    '물 드릴까요?': 'story11-mul-deurilkkayo.mp3',
    '문을 열까요?': 'story11-muneul-yeolkkayo.mp3',
    '커피를 안 마셔요.': 'story11-keopireul-an-masyeoyo.mp3',
    '커피를 못 마셔요.': 'story11-keopireul-mot-masyeoyo.mp3',
    /* Easy Story No. 4 — 밥 먹었어요? (Have You Eaten?), Story 12, 2026-12-22, ko-kr-storyteller-9 */
    '밥 먹었어요?': 'story12-bap-meogeosseoyo.mp3',
    '네, 먹었어요.': 'story12-ne-meogeosseoyo.mp3',
    '배고프겠어요.': 'story12-baegopeugesseoyo.mp3',
    '잘 지내요?': 'story12-jal-jinaeyo.mp3',
    '늦게 일어났어요.': 'story12-neutge-ireonasseoyo.mp3',
    '이제 힘이 나요!': 'story12-ije-himi-nayo.mp3',
    '어제 지수 씨를 만났어요.': 'story12-eoje-jisu-ssireul-mannasseoyo.mp3',
    '숙제했어요?': 'story12-sukjehaesseoyo.mp3',
    '피곤하겠어요.': 'story12-pigonhagesseoyo.mp3',
    '맛있겠어요.': 'story12-masitgesseoyo.mp3',
    /* Easy Story No. 5 — 신발을 신고 들어가면 안 돼요 (Shoes Off Inside), Story 13, 2026-12-24, ko-kr-storyteller-9 */
    '신발을 신고 들어가면 안 돼요.': 'story13-sinbareul-sinko-deureogamyeon-an-dwaeyo.mp3',
    '신발을 신고 들어가면 안 돼요': 'story13-sinbareul-sinko-deureogamyeon-an-dwaeyo.mp3',
    '신발을 벗어야 돼요?': 'story13-sinbareul-beoseoya-dwaeyo.mp3',
    '신발은 현관에 놓으세요.': 'story13-sinbareun-hyeongwane-noeuseyo.mp3',
    '이 슬리퍼를 신으세요.': 'story13-i-seullipeoreul-sineuseyo.mp3',
    '손을 씻고 와서 같이 먹어요.': 'story13-soneul-sitko-waseo-gachi-meogeoyo.mp3',
    '손 씻고 오세요. 같이 먹어요.': 'story13-son-sitgo-oseyo-gachi-meogeoyo.mp3',
    '이것도 규칙이에요?': 'story13-igeotdo-gyuchigieyo.mp3',
    '여기서 사진을 찍으면 안 돼요.': 'story13-yeogiseo-sajineul-jjigeumyeon-an-dwaeyo.mp3',
    '도서관에서 음식을 먹으면 안 돼요.': 'story13-doseogwaneseo-eumsigeul-meogeumyeon-an-dwaeyo.mp3',
    '신발을 벗고 들어가세요.': 'story13-sinbareul-beotko-deureogaseyo.mp3',
    '손을 씻고 드세요.': 'story13-soneul-sitko-deuseyo.mp3',
    '우산은 여기에 두세요.': 'story13-usaneun-yeogie-duseyo.mp3',
    '가방은 의자에 놓으세요.': 'story13-gabangeun-uijae-noeuseyo.mp3',
    /* Easy Story No. 6 — 이렇게 해 보세요 (Try It Like This), Story 14, 2026-12-24, ko-kr-storyteller-9 */
    '이렇게 해 보세요.': 'story14-ireoke-hae-boseyo.mp3',
    '이렇게 해 보세요': 'story14-ireoke-hae-boseyo.mp3',
    '목욕은 먼저 씻고 들어가야 돼요.': 'story14-mogyogeun-meonjeo-sitko-deureogaya-dwaeyo.mp3',
    '목욕탕에서는 먼저 씻고 들어가야 돼요.': 'story14-mogyogtangeseo-meonjeo-sitgo-deureogaya-dwaeyo.mp3',
    '그거 양머리예요.': 'story14-geugeo-yangmeoriyeyo.mp3',
    '이렇게 쉬운 거였어요?': 'story14-ireoke-swiun-geoyeosseoyo.mp3',
    '한번 해 보세요.': 'story14-hanbeon-hae-boseyo.mp3',
    '모르는 사람도 자주 도와줘요.': 'story14-moreuneun-saramdo-jaju-dowajwoyo.mp3',
    '한번 입어 보세요.': 'story14-hanbeon-ibeo-boseyo.mp3',
    '이거 먹어 보세요.': 'story14-igeo-meogeo-boseyo.mp3',
    '이렇게 접으세요.': 'story14-ireoke-jeobeuseyo.mp3',
    '그렇게 하면 돼요.': 'story14-geureoke-hamyeon-dwaeyo.mp3',
    '먼저 씻어야 돼요.': 'story14-meonjeo-sisseoya-dwaeyo.mp3',
    '여기서는 조용히 해야 돼요.': 'story14-yeogiseoneun-joyonghi-haeya-dwaeyo.mp3',
    /* Easy Story No. 7 — 왜 아무도 안 앉아요? (Nobody Sits Here), Story 15, 2026-12-24, ko-kr-storyteller-9 */
    '왜 아무도 안 앉아요?': 'story15-wae-amudo-an-anjayo.mp3',
    '저기 자리가 비었어요.': 'story15-jeogi-jariga-bieosseoyo.mp3',
    '그 자리는 임산부 배려석이에요.': 'story15-geu-jarineun-imsanbu-baeryeoseogieyo.mp3',
    '임산부가 앉는 자리라서요.': 'story15-imsanbuga-anneun-jariraseoyo.mp3',
    '그래도 앉으면 안 돼요?': 'story15-geuraedo-anjeumyeon-an-dwaeyo.mp3',
    '임산부가 오면 바로 비켜 줘야 돼요.': 'story15-imsanbuga-omyeon-baro-bikyeo-jwoya-dwaeyo.mp3',
    '분홍색이라서요.': 'story15-bunhongsaegiraseoyo.mp3',
    '오늘은 일요일이라서요.': 'story15-oneureun-iryoiriraseoyo.mp3',
    '아무도 없어요.': 'story15-amudo-eopseoyo.mp3',
    '아무도 안 왔어요.': 'story15-amudo-an-wasseoyo.mp3',
    '여기서 일하는 사람이 많아요.': 'story15-yeogiseo-ilhaneun-sarami-manayo.mp3',
    '제가 자주 가는 카페예요.': 'story15-jega-jaju-ganeun-kapeyeyo.mp3',
    /* '여기 앉으세요.' is already mapped above to phrase-yeogi-anjeuseyo.mp3 */
    /* Easy Story No. 8 — 버리기 전에 씻으세요 (Rinse Before Recycling), Story 16, 2026-12-24, ko-kr-storyteller-9 */
    '버리기 전에 씻으세요.': 'story16-beorigi-jeone-sisseuseyo.mp3',
    '버리기 전에 씻으세요': 'story16-beorigi-jeone-sisseuseyo.mp3',
    '종류대로 나눠서 버리세요.': 'story16-jongnyudaero-nanwoseo-beoriseyo.mp3',
    '이거는 씻어야 돼요.': 'story16-igeoneun-sisseoya-dwaeyo.mp3',
    '라벨은 떼고, 페트병은 찌그러뜨려서 버리세요.': 'story16-rabel-eun-ttego-peteubyeong-eun-jjigeureotteuryeoseo-beoriseyo.mp3',
    '음식물 쓰레기는 저 초록색 통에 버려요.': 'story16-eumsikmul-sseuregineun-jeo-choroksaek-tonge-beoryeoyo.mp3',
    '잘 씻었네요! 이제 진짜 재활용이에요.': 'story16-jal-sisseonneyo-ije-jinjja-jaehwaryongieyo.mp3',
    '잘 씻었네요! 이제 재활용할 수 있어요.': 'story16-jal-sisseonneyo-ije-jaehwaryonghal-su-isseoyo.mp3',
    '먹기 전에 손을 씻으세요.': 'story16-meokgi-jeone-soneul-sisseuseyo.mp3',
    '나가기 전에 불을 꺼 주세요.': 'story16-nagagi-jeone-bureul-kkeo-juseyo.mp3',
    '여기에 쓰레기를 버리지 마세요.': 'story16-yeogie-sseuregireul-beoriji-maseyo.mp3',
    '걱정하지 마세요.': 'story16-geokjeonghaji-maseyo.mp3',
    '비가 오면 우산을 가져가세요.': 'story16-biga-omyeon-usaneul-gajigaseyo.mp3',
    '모르면 물어보세요.': 'story16-moreumyeon-mureoboseyo.mp3',
    /* Easy Story No. 9 — 어른께 드릴 때 (With Both Hands), Story 17, 2026-12-24, ko-kr-storyteller-9 */
    '어른께 드릴 때': 'story17-eoreunkke-deuril-ttae.mp3',
    '어른께 드릴 때는 두 손으로 드려요.': 'story17-eoreunkke-deuril-ttaeneun-du-soneuro-deuryeoyo.mp3',
    '한 손으로 드리면 안 돼요?': 'story17-han-soneuro-deurimyeon-an-dwaeyo.mp3',
    '받을 때도 두 손으로 받으세요.': 'story17-badeul-ttaedo-du-soneuro-badeuseyo.mp3',
    '한국에서는 어른이 먼저 드셔요.': 'story17-hangugeseoneun-eoreuni-meonjeo-deusyeoyo.mp3',
    '다음에 또 와요.': 'story17-daeume-tto-wayo.mp3',
    '다음에 꼭 다시 올게요!': 'story17-daeume-kkok-dasi-olgeyo.mp3',
    '집에 갈 때 인사하세요.': 'story17-jibe-gal-ttae-insahaseyo.mp3',
    '어릴 때 부산에 살았어요.': 'story17-eoril-ttae-busane-sarasseoyo.mp3',
    '어머니께 선물을 드렸어요.': 'story17-eomeonikke-seonmureul-deuryeosseoyo.mp3',
    '선생님께 여쭤봤어요.': 'story17-seonsaengnimkke-yeojjwobwasseoyo.mp3',
    '선생님께 편지를 드렸어요.': 'story17-seonsaengnimkke-pyeonjireul-deuryeosseoyo.mp3',
    '한 손으로 받으면 안 돼요.': 'story17-han-soneuro-badeumyeon-an-dwaeyo.mp3',
    '어른보다 먼저 먹으면 안 돼요.': 'story17-eoreunboda-meonjeo-meogeumyeon-an-dwaeyo.mp3',
    /* Easy Story No. 10 — 말 편하게 해도 돼요? (Drop the Formalities), Story 18, 2026-12-24, ko-kr-storyteller-9 */
    '말 편하게 해도 돼요?': 'story18-mal-pyeonhage-haedo-dwaeyo.mp3',
    '몇 살이에요?': 'story18-myeot-sarieyo.mp3',
    '우리 동갑이네요!': 'story18-uri-donggabineyo.mp3',
    '어른께는 존댓말을 쓰고, 친구에게는 반말을 써요.': 'story18-eoreunkkeneun-jondaenmareul-sseugo-chinguegeneun-banmareul-sseoyo.mp3',
    '반말을 해도 돼요?': 'story18-banmareul-haedo-dwaeyo.mp3',
    '천천히 말해 줘.': 'story18-cheoncheonhi-malhae-jwo.mp3',
    '여기 앉아도 돼요?': 'story18-yeogi-anjado-dwaeyo.mp3',
    '창문을 열어도 돼요?': 'story18-changmuneul-yeoreodo-dwaeyo.mp3',
    '제가 갈게요.': 'story18-jega-galgeyo.mp3',
    '다음에 연락할게요.': 'story18-daeume-yeollakhalgeyo.mp3',
    '날씨에 따라서 옷을 입으세요.': 'story18-nalssie-ttaraseo-oseul-ibeuseyo.mp3',
    '사람에 따라서 생각이 달라요.': 'story18-sarame-ttaraseo-saenggagi-dallayo.mp3',
    /* From the Stories No. 01 — 서울역, 2026-12-17, ko-kr-storyteller-9
       (따라오세요. 같이 가요. is the featured line above, today-01.mp3) */
    '저기요… 길 좀 물어봐도 될까요?': 'story01-jeogiyo-gil.mp3',
    '어디 가세요?': 'story01-eodi-gaseyo.mp3',
    '아이고.': 'story01-aigo.mp3',
    '여기 아니에요. 반대쪽 출구예요.': 'story01-yeogi-anieyo.mp3',
    '저기로 나가서 오른쪽으로 가세요. 오 분이면 돼요.': 'story01-jeogiro-nagaseo.mp3',
    '정말 감사합니다.': 'story01-jeongmal-gamsahamnida.mp3',
    /* Drama Decoder No. 01 — 괜찮아요, 2026-12-17, ko-kr-storyteller-9
       (one voice, three temperatures — the contrast is carried by the wording,
       the pause and the ending, not by the speaker) */
    '아, 나 진짜 괜찮아! 먼저 가!': 'drama01-casual.mp3',
    '아니에요, 정말 괜찮아요. 조심해서 가세요.': 'drama01-polite.mp3',
    '괜찮아요. 신경 쓰지 마세요.': 'drama01-hurt.mp3',
    /* Drama Decoder No. 02 — 어이가 없네, 2026-12-17, ko-kr-storyteller-9 */
    '어이가 없네.': 'drama02-basic.mp3',
    '그 상황이 좀 어이가 없더라고요.': 'drama02-polite.mp3',
    '어이가 없어서 말이 안 나와요.': 'drama02-speechless.mp3',
    /* Drama Decoder No. 03 — 아들아, 너는 계획이 다 있구나, 2026-12-17, ko-kr-storyteller-9 */
    '아들아, 너는 계획이 다 있구나.': 'drama03-casual.mp3',
    '와, 계획이 다 있으시네요.': 'drama03-polite.mp3',
    '사실 나도 아무 계획이 없어.': 'drama03-joking.mp3',
    /* Drama Decoder No. 04 — 우리는 깐부잖아, 2026-12-22, ko-kr-storyteller-9 */
    '힘들면 말해. 우리 친구잖아.': 'drama04-comfort.mp3',
    '우산 가져가요. 오후에 비 온다고 했잖아요.': 'drama04-reason.mp3',
    '그래서 내가 일찍 가자고 했잖아!': 'drama04-complaint.mp3',
    /* 101 Guides No. 12 — 인천공항에서 부산까지, 2026-12-21, ko-kr-storyteller-9
       (the KTX line is recorded as 케이티엑스 for a natural Korean reading) */
    '부산행': 'guide-busanhaeng.mp3',
    '부산 가는 KTX 타는 곳 어디예요?': 'guide-ktx-where.mp3',
    '부산행 KTX는 어디서 타요?': 'guide-busanhaeng-ktx-eodiseo.mp3',
    '이 열차 부산 가요?': 'guide-train-busan.mp3',
    /* 101 Guides No. 13 — 부산 영도 & 유엔기념공원 (Tour No. 02), 2026-12-23, ko-kr-storyteller-9 */
    '유엔기념공원': 'tour02-un-memorial-name.mp3',
    '여기가 유엔기념공원 맞아요?': 'tour02-un-memorial.mp3',
    '영도대교 건너서 가 주세요.': 'tour02-yeongdodaegyo.mp3',
    '영도대교 건너서 흰여울문화마을로 가 주세요.': 'tour02-yeongdodaegyo-village.mp3',
    '창가 자리 있어요?': 'tour02-window-seat.mp3',
    '사진 찍어도 돼요?': 'tour02-photo-ok.mp3',
    /* 101 Guides No. 14 — 자개 (K-Art No. 02), 2026-12-23, ko-kr-storyteller-9 */
    '자개': 'kart02-jagae.mp3',
    '각도에 따라 색이 달라요.': 'kart02-angle-color.mp3',
    '각도에 따라 색이 달라요': 'kart02-angle-color.mp3',
    '이거 수공예예요?': 'kart02-handmade.mp3',
    /* 101 Guides No. 15 — 동해선 기장 당일치기 (Tour No. 03), 2026-12-24, ko-kr-storyteller-9 */
    '기장': 'tour03-gijang-name.mp3',
    '해산물 모둠 주세요.': 'tour03-seafood-set.mp3',
    '해산물 모둠 하나 주세요.': 'tour03-seafood-set-one.mp3',
    '해산물 모둠 주세요': 'tour03-seafood-set.mp3',
    '전철역이 어디예요?': 'tour03-station-where.mp3',
    '창가 자리 있나요?': 'tour03-window-seat.mp3',
    '얼마예요?': 'tour03-how-much.mp3',
    /* 101 Guides No. 16 — 부산 비 오는 날 실내 코스 (Tour No. 04), 2026-12-24, ko-kr-storyteller-9 */
    '스파랜드': 'tour04-spaland-name.mp3',
    '비 올 때 가기 좋은 곳이에요.': 'tour04-rainy-place.mp3',
    '비 올 때 가기 좋은 곳이에요': 'tour04-rainy-place.mp3',
    '찜질복 주세요.': 'tour04-jjimjilbok.mp3',
    '찜질복 주세요': 'tour04-jjimjilbok.mp3',
    '식혜 하나 주세요.': 'tour04-sikhye.mp3',
    '식혜 하나 주세요': 'tour04-sikhye.mp3',
    '안에 들어가도 돼요?': 'tour04-go-inside.mp3',
    /* 101 Guides No. 17 — 김해공항에서 부산 시내로 (Tour No. 05), 2026-12-24, ko-kr-storyteller-9 */
    '공항역': 'tour05-airport-station.mp3',
    '해운대까지 얼마나 걸려요?': 'tour05-haeundae-how-long.mp3',
    '카드 결제 돼요?': 'tour05-card-payment.mp3',
    '카드로 결제돼요?': 'tour05-card-payment-cardro.mp3',
    '트렁크 열어 주세요.': 'tour05-open-trunk.mp3',
    '트렁크 열어 주세요': 'tour05-open-trunk.mp3',
    '여기서 내려 주세요.': 'tour05-get-off-here.mp3',
    '여기서 내려 주세요': 'tour05-get-off-here.mp3',
    /* 101 Guides No. 18 — 부산 로컬 음식 & 주문법 (Tour No. 06), 2026-12-24, ko-kr-storyteller-9 */
    '돼지국밥': 'tour06-gukbap-name.mp3',
    '돼지국밥 한 그릇 주세요.': 'tour06-gukbap-one.mp3',
    '돼지국밥 한 그릇 주세요': 'tour06-gukbap-one.mp3',
    '다대기 따로 주세요.': 'tour06-dadegi-separate.mp3',
    '다대기 따로 주세요': 'tour06-dadegi-separate.mp3',
    '비빔밀면으로 주세요.': 'tour06-bibim-milmyeon.mp3',
    '비빔밀면으로 주세요': 'tour06-bibim-milmyeon.mp3',
    '초장집이 어디예요?': 'tour06-chogamjip-where.mp3',
    /* 101 Guides No. 19 — 부산 숙소 가이드 (Tour No. 07), 2026-12-24, ko-kr-storyteller-9 */
    '오션뷰': 'tour07-oceanview-name.mp3',
    '체크인하고 싶어요.': 'tour07-check-in.mp3',
    '체크인하고 싶어요': 'tour07-check-in.mp3',
    '오션뷰 방 있나요?': 'tour07-ocean-view-room.mp3',
    '짐 좀 맡길 수 있어요?': 'tour07-store-luggage.mp3',
    '주변에 맛집 있어요?': 'tour07-restaurant-nearby.mp3',
    /* 01 Daily Scene — Week 1 Mon–Sat, 2026-12-21, ko-kr-storyteller-9
       (the same line reuses its Scene Vocabulary clip; Friday's quiz line is
       spoken complete — 가야지. 부장님이 오라고 하셨잖아. — so the blank can be heard) */
    '밥 먹었어?': 'daily-mon-01.mp3',
    '아직. 회의가 길어졌어.': 'daily-mon-02.mp3',
    '그럼 나와. 국밥 먹으러 가자.': 'daily-mon-03.mp3',
    '너 때문에 산다, 진짜.': 'daily-mon-04.mp3',
    '아니요, 괜찮아요. 여기 넣을게요.': 'daily-tue-02.mp3',
    '네, 부탁드려요.': 'daily-tue-04.mp3',
    '그 파일 좀 보내줘.': 'daily-wed-01.mp3',
    '응, 지금 보낼게.': 'daily-wed-02.mp3',
    '팀장님, 그 파일 좀 보내 주시겠어요?': 'daily-wed-03.mp3',
    '네, 바로 보내 드릴게요.': 'daily-wed-04.mp3',
    '오히려 좋아': 'daily-thu-00.mp3',
    '비 온대. 등산 취소해야겠다.': 'daily-thu-01.mp3',
    '오히려 좋아. 집에서 영화 보자.': 'daily-thu-02.mp3',
    '너는 맨날 오히려 좋대.': 'daily-thu-03.mp3',
    '인생이 원래 그런 거야.': 'daily-thu-04.mp3',
    '오늘 회식 갈 거야?': 'daily-fri-01.mp3',
    '가야지. 부장님이 ____ 하셨잖아.': 'daily-fri-02.mp3',
    '그럼 먼저 가 있어. 나도 곧 갈게.': 'daily-fri-03.mp3',
    '늦지 마. 눈치 보여.': 'daily-fri-04.mp3',
    '호텔이요. 이 주소예요.': 'daily-sat-02.mp3',
    '반대쪽이에요. 같이 가요.': 'daily-sat-03.mp3',
    '정말요? 감사합니다.': 'daily-sat-04.mp3',
    '정말요?': 'daily-sat-key4.mp3',
    /* Daily Scene · Key expressions without the trailing period (reuse Scene Vocabulary clips) */
    '반대쪽이에요': 'phrase-bandaejjogieyo.mp3',
    '같이 가요': 'phrase-gachi-gayo.mp3'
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

  /* ---------- Learn Korean — one piece at a time + daily rotation (2026-12-21) ----------
     Tabs that hold several pieces (Daily Scene, Scene Vocabulary, From the Stories)
     show exactly one at a time. The piece opened by default is chosen by the Seoul
     date (dayIndex % count) so it changes every day; a URL hash (#story-05,
     #drama-02, #scene-03) opens that piece instead of today's pick.
     Drama Decoder is the exception (2026-12-22): it opens on its episode LIST and
     only shows an episode after a click — see k101DramaInit below. */
  function k101SeoulDayIndex(){
    try{
      var parts = new Intl.DateTimeFormat('en-US', { timeZone:'Asia/Seoul', year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(new Date());
      var o = {};
      parts.forEach(function(p){ o[p.type] = p.value; });
      if(o.year && o.month && o.day) return Math.floor(Date.UTC(+o.year, +o.month - 1, +o.day) / 86400000);
    }catch(e){}
    var d = new Date();
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }
  var k101DayIndex = k101SeoulDayIndex();
  var k101Pickers = [];
  /* the page header is fixed; keep scroll landings below it (its height differs on mobile) */
  function k101ScrollOffset(){
    var header = document.getElementById('siteHeader');
    var hb = header ? header.getBoundingClientRect().bottom : 0;
    return Math.max(72, Math.min(hb || 0, 140)) + 10;
  }

  function k101PickInit(panel){
    if(!panel) return null;
    var items = Array.prototype.slice.call(panel.querySelectorAll('[data-pick-item]'));
    if(items.length < 2) return null;
    var prevBtn = panel.querySelector('[data-pick-dir="prev"]');
    var nextBtn = panel.querySelector('[data-pick-dir="next"]');
    var posEl = panel.querySelector('[data-pick-pos]');
    var count = items.length;
    var todayIdx = ((k101DayIndex % count) + count) % count;
    var cur = 0;
    var pad2 = function(n){ return (n < 10 ? '0' : '') + n; };
    var paint = function(){
      items.forEach(function(it, i){ it.hidden = (i !== cur); });
      items.forEach(function(it, i){
        var badge = it.querySelector('[data-pick-badge]');
        if(badge) badge.hidden = !(i === cur && i === todayIdx);
      });
      if(posEl) posEl.innerHTML = '<b>' + pad2(cur + 1) + '</b> / ' + pad2(count);
    };
    /* top pill bar removed (2026-12-21): Prev / Next scroll to the new piece's top instead */
    var scrollToPiece = function(){
      var target = items[cur];
      if(!target) return;
      var r = target.getBoundingClientRect();
      var off = k101ScrollOffset();
      if(r.top >= off && r.bottom <= window.innerHeight) return;
      var top = Math.max(0, r.top + window.scrollY - off);
      try{ window.scrollTo({ top: top, behavior:'smooth' }); }catch(e){ window.scrollTo(0, top); }
    };
    var show = function(idx, opt){
      idx = ((idx % count) + count) % count;
      cur = idx;
      paint();
      if(opt && opt.hash){
        try{ history.replaceState(null, '', '#' + items[cur].id); }catch(e){}
      }
      if(opt && opt.scroll) window.setTimeout(scrollToPiece, 60);
    };
    if(prevBtn) prevBtn.addEventListener('click', function(){ show(cur - 1, { hash:true, scroll:true }); });
    if(nextBtn) nextBtn.addEventListener('click', function(){ show(cur + 1, { hash:true, scroll:true }); });
    show(todayIdx, null);
    var picker = { panel: panel, items: items, show: show, scrollTo: scrollToPiece, todayIdx: todayIdx, current: function(){ return cur; } };
    k101Pickers.push(picker);
    return picker;
  }
  Array.prototype.forEach.call(document.querySelectorAll('#labpanel-scenes, #labpanel-stories'), function(panel){
    k101PickInit(panel);
  });

  /* Drama Decoder (2026-12-22): the tab opens on the episode LIST (cur = -1).
     A click on a list row opens that episode; "← All episodes" hides it again and
     drops the hash. A deep link (#drama-01 ~ #drama-04, with or without
     ?tab=drama) still opens that episode directly through labDeepLink() → show(). */
  function k101DramaInit(panel){
    if(!panel) return null;
    var items = Array.prototype.slice.call(panel.querySelectorAll('[data-pick-item]'));
    if(!items.length) return null;
    var listEl = panel.querySelector('[data-drama-list]');
    var footEl = panel.querySelector('[data-drama-foot]');
    var prevBtn = panel.querySelector('[data-pick-dir="prev"]');
    var nextBtn = panel.querySelector('[data-pick-dir="next"]');
    var posEl = panel.querySelector('[data-pick-pos]');
    var backBtns = Array.prototype.slice.call(panel.querySelectorAll('[data-drama-back]'));
    var count = items.length;
    var todayIdx = ((k101DayIndex % count) + count) % count;
    var cur = -1;   /* -1 = the episode list is showing; 0..count-1 = that episode is open */
    var pad2 = function(n){ return (n < 10 ? '0' : '') + n; };
    var paint = function(){
      var onList = cur < 0;
      if(listEl) listEl.hidden = !onList;
      if(footEl) footEl.hidden = onList;
      items.forEach(function(it, i){
        it.hidden = onList || i !== cur;
        var badge = it.querySelector('[data-pick-badge]');
        if(badge) badge.hidden = !(i === cur && i === todayIdx);
      });
      if(posEl) posEl.innerHTML = '<b>' + pad2((onList ? todayIdx : cur) + 1) + '</b> / ' + pad2(count);
    };
    var scrollToCurrent = function(){
      var target = cur >= 0 ? items[cur] : listEl;
      if(!target) return;
      var r = target.getBoundingClientRect();
      var off = k101ScrollOffset();
      if(cur >= 0 && r.top >= off && r.bottom <= window.innerHeight) return;
      var top = Math.max(0, r.top + window.scrollY - off);
      try{ window.scrollTo({ top: top, behavior:'smooth' }); }catch(e){ window.scrollTo(0, top); }
    };
    var show = function(idx, opt){
      cur = ((idx % count) + count) % count;
      paint();
      if(opt && opt.hash){
        try{ history.replaceState(null, '', '#' + items[cur].id); }catch(e){}
      }
      if(opt && opt.scroll) window.setTimeout(scrollToCurrent, 60);
    };
    var showList = function(opt){
      cur = -1;
      paint();
      try{ history.replaceState(null, '', window.location.pathname + window.location.search); }catch(e){}
      if(opt && opt.scroll) window.setTimeout(scrollToCurrent, 60);
    };
    if(listEl){
      listEl.addEventListener('click', function(e){
        var a = e.target && e.target.closest ? e.target.closest('[data-drama-open]') : null;
        if(!a) return;
        e.preventDefault();
        show(parseInt(a.getAttribute('data-drama-open'), 10) || 0, { hash:true, scroll:true });
      });
    }
    backBtns.forEach(function(b){
      b.addEventListener('click', function(){ showList({ scroll:true }); });
    });
    if(prevBtn) prevBtn.addEventListener('click', function(){ show(cur < 0 ? count - 1 : cur - 1, { hash:true, scroll:true }); });
    if(nextBtn) nextBtn.addEventListener('click', function(){ show(cur < 0 ? 0 : cur + 1, { hash:true, scroll:true }); });
    paint();
    var picker = { panel: panel, items: items, show: show, showList: showList, scrollTo: scrollToCurrent, todayIdx: todayIdx, current: function(){ return cur; } };
    k101Pickers.push(picker);
    return picker;
  }
  k101DramaInit(document.getElementById('labpanel-drama'));

  /* Quick check — the summary says what the tap will do */
  Array.prototype.forEach.call(document.querySelectorAll('.st-qa'), function(d){
    var sm = d.querySelector('summary');
    if(!sm) return;
    var showText = sm.textContent;
    d.addEventListener('toggle', function(){
      sm.textContent = d.open ? 'Hide answer' : showText;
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
    /* the quiz clock is set up further down the file, so a deep link waits one tick
       for it to exist instead of throwing here and stopping the rest of the script */
    if(tab.getAttribute('data-lab') === 'quiz') window.setTimeout(startQuizClock, 0);
    /* top 4-corner index (2026-12-24): mark the card of the corner now open */
    var idxCards = document.querySelectorAll('.lab-index .lix[data-lab-jump]');
    Array.prototype.forEach.call(idxCards, function(a){
      var on = a.getAttribute('data-lab-jump') === tab.getAttribute('data-lab');
      a.classList.toggle('is-current', on);
      if(on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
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

  /* deep link — /learn/?tab=stories#story-05 opens 05 From the Stories on that story.
     A hash target always wins over today's auto pick. */
  function k101NormalizeHash(hash){
    var h = String(hash || '').replace(/^#/, '');
    var m = /^(story|drama|scene)-0?(\d+)$/.exec(h);
    if(!m) return '';
    var num = m[2];
    if(num.length < 2) num = '0' + num;
    return m[1] + '-' + num;
  }
  function k101FindPickerItem(id){
    for(var i = 0; i < k101Pickers.length; i++){
      var pk = k101Pickers[i];
      for(var j = 0; j < pk.items.length; j++){
        if(pk.items[j].id === id) return { picker: pk, idx: j };
      }
    }
    return null;
  }
  function labDeepLink(){
    var params = null;
    try{ params = new URLSearchParams(window.location.search || ''); }catch(e){ params = null; }
    var want = params ? (params.get('tab') || '').toLowerCase() : '';
    var tabAlias = { daily:'daily', scene:'scenes', scenes:'scenes', vocabulary:'scenes', 'scene-vocabulary':'scenes',
                     nuance:'nu50', 'k-nuance':'nu50', 'k-nuance-50':'nu50', nu50:'nu50', quiz:'quiz',
                     stories:'stories', story:'stories', 'from-the-stories':'stories', 'from-the-story':'stories',
                     drama:'drama', 'drama-decoder':'drama', decoder:'drama' };
    var hash = (window.location.hash || '').replace(/^#/, '');
    var normalized = k101NormalizeHash(hash);
    var direct = hash ? document.getElementById(hash) : null;
    var hit = normalized ? k101FindPickerItem(normalized) : null;
    if(!hit && direct && direct.closest){
      var host = direct.closest('[data-pick-item]');
      if(host) hit = k101FindPickerItem(host.id);
    }
    var lab = tabAlias[want] || '';
    if(!lab && hit){
      var ownerTab = labTabs.filter(function(t){ return t.getAttribute('aria-controls') === hit.picker.panel.id; })[0];
      if(ownerTab) lab = ownerTab.getAttribute('data-lab');
    }
    if(!lab && direct && direct.closest){
      var panel = direct.closest('.lab-panel');
      if(panel){
        var pt = labTabs.filter(function(t){ return t.getAttribute('aria-controls') === panel.id; })[0];
        if(pt) lab = pt.getAttribute('data-lab');
      }
    }
    if(!lab) return;
    var tab = labTabs.filter(function(t){ return t.getAttribute('data-lab') === lab; })[0];
    if(tab) selectLabTab(tab);
    if(hit) hit.picker.show(hit.idx, null);
    var land = function(){
      /* a deeper anchor inside a piece (e.g. #st01-quiz) keeps its own target */
      if(direct && direct.closest && !normalized && direct.closest('[data-pick-item]')){
        try{ direct.scrollIntoView({ behavior:'smooth', block:'center' }); }
        catch(e){ try{ direct.scrollIntoView(); }catch(e2){} }
        direct.classList.remove('is-target'); void direct.offsetWidth; direct.classList.add('is-target');
        return;
      }
      if(hit){
        hit.picker.scrollTo();
        return;
      }
      if(direct && direct.scrollIntoView){
        try{ direct.scrollIntoView({ behavior:'smooth', block:'center' }); }
        catch(e){ try{ direct.scrollIntoView(); }catch(e2){} }
        direct.classList.remove('is-target'); void direct.offsetWidth; direct.classList.add('is-target');
      }
    };
    window.setTimeout(land, 90);
    window.setTimeout(land, 700);
  }
  if(labTabs.length){
    labDeepLink();
    window.addEventListener('hashchange', labDeepLink);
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
    if(!quizOpts || !quiz || !quizOpts.length || quiz.answered || quiz.timer || quiz.ran) return;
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

  /* ---------- stories track filter — All · Easy (TOPIK 2) · Modern (TOPIK 3–4) · Classics (TOPIK 4) (2026-12-23) ---------- */
  var sfBtns = Array.prototype.slice.call(document.querySelectorAll('#sfilters .gf'));
  var sfGrid = document.getElementById('scards');
  var sfCards = sfGrid ? Array.prototype.slice.call(sfGrid.querySelectorAll('.card[data-story]')) : [];
  var sfStatus = document.getElementById('sStatus');

  if(sfBtns.length && sfCards.length){
    var sfBusy = false;
    var sfApply = function(key, label){
      var shown = 0;
      sfCards.forEach(function(card){
        var on = (key === 'all' || card.getAttribute('data-story') === key);
        card.hidden = !on;
        if(on) shown++;
      });
      if(sfStatus){
        sfStatus.textContent = (key === 'all')
          ? 'All · ' + shown + ' stories'
          : label + ' · ' + shown + (shown === 1 ? ' story' : ' stories');
      }
    };
    sfBtns.forEach(function(sfBtn){
      sfBtn.addEventListener('click', function(){
        if(sfBtn.getAttribute('aria-pressed') === 'true' || sfBusy) return;
        sfBusy = true;
        sfBtns.forEach(function(other){ other.setAttribute('aria-pressed', other === sfBtn ? 'true' : 'false'); });
        var key = sfBtn.getAttribute('data-filter');
        var label = sfBtn.getAttribute('data-label')
          || (sfBtn.childNodes[0] && sfBtn.childNodes[0].nodeValue || sfBtn.textContent || '').replace(/\s+/g, ' ').trim();
        if(sfGrid) sfGrid.classList.add('is-swapping');
        setTimeout(function(){
          sfApply(key, label);
          if(sfGrid){ void sfGrid.offsetWidth; sfGrid.classList.remove('is-swapping'); }
          setTimeout(function(){ sfBusy = false; }, 190);
        }, 170);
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
  function k101copyText(text, done){
    var fallback = function(){
      var ok = false;
      try{
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly','');
        ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      }catch(e){ ok = false; }
      done(ok);
    };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){ done(true); }, fallback);
    }else{ fallback(); }
  }

  var nqList = document.getElementById('nqList');
  if(nqList){
    var nqs = Array.prototype.slice.call(nqList.querySelectorAll('.nq'));
    var nqDoneEl = document.getElementById('nqDone');
    var nqRightEl = document.getElementById('nqRight');
    var nqState = { answered:0, right:0 };
    var nqResult = document.getElementById('nqResult');
    var nqScoreEl = document.getElementById('nqrScore');
    var nqLineEl = document.getElementById('nqrLine');
    var nqShare = document.getElementById('nqShare');
    var nqShareX = document.getElementById('nqShareX');
    var nqShareFb = document.getElementById('nqShareFb');
    var nqShareReset = null;
    var nqShareText = function(){
      return 'I scored ' + nqState.right + '/' + nqs.length + ' on Korea 101 Nuance Quiz — Korean beyond subtitles. Try it: https://thekorea101.com/learn/';
    };
    var nqVerdictLine = function(){
      var r = nqState.right, t = nqs.length;
      if(r === t) return 'Perfect. You read the room, not the subtitle.';
      if(r >= t - 1) return 'Almost flawless — one nuance still has its thumb on the scale.';
      if(r >= Math.ceil(t / 2)) return 'Solid. The polite answer and the right answer are not always the same.';
      return 'Worth a second pass — every explanation is open above.';
    };
    var nqPaintResult = function(){
      if(!nqResult) return;
      var done = nqState.answered >= nqs.length;
      nqResult.hidden = !done;
      if(!done) return;
      if(nqScoreEl) nqScoreEl.textContent = 'You scored ' + nqState.right + ' / ' + nqs.length;
      if(nqLineEl) nqLineEl.textContent = nqVerdictLine();
      var text = nqShareText();
      if(nqShareX) nqShareX.href = 'https://x.com/intent/tweet?text=' + encodeURIComponent(text);
      if(nqShare){ nqShare.textContent = 'Share Score'; nqShare.classList.remove('is-copied'); }
      if(nqShareFb) nqShareFb.textContent = '';
    };
    var nqPaint = function(){
      if(nqDoneEl) nqDoneEl.textContent = nqState.answered + ' / ' + nqs.length;
      if(nqRightEl) nqRightEl.textContent = String(nqState.right);
      nqPaintResult();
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
    if(nqShare) nqShare.addEventListener('click', function(){
      k101copyText(nqShareText(), function(ok){
        if(nqShareFb) nqShareFb.textContent = ok ? 'Copied!' : 'Copy failed — select the score above and copy it.';
        if(ok){
          nqShare.textContent = 'Copied!';
          nqShare.classList.add('is-copied');
          clearTimeout(nqShareReset);
          nqShareReset = setTimeout(function(){ nqShare.textContent = 'Share Score'; nqShare.classList.remove('is-copied'); }, 3500);
        }
      });
    });
    nqPaint();
  }

  /* ---------- Learn Korean · top 4-corner index + Next corner preview (2026-12-24) ---------- */
  var k101NextEl = document.getElementById('labNext');
  (function(){
    var index = document.getElementById('labIndex');
    if(!index) return;
    var tabFor = function(lab){
      for(var i = 0; i < labTabs.length; i++){
        if(labTabs[i].getAttribute('data-lab') === lab) return labTabs[i];
      }
      return null;
    };
    var reduceMotion = function(){
      try{ return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; }
    };
    /* a card tap opens that corner and lands with the index cards still in view */
    var landAtIndex = function(){
      var hd = document.getElementById('siteHeader');
      var hb = hd ? Math.max(0, Math.min(hd.getBoundingClientRect().bottom || 0, 200)) : 0;
      var y = Math.max(0, Math.round(index.getBoundingClientRect().top + (window.pageYOffset || 0) - hb - 8));
      try{ window.scrollTo({ top: y, behavior: reduceMotion() ? 'auto' : 'smooth' }); }
      catch(e){ window.scrollTo(0, y); }
    };
    var jumpToCorner = function(lab){
      var tab = tabFor(lab);
      if(!tab) return;
      selectLabTab(tab);
      window.setTimeout(landAtIndex, 40);
    };
    document.addEventListener('click', function(e){
      var a = e.target && e.target.closest ? e.target.closest('[data-lab-jump]') : null;
      if(!a) return;
      e.preventDefault();
      jumpToCorner(a.getAttribute('data-lab-jump'));
    });

    /* Next corner: the Drama Decoder episodes, read from the Drama Decoder list itself */
    var nextList = document.getElementById('labNextList');
    if(nextList){
      var eps = Array.prototype.slice.call(document.querySelectorAll('#labpanel-drama .dd-item-link'));
      nextList.innerHTML = eps.map(function(a, i){
        var title = a.querySelector('.dd-item-title');
        var shortTitle = '';
        if(title){
          var cl = title.cloneNode(true);
          Array.prototype.forEach.call(cl.querySelectorAll('em'), function(em){ if(em.parentNode) em.parentNode.removeChild(em); });
          shortTitle = cl.innerHTML;
        }else{
          shortTitle = a.textContent;
        }
        return '<li><button class="lab-next-ep" type="button" data-open-drama="' + i + '">' +
          '<span class="n">' + (i < 9 ? '0' : '') + (i + 1) + '</span>' +
          '<span class="t">' + shortTitle + '</span></button></li>';
      }).join('');
      nextList.addEventListener('click', function(e){
        var b = e.target && e.target.closest ? e.target.closest('[data-open-drama]') : null;
        if(!b) return;
        var tab = tabFor('drama');
        if(tab) selectLabTab(tab);
        var src = document.querySelector('#labpanel-drama [data-drama-open="' + b.getAttribute('data-open-drama') + '"]');
        if(src) src.click();
      });
    }
  })();

  /* ---------- Daily Scene · scene list, detail, streak, passport (Week 1) ---------- */
  (function(){
    var dataEl = document.getElementById('dailySceneData');
    var stage = document.getElementById('dsStage');
    var passEl = document.getElementById('passportCount');
    var streakEl = document.getElementById('streakCount');
    if(!dataEl || !stage) return;
    var data = null;
    try{ data = JSON.parse(dataEl.textContent || '{}'); }catch(e){ data = null; }
    if(!data || !data.days || !data.days.length) return;
    var days = data.days;
    var dayByKey = {}, cardMeta = {}, cardOrder = [], dayCard = {};
    days.forEach(function(d){
      dayByKey[d.key] = d;
      (d.blocks || []).forEach(function(b){
        if(b.type === 'card'){
          cardMeta[b.id] = { kr:b.kr, en:b.en, day:d.key, dayName:d.name };
          cardOrder.push(b.id);
          dayCard[d.key] = b;
        }
      });
    });

    var PASS_KEY = 'k101.learn.passport.v1';
    var STREAK_KEY = 'k101.learn.streak.v1';
    var readJson = function(k){ try{ var v = window.localStorage.getItem(k); return v ? JSON.parse(v) : null; }catch(e){ return null; } };
    var writeJson = function(k, v){ try{ window.localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };

    var nuanceCards = Array.prototype.slice.call(document.querySelectorAll('.ncard[data-ncard]'));
    var allIds = nuanceCards.map(function(c){ return c.getAttribute('data-ncard'); }).concat(cardOrder);
    var TOTAL = allIds.length;
    var passport = readJson(PASS_KEY);
    if(!Array.isArray(passport)) passport = [];
    passport = passport.filter(function(id, i, arr){ return allIds.indexOf(id) !== -1 && arr.indexOf(id) === i; });
    var hasCard = function(id){ return passport.indexOf(id) !== -1; };

    var pad2 = function(n){ return (n < 10 ? '0' : '') + n; };
    var seoulDateStr = function(){
      try{
        var parts = new Intl.DateTimeFormat('en-US', { timeZone:'Asia/Seoul', year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(new Date());
        var o = {};
        parts.forEach(function(p){ o[p.type] = p.value; });
        if(o.year && o.month && o.day) return o.year + '-' + o.month + '-' + o.day;
      }catch(e){}
      var d = new Date();
      return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
    };
    var shiftDate = function(str, delta){
      var p = String(str).split('-');
      var dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
      dt.setUTCDate(dt.getUTCDate() + delta);
      return dt.getUTCFullYear() + '-' + pad2(dt.getUTCMonth() + 1) + '-' + pad2(dt.getUTCDate());
    };

    /* streak — today counted once, consecutive Seoul days grow it */
    var todayStr = seoulDateStr();
    var st = readJson(STREAK_KEY);
    var streak = 1;
    if(st && st.last === todayStr){
      streak = Math.max(1, parseInt(st.count, 10) || 1);
    }else if(st && st.last === shiftDate(todayStr, -1)){
      streak = (parseInt(st.count, 10) || 0) + 1;
    }
    writeJson(STREAK_KEY, { last: todayStr, count: streak });
    if(streakEl) streakEl.textContent = streak + (streak === 1 ? ' day' : ' days');

    var kindLabel = function(d){ return d.kind === 'Weekly Review' ? 'Review' : d.kind; };
    var keyKrOf = function(d){
      if(d.head && d.head.kr) return d.head.kr;
      var c = dayCard[d.key];
      return c ? c.kr : '';
    };
    var goHtml = function(on){
      return on
        ? '<span class="ds-row-go is-own"><b aria-hidden="true">✓</b> Collected</span>'
        : '<span class="ds-row-go">Read <i aria-hidden="true">→</i></span>';
    };

    var paintPassport = function(){
      if(passEl) passEl.textContent = passport.length + ' / ' + TOTAL + ' collected';
      Array.prototype.forEach.call(document.querySelectorAll('[data-collect]'), function(btn){
        var id = btn.getAttribute('data-collect');
        var on = hasCard(id);
        var small = btn.classList.contains('collect--sm');
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        var lab = btn.querySelector('.collect-label');
        if(lab) lab.textContent = on ? (small ? 'Collected ✓' : 'Collected!') : (small ? 'Collect' : 'Collect Word Card ✓');
      });
      Array.prototype.forEach.call(document.querySelectorAll('.ds-row[data-day]'), function(row){
        var d = dayByKey[row.getAttribute('data-day')];
        var c = d ? dayCard[d.key] : null;
        var on = c ? hasCard(c.id) : false;
        var go = row.querySelector('.ds-row-go');
        if(!go) return;
        if(on) go.classList.add('is-own'); else go.classList.remove('is-own');
        go.innerHTML = on ? '<b aria-hidden="true">✓</b> Collected' : 'Read <i aria-hidden="true">→</i>';
      });
      var chips = Array.prototype.slice.call(document.querySelectorAll('.ds-wc[data-goto-day]'));
      var wn = 0;
      chips.forEach(function(chip){
        var id = chip.getAttribute('data-card-id');
        var on = id ? hasCard(id) : false;
        if(on) wn++;
        chip.classList.toggle('is-own', on);
        var s = chip.querySelector('.ds-wc-state');
        if(s) s.textContent = on ? 'Collected' : 'Open';
      });
      var wc = document.getElementById('dsWeekCount');
      if(wc && chips.length) wc.textContent = wn + ' / ' + chips.length + ' collected this week';
    };
    var setCard = function(id, on){
      if(allIds.indexOf(id) === -1) return;
      var i = passport.indexOf(id);
      if(on && i === -1) passport.push(id);
      if(!on && i !== -1) passport.splice(i, 1);
      writeJson(PASS_KEY, passport);
      paintPassport();
    };
    document.addEventListener('click', function(e){
      var t = e.target;
      var btn = t && t.closest ? t.closest('[data-collect]') : null;
      if(!btn) return;
      var id = btn.getAttribute('data-collect');
      if(allIds.indexOf(id) === -1) return;
      setCard(id, !hasCard(id));
    });

    var nums = ['①','②','③','④','⑤'];
    var letters = ['a','b','c','d'];

    /* Daily Scene is re-rendered on every Prev / Next, so its Listen buttons use
       the shared .nlbtn look and a delegated click handler further down. */
    var escAttr = function(s){
      return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    };
    var listenBtn = function(say){
      var s = String(say || '');
      var aria = 'Listen: ' + s.replace(/_{2,}/g, 'blank');
      return '<button class="listen listen--sm nlbtn ds-listen" type="button" data-say="' + escAttr(s) + '" aria-label="' + escAttr(aria) + '">' +
        '<span class="listen-icon" aria-hidden="true"><svg class="ic-play" viewBox="0 0 12 14"><path d="M1 1l10 6-10 6z" fill="currentColor"/></svg><svg class="ic-stop" viewBox="0 0 12 14"><rect x="1.5" y="1.5" width="9" height="11" fill="currentColor"/></svg></span>' +
        '<span class="listen-text"><strong>Listen</strong></span></button>';
    };

    var lineHtml = function(l, blankable){
      var ko = String(l.ko);
      if(blankable && ko.indexOf('____') !== -1) ko = ko.replace('____', '<span class="ds-blank" id="dsBlank">____</span>');
      return '<li class="ds-line"><span class="ds-dash" aria-hidden="true">—</span><div class="ds-line-body">' +
        '<div class="ds-ko-row"><p class="ds-ko" lang="ko">' + ko + '</p>' + listenBtn(l.ko) + '</div>' +
        '<p class="ds-rom">' + l.rom + '</p>' +
        '<p class="ds-en">' + l.en + '</p></div></li>';
    };
    var sceneHtml = function(b, blankable){
      /* 2026-12-24: a dialogue scene of 3+ lines opens as a one-line preview;
         the rest folds behind "Show all N lines". The Friday quiz keeps every line open. */
      var fold = !blankable && b.lines && b.lines.length >= 3;
      var h = '<div class="ds-scene' + (blankable ? ' ds-scene--quiz' : '') + '"' + (fold ? ' data-ds-lines="' + b.lines.length + '"' : '') + '>';
      if(b.lead) h += '<p class="ds-lead">' + b.lead + '</p>';
      h += '<ol class="ds-lines">' + b.lines.map(function(l){ return lineHtml(l, blankable); }).join('') + '</ol>';
      if(fold) h += '<button class="ds-lines-more" type="button" data-ds-lines-toggle aria-expanded="false"><span>Show all ' + b.lines.length + ' lines</span><i aria-hidden="true">▾</i></button>';
      h += '</div>';
      return h;
    };
    var quizHtml = function(b){
      var opts = b.choices.map(function(c, i){
        return '<button class="ds-opt" type="button" data-i="' + i + '"><span class="num">' + nums[i] + '</span><span lang="ko">' + c + '</span></button>';
      }).join('');
      return '<section class="ds-quiz" data-answer="' + b.answer + '">' +
        sceneHtml({ lines:b.lines }, true) +
        '<p class="ds-quiz-hint">Listen (or read aloud) and choose the word that fills the blank.</p>' +
        '<div class="ds-quiz-opts" role="group" aria-label="Choose the missing word">' + opts + '</div>' +
        '<p class="ds-quiz-fb" aria-live="polite" hidden></p>' +
        '</section>';
    };
    var reviewHtml = function(b){
      var qs = b.questions.map(function(q, qi){
        var opts = q.opts.map(function(o, oi){
          return '<button class="ds-ropt" type="button" data-i="' + oi + '"><span class="num">' + letters[oi] + '</span><span>' + o + '</span></button>';
        }).join('');
        return '<li class="ds-rq" data-q="' + qi + '" data-answer="' + q.answer + '">' +
          '<p class="ds-rq-q"><span class="ds-rq-no">Q' + (qi + 1) + '</span>' + q.q + '</p>' +
          '<div class="ds-rq-opts" role="group" aria-label="Question ' + (qi + 1) + ' options">' + opts + '</div>' +
          '<p class="ds-rq-fb" aria-live="polite" hidden></p></li>';
      }).join('');
      var chips = b.cards.map(function(id){
        var m = cardMeta[id] || { kr:id, day:'mon' };
        return '<li><button class="ds-wc" type="button" data-goto-day="' + m.day + '" data-card-id="' + id + '">' +
          '<span class="ds-wc-box" aria-hidden="true"></span>' +
          '<span class="ds-wc-kr" lang="ko">' + m.kr + '</span>' +
          '<span class="ds-wc-state">Open</span></button></li>';
      }).join('');
      return '<section class="ds-review">' +
        '<p class="ds-review-lead">' + b.lead + '</p>' +
        '<div class="ds-review-top"><p class="ds-review-score">Answered <b id="dsrDone">0 / ' + b.questions.length + '</b><span>·</span>Correct <b id="dsrRight">0</b></p></div>' +
        '<ol class="ds-rq-list">' + qs + '</ol>' +
        '<p class="ds-review-note" id="dsrNote" hidden>' + b.note + '</p>' +
        '<div class="ds-weekcards">' +
          '<h3>Your week in cards</h3>' +
          '<p class="ds-weekcards-sub">Six cards from Monday to Saturday — each one is collected into your passport as you go.</p>' +
          '<ul class="ds-wc-list">' + chips + '</ul>' +
          '<p class="ds-weekcards-count" id="dsWeekCount">0 / 6 collected this week</p>' +
        '</div>' +
        '<div class="ds-outro"><p>' + b.outro + '</p><p><em>' + b.closing + '</em></p></div>' +
        '</section>';
    };
    var renderBlock = function(b){
      if(b.type === 'scene') return sceneHtml(b, false);
      if(b.type === 'para') return '<p class="ds-para">' + b.html + '</p>';
      if(b.type === 'misses'){
        var hid = b.reveal ? ' hidden data-reveal="' + b.reveal + '"' : '';
        return '<section class="ds-miss"' + hid + '><h3>What the subtitle misses</h3><p>' + b.html + '</p></section>';
      }
      if(b.type === 'try') return '<section class="ds-try"><h3>Try it</h3><p>' + b.html + '</p></section>';
      if(b.type === 'keys'){
        return '<section class="ds-keys"><h3>' + b.heading + '</h3><ul>' + b.items.map(function(it){
          return '<li><span class="ds-key-kr" lang="ko">' + it.kr + '</span><span class="ds-key-en">' + it.en + '</span>' + listenBtn(it.kr) + '</li>';
        }).join('') + '</ul></section>';
      }
      if(b.type === 'link') return '<p class="ds-go"><a class="arrow-link" href="' + b.href + '">' + b.label + ' <i aria-hidden="true">→</i></a></p>';
      if(b.type === 'answer'){
        var hid2 = b.reveal ? ' hidden data-reveal="' + b.reveal + '"' : '';
        return '<p class="ds-answer"' + hid2 + '>' + b.html + '</p>';
      }
      if(b.type === 'quiz') return quizHtml(b);
      if(b.type === 'review') return reviewHtml(b);
      return '';
    };
    var cardHtml = function(b){
      var on = hasCard(b.id);
      return '<section class="ds-card" aria-label="Word card">' +
        '<div class="ds-card-top"><span class="ds-card-tag">Word card</span><span class="ds-card-no">' + b.no + '</span></div>' +
        '<p class="ds-card-kr" lang="ko">' + b.kr + '</p>' +
        '<p class="ds-card-en">' + b.en + '</p>' +
        '<button class="collect collect--card" type="button" data-collect="' + b.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="collect-box" aria-hidden="true"></span><span class="collect-label">' + (on ? 'Collected!' : 'Collect Word Card ✓') + '</span></button>' +
        '</section>';
    };

    var updateReviewScore = function(){
      var rqs = Array.prototype.slice.call(stage.querySelectorAll('.ds-rq'));
      if(!rqs.length) return;
      var done = rqs.filter(function(q){ return q.classList.contains('is-done'); }).length;
      var right = rqs.filter(function(q){ return q.classList.contains('is-ok'); }).length;
      var de = document.getElementById('dsrDone'), re = document.getElementById('dsrRight'), note = document.getElementById('dsrNote');
      if(de) de.textContent = done + ' / ' + rqs.length;
      if(re) re.textContent = String(right);
      if(note) note.hidden = (done < rqs.length);
    };

    var WD_ORDER = ['mon','tue','wed','thu','fri','sat','sun'];
    var wdIdx = ((k101DayIndex % 7) + 3) % 7;   /* 1970-01-01 was a Thursday (index 3) */
    var todayIdx = -1;
    days.forEach(function(d, i){ if(d.key === WD_ORDER[wdIdx]) todayIdx = i; });
    if(todayIdx < 0) todayIdx = ((k101DayIndex % days.length) + days.length) % days.length;

    /* top pill bar removed (2026-12-21): Prev / Next at the foot switch scenes and
       scroll back to the top of the scene card */
    var scrollToScene = function(){
      var r = stage.getBoundingClientRect();
      var off = k101ScrollOffset();
      if(r.top >= off && r.bottom <= window.innerHeight) return;
      var top = Math.max(0, r.top + window.scrollY - off);
      try{ window.scrollTo({ top: top, behavior:'smooth' }); }catch(e){ window.scrollTo(0, top); }
    };

    /* one scene at a time — Prev / Next sit at the foot */
    var currentKey = null;
    var renderDetail = function(key, doScroll){
      var d = dayByKey[key] || days[0];
      var i = days.indexOf(d);
      currentKey = d.key;
      var h = '<article class="ds" data-day="' + d.key + '">';
      /* Today's Pick badge + Week label removed 2026-12-21 — only the left label (MONDAY · DRAMA NUANCE) stays */
      h += '<header class="ds-head"><div class="ds-tags"><span class="ds-kind">' + d.name + ' · ' + kindLabel(d) + '</span></div>';
      /* word block leads (Korean first, English below) — the English title follows it (2026-12-21) */
      /* 2026-12-24: the word is shown once as the headline. When the English title is the
         same text as the word (e.g. Thursday 오히려 좋아) the title is not printed a second time. */
      var headIsTitle = !!(d.head && ((d.head.kr && d.title === d.head.kr) || (d.head.text && d.title === d.head.text)));
      if(d.head){
        h += '<div class="ds-word">';
        if(d.head.kr){
          h += '<span class="ds-word-l">' + d.head.label + '</span>' +
            '<div class="ds-word-main"><div class="ds-word-top">' +
            (headIsTitle
              ? '<h2 class="ds-word-kr" lang="ko">' + d.head.kr + '</h2>'
              : '<span class="ds-word-kr" lang="ko">' + d.head.kr + '</span>') +
            listenBtn(d.head.kr) + '</div>' +
            '<p class="ds-word-sub"><span class="ds-word-rom">' + d.head.rom + '</span><span class="ds-word-note">' + d.head.note + '</span></p></div>';
        }else{
          h += '<span class="ds-word-l">' + d.head.label + '</span>' +
            '<div class="ds-word-main">' + (headIsTitle
              ? '<h2 class="ds-word-en">' + d.head.text + '</h2>'
              : '<span class="ds-word-en">' + d.head.text + '</span>') + '</div>';
        }
        h += '</div>';
      }
      if(!headIsTitle) h += '<h2 class="ds-title">' + d.title + '</h2>';
      if(d.lead) h += '<p class="ds-lead-intro">' + d.lead + '</p>';
      h += '</header>';
      var mainHtml = '', asideHtml = '';
      (d.blocks || []).forEach(function(b){
        if(b.type === 'card') asideHtml += cardHtml(b);
        else mainHtml += renderBlock(b);
      });
      h += '<div class="ds-grid' + (asideHtml ? '' : ' ds-grid--single') + '"><div class="ds-main">' + mainHtml + '</div>' +
        (asideHtml ? '<aside class="ds-aside">' + asideHtml + '</aside>' : '') + '</div>';
      h += '<div class="pick-foot">' +
        '<button class="pick-step" type="button" data-ds-act="prev" aria-label="Previous scene">← Previous</button>' +
        '<span class="pick-pos"><b>' + pad2(i + 1) + '</b> / ' + pad2(days.length) + '</span>' +
        '<button class="pick-step" type="button" data-ds-act="next" aria-label="Next scene">Next →</button>' +
        '</div></article>';
      if(clip.owner && stage.contains(clip.owner)) clearClip();
      stage.setAttribute('data-view', 'detail');
      stage.innerHTML = h;
      /* Next corner (2026-12-24): after the leading dialogue of the day, so the start of
         Drama Decoder sits right below the compact Today's Expression. Other days (story,
         quiz, review) keep it after the main column instead of cutting the piece. */
      if(k101NextEl){
        var leadSc = 0, blocks = d.blocks || [];
        while(blocks[leadSc] && blocks[leadSc].type === 'scene') leadSc++;
        var placed = null;
        if(leadSc > 0 && leadSc < blocks.length){
          var scs = stage.querySelectorAll('.ds-main > .ds-scene');
          if(scs[leadSc - 1]) placed = scs[leadSc - 1];
        }
        if(placed) placed.insertAdjacentElement('afterend', k101NextEl);
        else {
          var grid = stage.querySelector('.ds-grid');
          if(grid) grid.insertAdjacentElement('afterend', k101NextEl);
        }
      }
      paintPassport();
      if(doScroll) scrollToScene();
    };

    stage.addEventListener('click', function(e){
      var t = e.target;
      if(!t || !t.closest) return;
      /* "Show all N lines" / "Show fewer lines" on a folded dialogue scene (2026-12-24) */
      var fl = t.closest('[data-ds-lines-toggle]');
      if(fl && stage.contains(fl)){
        var fsc = fl.closest('.ds-scene');
        if(fsc){
          var fopen = fsc.classList.toggle('is-open');
          fl.setAttribute('aria-expanded', fopen ? 'true' : 'false');
          var flt = fl.querySelector('span');
          if(flt) flt.textContent = fopen ? 'Show fewer lines' : 'Show all ' + fsc.getAttribute('data-ds-lines') + ' lines';
        }
        return;
      }
      var act = t.closest('[data-ds-act]');
      if(act && stage.contains(act)){
        var a = act.getAttribute('data-ds-act');
        if(a === 'prev' || a === 'next'){
          var at = days.indexOf(dayByKey[currentKey]);
          if(at < 0) at = 0;
          var n = (at + (a === 'next' ? 1 : -1) + days.length) % days.length;
          renderDetail(days[n].key, true);
          return;
        }
      }
      var opt = t.closest('.ds-opt');
      if(opt && stage.contains(opt)){
        var quiz = opt.closest('.ds-quiz');
        if(!quiz || quiz.classList.contains('is-solved')) return;
        var ans = parseInt(quiz.getAttribute('data-answer'), 10);
        var oi = parseInt(opt.getAttribute('data-i'), 10);
        var fb = quiz.querySelector('.ds-quiz-fb');
        var blank = quiz.querySelector('#dsBlank');
        var word = (opt.querySelector('span[lang="ko"]') || opt).textContent;
        if(oi === ans){
          quiz.classList.add('is-solved');
          Array.prototype.forEach.call(quiz.querySelectorAll('.ds-opt'), function(b){
            b.disabled = true;
            if(parseInt(b.getAttribute('data-i'), 10) === ans) b.classList.add('is-correct');
          });
          if(blank){ blank.textContent = word; blank.classList.add('is-filled'); }
          if(fb){ fb.hidden = false; fb.className = 'ds-quiz-fb is-good'; fb.textContent = 'Correct — ' + word + '. "He told us to come."'; }
          Array.prototype.forEach.call(stage.querySelectorAll('[data-reveal="fri"]'), function(el){ el.hidden = false; });
        }else{
          opt.classList.add('is-wrong'); opt.disabled = true;
          if(fb){ fb.hidden = false; fb.className = 'ds-quiz-fb is-bad'; fb.textContent = 'Not quite — read the line again: 부장님이 ____ 하셨잖아. Try another.'; }
        }
        return;
      }
      var ropt = t.closest('.ds-ropt');
      if(ropt && stage.contains(ropt)){
        var rq = ropt.closest('.ds-rq');
        if(!rq || rq.classList.contains('is-done')) return;
        rq.classList.add('is-done');
        var rans = parseInt(rq.getAttribute('data-answer'), 10);
        var ri = parseInt(ropt.getAttribute('data-i'), 10);
        var ok = ri === rans;
        rq.classList.toggle('is-ok', ok);
        var allOpts = Array.prototype.slice.call(rq.querySelectorAll('.ds-ropt'));
        allOpts.forEach(function(b){
          b.disabled = true;
          if(parseInt(b.getAttribute('data-i'), 10) === rans) b.classList.add('is-correct');
        });
        if(!ok) ropt.classList.add('is-wrong');
        var rfb = rq.querySelector('.ds-rq-fb');
        if(rfb){
          var rightTxt = allOpts[rans].querySelector('span:last-child').textContent;
          rfb.hidden = false;
          rfb.className = 'ds-rq-fb ' + (ok ? 'is-good' : 'is-bad');
          rfb.textContent = (ok ? 'Correct — ' : 'Not quite — the answer is ') + letters[rans] + ') ' + rightTxt;
        }
        updateReviewScore();
        return;
      }
      var chip = t.closest('.ds-wc[data-goto-day]');
      if(chip && stage.contains(chip)){
        var gk = chip.getAttribute('data-goto-day');
        if(dayByKey[gk]) renderDetail(gk, true);
        return;
      }
    });

    /* Daily Scene Listen — delegated, because the scene HTML is rebuilt on every switch */
    stage.addEventListener('click', function(e){
      var lb = e.target && e.target.closest ? e.target.closest('.nlbtn') : null;
      if(!lb || !stage.contains(lb)) return;
      if(clip.owner === lb){ clearClip(); return; }
      labSpeak(lb.getAttribute('data-say') || '', lb);
    });

    renderDetail(days[todayIdx].key, false);
  })();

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

  /* ---------- Books · release alert (2026-12-17) ----------
     Static site, so the address is kept in this browser and the done screen
     hands the same request to the visitor's mail app for the desk. */
  (function(){
    var sec = document.getElementById('release-alert');
    var form = document.getElementById('raForm');
    if(!sec || !form) return;
    var email = document.getElementById('raEmail');
    var row = email && email.closest ? email.closest('.bk-input-row') : null;
    var msg = document.getElementById('raMsg');
    var done = document.getElementById('raDone');
    var who = document.getElementById('raDoneWho');
    var listEl = document.getElementById('raDoneList');
    var mailto = document.getElementById('raMailto');
    var again = document.getElementById('raAgain');
    var KEY = 'k101.books.release-alert.v1';
    var NAMES = { all:'All books', stories:'Short stories', korean:'Korean learning', guides:'101 Guides' };
    var picks = Array.prototype.slice.call(form.querySelectorAll('.bk-pick input[type="checkbox"]'));
    var all = form.querySelector('.bk-pick input[data-interest="all"]');

    var paint = function(){
      picks.forEach(function(b){
        var lab = b.closest ? b.closest('.bk-pick') : null;
        if(lab) lab.classList.toggle('is-on', !!b.checked);
        if(b !== all){
          b.disabled = !!(all && all.checked);
          if(lab) lab.classList.toggle('is-off', !!b.disabled);
        }
      });
    };
    picks.forEach(function(b){
      b.addEventListener('change', function(){
        if(b === all){
          if(b.checked) picks.forEach(function(o){ if(o !== all) o.checked = false; });
        }else if(b.checked && all){
          all.checked = false;
        }
        if(msg) msg.textContent = '';
        paint();
      });
    });
    paint();

    var chosen = function(){
      if(all && all.checked) return ['all'];
      return picks.filter(function(b){ return b !== all && b.checked; })
                  .map(function(b){ return b.getAttribute('data-interest'); });
    };
    var namesOf = function(keys){ return keys.map(function(k){ return NAMES[k] || k; }); };

    if(email){
      email.addEventListener('input', function(){
        if(row) row.classList.remove('is-bad');
        if(msg) msg.textContent = '';
      });
    }

    form.addEventListener('submit', function(e){
      e.preventDefault();
      var v = email ? (email.value || '').trim() : '';
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){
        if(msg) msg.textContent = 'Check the email address — one “@” and a dot after it.';
        if(row) row.classList.add('is-bad');
        if(email) email.focus();
        return;
      }
      var keys = chosen();
      if(!keys.length){
        if(msg) msg.textContent = 'Choose at least one shelf — or leave “All books” ticked.';
        return;
      }
      if(row) row.classList.remove('is-bad');
      if(msg) msg.textContent = '';

      try{
        var saved = JSON.parse(window.localStorage.getItem(KEY) || '[]');
        if(!Array.isArray(saved)) saved = [];
        saved.push({ email:v, books:keys, at:new Date().toISOString() });
        window.localStorage.setItem(KEY, JSON.stringify(saved));
      }catch(err){}

      var names = namesOf(keys);
      if(who) who.textContent = v;
      if(listEl) listEl.textContent = names.join(' · ');
      if(mailto){
        var subject = 'Release alert — The Korea 101 Books (' + names.join(', ') + ')';
        var body = 'Please add me to the release alert for The Korea 101 books.\n\n'
          + 'Email: ' + v + '\n'
          + 'Books: ' + names.join(', ') + '\n\n'
          + 'Sent from https://thekorea101.com/books/';
        mailto.href = 'mailto:wastun@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      }
      sec.classList.add('is-done');
      if(done) done.focus();
    });

    if(again) again.addEventListener('click', function(){
      sec.classList.remove('is-done');
      if(email){ email.focus(); email.select(); }
    });
  })();
})();

/* ===== 2026-12-27 menu redesign: primary nav dropdowns · mobile drawer · site search ===== */
(function(){
  "use strict";
  var doc = document;
  var root = doc.documentElement;
  var nav = doc.getElementById('primaryNav');
  if(!nav) return;

  /* ---- desktop dropdown toggles (click on the caret; hover handled by CSS) ---- */
  var items = Array.prototype.slice.call(nav.querySelectorAll('.nav-item'));
  function closeAll(except){
    items.forEach(function(it){
      if(it === except) return;
      it.classList.remove('is-open');
      var b = it.querySelector('.nav-caret');
      if(b) b.setAttribute('aria-expanded','false');
    });
  }
  items.forEach(function(it){
    var btn = it.querySelector('.nav-caret');
    if(!btn) return;
    btn.addEventListener('click', function(e){
      e.preventDefault(); e.stopPropagation();
      var on = !it.classList.contains('is-open');
      closeAll(it);
      it.classList.toggle('is-open', on);
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  });
  doc.addEventListener('click', function(e){
    if(!(e.target && e.target.closest && e.target.closest('.nav-item'))) closeAll(null);
  });
  nav.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){
      var open = nav.querySelector('.nav-item.is-open');
      if(open){
        closeAll(null);
        var b = open.querySelector('.nav-caret');
        if(b) b.focus();
      }
    }
  });

  /* ---- mobile hamburger drawer ---- */
  var mBtn = doc.getElementById('mnavBtn');
  var veil = doc.createElement('div');
  veil.className = 'nav-veil'; veil.id = 'navVeil';
  doc.body.appendChild(veil);
  var mq = window.matchMedia ? window.matchMedia('(max-width: 900px)') : null;
  function isMobile(){ return mq ? mq.matches : window.innerWidth <= 900; }
  function setDrawer(open){
    nav.classList.toggle('is-open', open);
    root.classList.toggle('nav-open', open);
    if(mBtn){
      mBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      mBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    if(open) closeAll(null);
  }
  if(mBtn) mBtn.addEventListener('click', function(){ setDrawer(!nav.classList.contains('is-open')); });
  veil.addEventListener('click', function(){ setDrawer(false); });
  doc.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && nav.classList.contains('is-open')){ setDrawer(false); if(mBtn) mBtn.focus(); }
  });
  nav.addEventListener('click', function(e){
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if(a && nav.classList.contains('is-open') && isMobile()) setDrawer(false);
  });
  if(mq && mq.addEventListener) mq.addEventListener('change', function(ev){ if(!ev.matches) setDrawer(false); });
  else if(mq && mq.addListener) mq.addListener(function(ev){ if(!ev.matches) setDrawer(false); });

  /* ---- Stories track deep link: /stories/?level=easy|modern|classic ---- */
  (function(){
    var btns = doc.querySelectorAll('#sfilters .gf');
    if(!btns.length) return;
    var p = null;
    try{ p = new URLSearchParams(location.search || ''); }catch(e){}
    if(!p) return;
    var lv = (p.get('level') || '').toLowerCase();
    var alias = { easy:'easy', basic:'easy', modern:'modern', classic:'classic', classics:'classic' };
    var key = alias[lv];
    if(!key) return;
    var btn = doc.querySelector('#sfilters .gf[data-filter="' + key + '"]');
    if(btn) window.setTimeout(function(){ btn.click(); }, 40);
  })();

  /* ---- Guides deep link: mark Culture / Travel current when /guides/?cat=culture|travel ---- */
  (function(){
    if(location.pathname.replace(/\/+$/, '') !== '/guides') return;
    var p = null;
    try{ p = new URLSearchParams(location.search || ''); }catch(e){}
    var cat = p ? (p.get('cat') || '').toLowerCase() : '';
    var group = '';
    if(['culture','food','manners','k-art','essays'].indexOf(cat) !== -1) group = 'culture';
    else if(['travel','busan','seoul','airport'].indexOf(cat) !== -1) group = 'travel';
    if(!group) return;
    var link = nav.querySelector('.nav-link[data-nav="' + group + '"]');
    if(link){ link.classList.add('is-current'); link.setAttribute('aria-current','true'); }
  })();

  /* ---- site search dialog ---- */
  var SEARCH_DATA = null, SEARCH_LOADING = false;
  var dialog = null, input = null, meta = null, resultsEl = null, noneEl = null, chipsEl = null;
  var activeIdx = -1, lastQuery = '', lastResults = [];
  var MAX = 12;

  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];
    });
  }
  function norm(s){ return String(s || '').toLowerCase(); }
  function track(name, params){
    try{ if(window.gtag) window.gtag('event', name, params || {}); }catch(e){}
  }
  function loadIndex(cb){
    if(SEARCH_DATA){ if(cb) cb(); return; }
    if(SEARCH_LOADING){ return; }
    SEARCH_LOADING = true;
    var s = doc.createElement('script');
    s.src = '/assets/search-index.js';
    s.async = true;
    s.onload = function(){
      SEARCH_LOADING = false;
      SEARCH_DATA = window.K101_SEARCH || [];
      if(cb) cb();
    };
    s.onerror = function(){
      SEARCH_LOADING = false;
      if(meta) meta.textContent = 'Search index could not be loaded — try again in a moment.';
    };
    doc.head.appendChild(s);
  }
  function buildDialog(){
    if(dialog) return;
    dialog = doc.createElement('div');
    dialog.className = 'ksearch'; dialog.id = 'kSearch'; dialog.hidden = true;
    dialog.innerHTML =
      '<div class="ksearch-backdrop" data-search-close></div>' +
      '<div class="ksearch-panel" role="dialog" aria-modal="true" aria-labelledby="kSearchLabel">' +
        '<form class="ksearch-bar" role="search" id="kSearchForm" novalidate>' +
          '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12.8 12.8L17 17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' +
          '<label class="ksearch-lab" id="kSearchLabel" for="kSearchInput">Search The Korea 101</label>' +
          '<input id="kSearchInput" type="search" inputmode="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Search stories, guides, Korean words…">' +
          '<button class="ksearch-close" type="button" data-search-close>Esc</button>' +
        '</form>' +
        '<div class="ksearch-body">' +
          '<p class="ksearch-meta" id="kSearchMeta" aria-live="polite"></p>' +
          '<ul class="ksearch-chips" id="kSearchChips" aria-label="Popular searches">' +
            '<li><button class="ksearch-chip" type="button" data-q="Busan">Busan</button></li>' +
            '<li><button class="ksearch-chip" type="button" data-q="jagae">Jagae</button></li>' +
            '<li><button class="ksearch-chip" type="button" data-q="banchan">Banchan</button></li>' +
            '<li><button class="ksearch-chip" type="button" data-q="Jeong">Jeong</button></li>' +
            '<li><button class="ksearch-chip" type="button" data-q="Drama Decoder">Drama Decoder</button></li>' +
            '<li><button class="ksearch-chip" type="button" data-q="50 Korean Words">50 Korean Words</button></li>' +
          '</ul>' +
          '<ul class="ksearch-results" id="kSearchResults"></ul>' +
          '<p class="ksearch-none" id="kSearchNone" hidden></p>' +
        '</div>' +
        '<div class="ksearch-foot"><span>Enter to open · Esc to close</span><span>thekorea101.com</span></div>' +
      '</div>';
    doc.body.appendChild(dialog);
    input = doc.getElementById('kSearchInput');
    meta = doc.getElementById('kSearchMeta');
    resultsEl = doc.getElementById('kSearchResults');
    noneEl = doc.getElementById('kSearchNone');
    chipsEl = doc.getElementById('kSearchChips');
    var form = doc.getElementById('kSearchForm');

    form.addEventListener('submit', function(e){
      e.preventDefault();
      if(!lastResults.length) return;
      var pick = lastResults[activeIdx >= 0 ? activeIdx : 0];
      if(pick) go(pick.u);
    });
    input.addEventListener('input', function(){ runSearch(input.value); });
    input.addEventListener('keydown', function(e){
      if(!lastResults.length) return;
      if(e.key === 'ArrowDown'){ e.preventDefault(); move(1); }
      else if(e.key === 'ArrowUp'){ e.preventDefault(); move(-1); }
    });
    chipsEl.addEventListener('click', function(e){
      var b = e.target && e.target.closest ? e.target.closest('.ksearch-chip') : null;
      if(!b) return;
      input.value = b.getAttribute('data-q') || '';
      runSearch(input.value);
      input.focus();
    });
    resultsEl.addEventListener('click', function(e){
      var a = e.target && e.target.closest ? e.target.closest('a') : null;
      if(!a) return;
      track('search_select', { search_term: lastQuery, target: a.getAttribute('href') });
      closeDialog();
    });
    resultsEl.addEventListener('mouseover', function(e){
      var a = e.target && e.target.closest ? e.target.closest('a') : null;
      if(!a) return;
      var idx = parseInt(a.getAttribute('data-idx'), 10);
      if(!isNaN(idx) && idx !== activeIdx){ activeIdx = idx; paintActive(); }
    });
  }
  function go(url){
    track('search_select', { search_term: lastQuery, target: url });
    closeDialog();
    window.location.href = url;
  }
  function paintActive(){
    var as = resultsEl ? resultsEl.querySelectorAll('a') : [];
    Array.prototype.forEach.call(as, function(a){
      a.classList.toggle('is-active', parseInt(a.getAttribute('data-idx'), 10) === activeIdx);
      if(parseInt(a.getAttribute('data-idx'), 10) === activeIdx) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current');
    });
  }
  function move(step){
    if(!lastResults.length) return;
    activeIdx = (activeIdx + step + lastResults.length) % lastResults.length;
    paintActive();
    var a = resultsEl.querySelector('a[data-idx="' + activeIdx + '"]');
    if(a && a.scrollIntoView) a.scrollIntoView({ block: 'nearest' });
  }
  function scoreItem(it, terms){
    var t = norm(it.t), d = norm(it.d), k = norm(it.k), c = norm(it.c), u = norm(it.u);
    var sc = 0;
    for(var i = 0; i < terms.length; i++){
      var q = terms[i], hit = false;
      if(t.indexOf(q) !== -1){ sc += 12; hit = true; if(t === q) sc += 20; }
      if(d.indexOf(q) !== -1){ sc += 5; hit = true; }
      if(c.indexOf(q) !== -1){ sc += 4; hit = true; }
      if(k.indexOf(q) !== -1){ sc += 3; hit = true; }
      if(u.indexOf(q) !== -1){ sc += 2; hit = true; }
      if(!hit) return 0;
    }
    return sc;
  }
  function runSearch(raw){
    if(!dialog) return;
    var q = String(raw || '').trim();
    lastQuery = q;
    activeIdx = -1;
    if(chipsEl) chipsEl.style.display = q ? 'none' : '';
    if(!q){
      lastResults = [];
      resultsEl.innerHTML = '';
      noneEl.hidden = true;
      meta.textContent = SEARCH_DATA
        ? ('Search ' + SEARCH_DATA.length + ' pages — stories, guides, Korean corners and books')
        : 'Loading the search index…';
      return;
    }
    if(!SEARCH_DATA){
      meta.textContent = 'Loading the search index…';
      loadIndex(function(){ runSearch(q); });
      return;
    }
    var terms = q.toLowerCase().split(/\s+/).filter(function(s){ return s.length > 0; });
    var scored = [];
    for(var i = 0; i < SEARCH_DATA.length; i++){
      var s = scoreItem(SEARCH_DATA[i], terms);
      if(s > 0) scored.push({ it: SEARCH_DATA[i], s: s, i: i });
    }
    scored.sort(function(a, b){ return b.s - a.s || a.i - b.i; });
    lastResults = scored.slice(0, MAX).map(function(x){ return x.it; });
    if(!lastResults.length){
      resultsEl.innerHTML = '';
      noneEl.hidden = false;
      noneEl.innerHTML = 'No match for <b>“' + esc(q) + '”</b>. Try <b>Busan</b>, <b>jagae</b>, <b>banchan</b>, <b>TOPIK</b>, <b>Drama Decoder</b> or <b>50 Korean Words</b>.';
      meta.textContent = '0 results';
      return;
    }
    noneEl.hidden = true;
    meta.textContent = scored.length + (scored.length === 1 ? ' result' : ' results') + ' for “' + q + '”'
      + (scored.length > MAX ? ' · top ' + MAX : '');
    resultsEl.innerHTML = lastResults.map(function(it, idx){
      var ext = it.x ? ' target="_blank" rel="noopener"' : '';
      return '<li><a href="' + esc(it.u) + '" data-idx="' + idx + '"' + ext + '>' +
        '<span class="ksr-cat">' + esc(it.c || 'The Korea 101') + '</span>' +
        '<span class="ksr-t">' + esc(it.t) + '</span>' +
        '<span class="ksr-d">' + esc(it.d || '') + '</span>' +
      '</a></li>';
    }).join('');
    track('search_term', { search_term: q, results: scored.length });
  }
  function openDialog(prefill){
    buildDialog();
    if(nav.classList.contains('is-open')) setDrawer(false);
    dialog.hidden = false;
    root.classList.add('ksearch-open');
    loadIndex(function(){
      runSearch(input.value || '');
    });
    if(prefill){ input.value = prefill; runSearch(prefill); }
    window.setTimeout(function(){ try{ input.focus(); input.select(); }catch(e){} }, 20);
    meta.textContent = SEARCH_DATA
      ? ('Search ' + SEARCH_DATA.length + ' pages — stories, guides, Korean corners and books')
      : 'Loading the search index…';
    track('search_open');
  }
  function closeDialog(){
    if(!dialog || dialog.hidden) return;
    dialog.hidden = true;
    root.classList.remove('ksearch-open');
    activeIdx = -1;
  }
  doc.addEventListener('click', function(e){
    var t = e.target;
    if(!(t && t.closest)) return;
    var open = t.closest('[data-search-open]');
    if(open){ e.preventDefault(); openDialog(); return; }
    if(t.closest('[data-search-close]')){ closeDialog(); }
  });
  doc.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && dialog && !dialog.hidden) closeDialog();
    if((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')){
      e.preventDefault(); openDialog();
    }
  });
  /* deep link: any page with ?q=… opens the search dialog on load */
  (function(){
    try{
      var p = new URLSearchParams(location.search || '');
      var q = p.get('q');
      if(q && q.trim()) window.setTimeout(function(){ openDialog(q.trim()); }, 0);
    }catch(e){}
  })();
})();
