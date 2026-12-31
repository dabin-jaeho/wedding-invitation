// ===========================
// Kakao SDK Init
// ===========================
// JavaScript 키 (공개 클라이언트 키, developers.kakao.com 에 등록된 도메인에서만 동작)
// 키마다 등록 도메인이 하나라서 hostname 으로 고릅니다. 새 도메인은 한 줄 추가하면 됩니다.
const KAKAO_KEYS = {
  'dabin-jaeho.github.io': '9ff317ee8e99d17c046f5576d30d54bd',
  'raw.githack.com': '3683868fde2d7c4f77f268cb84d7bf93',
};
const KAKAO_APP_KEY = KAKAO_KEYS[location.hostname] || KAKAO_KEYS['raw.githack.com'];

// 웨딩시티 신도림 (서울특별시 구로구 새말로 97 신도림테크노마트)
const VENUE = { name: '웨딩시티 아모르홀', lat: 37.50705, lng: 126.89022 }; // 카카오 장소검색 '웨딩시티 신도림' (id 326511102)

try {
  if (window.Kakao && !Kakao.isInitialized()) Kakao.init(KAKAO_APP_KEY);
} catch (e) {
  console.warn('[kakao] init failed', e);
}

// ===========================
// Link Copy
// ===========================
function copyLink() {
  const url = SHARE_URL;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(showToast).catch(fallbackCopy);
  } else {
    fallbackCopy();
  }
  function fallbackCopy() {
    const ta = document.createElement('textarea');
    ta.value = url;
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try { document.execCommand('copy'); showToast(); } catch (e) {}
    document.body.removeChild(ta);
  }
}

// ===========================
// Address Copy
// ===========================
function copyAddress() {
  const addr = '서울특별시 구로구 새말로 97 신도림테크노마트';
  if (navigator.clipboard) {
    navigator.clipboard.writeText(addr).then(showAddrToast).catch(() => {});
  }
}

function showAddrToast() {
  const toast = document.getElementById('toast');
  toast.textContent = '주소가 복사되었습니다 ✓';
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
    toast.textContent = '링크가 복사되었습니다 ✓';
  }, 2600);
}

function showToast() {
  const toast = document.getElementById('toast');
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}

// ===========================
// Kakao Share
// ===========================
// 공유 카드의 모든 링크는 카카오 콘솔 [플랫폼 > Web 사이트 도메인]에 등록된 실주소로 고정
// (미리보기 주소·?addcal 같은 파라미터가 섞이지 않게, 앱 실행용 executionParams 는 쓰지 않음)
const SHARE_URL = 'https://dabin-jaeho.github.io/wedding-invitation/';
const DIRECTIONS_URL = 'https://map.kakao.com/link/to/' + encodeURIComponent('웨딩시티 신도림') + ',' + VENUE.lat + ',' + VENUE.lng;
// 길찾기 버튼도 등록 도메인(?go=map)으로 보낸 뒤 여기서 카카오맵으로 넘김
if (new URLSearchParams(location.search).get('go') === 'map') location.replace(DIRECTIONS_URL);

function kakaoShare() {
  const pageUrl = SHARE_URL;
  const imageUrl = SHARE_URL + 'images/cover-couple.jpg';
  const directionsUrl = SHARE_URL + '?go=map';
  try {
    if (!window.Kakao || !Kakao.isInitialized()) throw new Error('Kakao SDK not ready');
    Kakao.Share.sendDefault({
      objectType: 'feed',
      content: {
        title: '허재호 ♥ 이다빈 결혼합니다',
        description: '2027. 4. 11 (일) 오전 11시 · 웨딩시티 아모르홀 8F',
        imageUrl,
        imageWidth: 933,
        imageHeight: 1400,
        link: { mobileWebUrl: pageUrl, webUrl: pageUrl },
      },
      buttons: [
        {
          title: '청첩장 보기',
          link: { mobileWebUrl: pageUrl, webUrl: pageUrl },
        },
        {
          title: '길찾기',
          link: { mobileWebUrl: directionsUrl, webUrl: directionsUrl },
        },
      ],
    });
  } catch (e) {
    // SDK 로드/도메인 문제 시 링크 복사로 대체
    console.warn('[kakao] share failed, copying link instead', e);
    copyLink();
  }
}

// ===========================
// Kakao Map
// ===========================
// Static, non-draggable map so page scroll is never trapped; tapping the map
// unlocks drag/zoom. If the SDK can't load (e.g. unregistered domain) the grey
// placeholder simply stays.
function initKakaoMap() {
  const wrap = document.getElementById('kakao-map-wrap');
  const el = document.getElementById('kakao-map');
  const activate = document.getElementById('map-activate');
  if (!wrap || !el) return;

  let started = false;
  function load() {
    if (started) return;
    started = true;
    const s = document.createElement('script');
    s.src = 'https://dapi.kakao.com/v2/maps/sdk.js?appkey=' + KAKAO_APP_KEY + '&autoload=false';
    s.async = true;
    s.onerror = () => console.warn('[kakao] map SDK failed to load');
    s.onload = () => {
      try {
        if (!window.kakao || !kakao.maps || !kakao.maps.load) throw new Error('kakao.maps missing');
        kakao.maps.load(() => {
          try {
            const pos = new kakao.maps.LatLng(VENUE.lat, VENUE.lng);
            const map = new kakao.maps.Map(el, { center: pos, level: 3, draggable: false, scrollwheel: false, disableDoubleClickZoom: true });
            map.setZoomable(false);
            new kakao.maps.Marker({ position: pos, map });
            wrap.classList.add('map-ready');
            activate.addEventListener('click', () => {
              map.setDraggable(true);
              map.setZoomable(true);
              wrap.classList.add('map-active');
            });
            window.addEventListener('resize', () => { map.relayout(); map.setCenter(pos); });
          } catch (e) { console.warn('[kakao] map init failed', e); }
        });
      } catch (e) { console.warn('[kakao] map unavailable', e); }
    };
    document.head.appendChild(s);
  }

  // Load the map SDK only when the section gets close to the viewport.
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some(e => e.isIntersecting)) { io.disconnect(); load(); }
    }, { rootMargin: '600px 0px' });
    io.observe(wrap);
  } else {
    load();
  }
}

// ===========================
// Heart Counter
// ===========================
const HEART_STORAGE_KEY = 'wedding_heart_clicked_2027';

// 하트 공유 카운터 (Firebase Realtime DB, 경로 /hearts/count). 값이 비어 있으면(null) 기존처럼 이 기기 localStorage 만 사용.
// 오너가 Firebase 콘솔의 웹 앱 설정 값을 주면 아래에 넣기만 하면 됨 (databaseURL 필수).
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDjTkKBlxVkYO9C7fmUO_vnQGeJFyNjFTM',
  authDomain: 'wedding-invitation-49317.firebaseapp.com',
  databaseURL: 'https://wedding-invitation-49317-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'wedding-invitation-49317',
  storageBucket: 'wedding-invitation-49317.firebasestorage.app',
  messagingSenderId: '307855622862',
  appId: '1:307855622862:web:ee6096ec1ad1297ae0069f',
}; // 웹 앱 공개 설정 값(비밀 아님). 접근 제어는 firebase/database.rules.json 규칙으로
const FIREBASE_SDK = 'https://www.gstatic.com/firebasejs/10.14.1/';
let heartRemote = null; // 연결되면 { inc() } — 실패/미설정이면 null (로컬 모드)

function setHeartNum(n) {
  const el = document.getElementById('heart-num');
  if (el && Number.isFinite(n)) el.textContent = String(n);
}

async function initHeartRemote() {
  if (!FIREBASE_CONFIG || !FIREBASE_CONFIG.databaseURL) return;
  try {
    const [{ initializeApp }, { getDatabase, ref, onValue, runTransaction }] = await Promise.all([
      import(FIREBASE_SDK + 'firebase-app.js'),
      import(FIREBASE_SDK + 'firebase-database.js'),
    ]);
    const db = getDatabase(initializeApp(FIREBASE_CONFIG));
    const countRef = ref(db, 'hearts/count');
    onValue(countRef, (snap) => {
      const v = snap.val();
      if (typeof v === 'number') setHeartNum(v);
    }, () => { heartRemote = null; }); // 읽기 실패 → 로컬 모드 유지
    heartRemote = {
      inc: () => runTransaction(countRef, (c) => (typeof c === 'number' ? c : 0) + 1),
    };
  } catch (err) {
    heartRemote = null; // 네트워크 실패 등: 조용히 로컬 모드
  }
}

function initHeart() {
  if (localStorage.getItem(HEART_STORAGE_KEY)) {
    document.getElementById('heart-wrap').classList.add('clicked');
  }
  // 저장된 카운트 표시 (공유 카운터가 연결되면 실시간 값으로 덮어씀)
  const saved = localStorage.getItem('wedding_heart_count');
  if (saved) document.getElementById('heart-num').textContent = saved;
  initHeartRemote();
}

function handleHeartClick(e) {
  const wrap = document.getElementById('heart-wrap');
  const rect = wrap.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  // Spawn floating hearts regardless of already-clicked state
  for (let i = 0; i < 5; i++) {
    setTimeout(() => spawnFloatHeart(cx, cy), i * 80);
  }

  if (localStorage.getItem(HEART_STORAGE_KEY)) return; // 기기당 1회
  localStorage.setItem(HEART_STORAGE_KEY, '1');
  wrap.classList.add('clicked');

  const el = document.getElementById('heart-num');
  const next = (parseInt(el.textContent) || 0) + 1;
  el.textContent = next; // 바로 반영(공유 모드면 onValue 가 서버 값으로 맞춤)
  localStorage.setItem('wedding_heart_count', next);
  if (heartRemote) heartRemote.inc().catch(() => {}); // 실패해도 로컬 표시는 유지

  // transform 을 덮어쓰면 가운데 정렬(translateX(-50%))이 풀려 숫자가 옆으로 튐 → scale 속성만 사용
  el.style.scale = '1.4';
  setTimeout(() => { el.style.scale = ''; }, 300);
}

// ===========================
// Photo Book Slider
// ===========================
// 순서 = Figma '갤러리 이미지' 프레임 왼쪽→오른쪽 (2-1011, 2-413, 2-357, 5-104, 2-89, 2-893, 5-392, 2-649)
const galleryPhotos = [6, 3, 2, 4, 1, 5, 7, 8].map(n => `images/gallery/g${n}.jpg?v=20261231q`);

// 큰 사진 두 장(겹친 레이어)으로 크로스페이드. 원본은 현재 사진 + 앞뒤 한 장만 미리 받습니다.
function initGallery() {
  const main = document.getElementById('gallery-main');
  const strip = document.getElementById('gallery-thumbs');
  if (!main || !strip) return;
  const thumbs = [...strip.querySelectorAll('.gallery-thumb')];
  const curEl = document.getElementById('gallery-cur');
  const totalEl = document.getElementById('gallery-total');
  const n = galleryPhotos.length;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (totalEl) totalEl.textContent = n;

  const a = document.getElementById('gallery-main-img');
  // 원본을 받기 전에도 src 가 비지 않게 투명 1px (src 없는 img 는 일부 모바일 브라우저에서 엑스박스)
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  if (!a.getAttribute('src')) a.src = BLANK;
  const b = a.cloneNode(false);
  b.removeAttribute('id');
  b.classList.remove('is-current');
  a.after(b);
  let front = a, back = b;
  let current = 0, token = 0, started = false, inView = false, cleanup = 0;
  const preloaded = new Set();

  const preload = (i) => {
    const src = galleryPhotos[(i + n) % n];
    if (preloaded.has(src)) return;
    preloaded.add(src);
    const im = new Image();
    im.decoding = 'async';
    im.src = src;
  };
  const preloadNeighbors = () => { preload(current + 1); preload(current - 1); };

  function centerThumb(i, smooth) {
    const t = thumbs[i];
    const sr = strip.getBoundingClientRect(), tr = t.getBoundingClientRect();
    const left = strip.scrollLeft + (tr.left - sr.left) - (sr.width - tr.width) / 2;
    strip.scrollTo({ left, behavior: smooth && !reduced ? 'smooth' : 'auto' });
  }

  function mark(i) {
    thumbs.forEach((t, k) => {
      t.classList.toggle('active', k === i);
      if (k === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
    });
    if (curEl) curEl.textContent = i + 1;
  }

  function show(i, animate) {
    i = (i + n) % n;
    if (started && i === current) return;
    current = i;
    mark(i);
    centerThumb(i, true);
    if (!started) return; // 아직 화면 근처가 아니면 원본은 받지 않음
    const my = ++token;
    const next = back;
    next.src = galleryPhotos[i];
    preloaded.add(galleryPhotos[i]);
    const swap = () => {
      if (my !== token) return;
      clearTimeout(cleanup);
      const prev = front;
      [a, b].forEach(el => el.classList.remove('is-entering', 'is-leaving'));
      prev.classList.remove('is-current');
      next.classList.add('is-current');
      if (animate && !reduced) {
        prev.classList.add('is-leaving');
        void next.offsetWidth; // 애니메이션 재시작
        next.classList.add('is-entering');
        cleanup = setTimeout(() => [a, b].forEach(el => el.classList.remove('is-entering', 'is-leaving')), 480);
      }
      front = next; back = prev;
      preloadNeighbors();
    };
    (next.decode ? next.decode() : Promise.resolve()).then(swap, swap);
  }

  function start() {
    if (started) return;
    started = true;
    front.src = galleryPhotos[current];
    preloaded.add(galleryPhotos[current]);
    preloadNeighbors();
  }

  thumbs.forEach((t, i) => t.addEventListener('click', () => show(i, true)));
  main.querySelector('.gallery-prev')?.addEventListener('click', () => show(current - 1, true));
  main.querySelector('.gallery-next')?.addEventListener('click', () => show(current + 1, true));

  document.addEventListener('keydown', (e) => {
    if (!inView || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    e.preventDefault();
    show(current + (e.key === 'ArrowRight' ? 1 : -1), true);
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => { if (es.some(e => e.isIntersecting)) start(); },
      { rootMargin: '600px 0px' }).observe(main);
    new IntersectionObserver((es) => { es.forEach(e => { inView = e.isIntersecting; }); },
      { threshold: 0.5 }).observe(main);
  } else {
    start(); inView = true;
  }
}

// ===========================
// Letter scroll-driven rise
// ===========================
function initLetterRise() {
  const cover = document.getElementById('cover');
  const letter = document.getElementById('letter');
  if (!cover || !letter) return;

  // Spacer holds layout space while letter is fixed
  const spacer = document.createElement('div');
  spacer.id = 'letter-spacer';
  letter.parentNode.insertBefore(spacer, letter);

  // Show ~50% of letter card at scroll=0 (matches papite.kr reference)
  const startPercent = 50;
  let naturalH = 0;

  function update() {
    const scrollY = window.scrollY;
    const coverH = cover.offsetHeight;

    if (scrollY <= coverH) {
      if (!naturalH) naturalH = letter.offsetHeight;
      spacer.style.height = naturalH + 'px';

      const progress = scrollY / coverH;
      const ty = startPercent * (1 - progress);

      // No forced height/overflow — use natural card height for smooth transition
      letter.style.cssText = `position:fixed;top:0;left:0;width:100%;z-index:10;transform:translateY(${ty}%);`;
    } else {
      spacer.style.height = '0';
      letter.style.cssText = '';
    }
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
}

// ===========================
// Cover open motion (Figma 1449:4 → 1449:342)
// ===========================
// The first downward scroll gesture at the top (wheel / swipe / key) plays the
// open animation once while the page is held still; afterwards scrolling is
// normal. Returning to the very top closes it again so it can replay.
function initCoverOpen() {
  // 표지 시작 인트로 (로드 후 약 2s 안에 끝남):
  // 첫 이미지 decode(최대 0.6s) → 0.06s → 봉투·사진 펼침 0.95–1s → 70% 지점에 이름·날짜 0.4s 페이드
  // → 0.15s 뒤 'Our Wedding Day' 0.9s 등장(블러·살짝 확대). 스크롤을 막지 않음. 재생 중 스크롤하면 표지는 즉시 최종 상태,
  // 위로 돌아와도 닫히거나 다시 재생되지 않음. 줄임 모션이면 처음부터 완성 상태.
  const cover = document.getElementById('cover');
  if (!cover) return;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAUSE = 60, PLAY = 950, INFO_AT = 0.7, TITLE_AFTER_INFO = 150, DECODE_MAX = 600;
  let done = false, started = false;
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function showInfo() { cover.classList.add('info-in'); }
  function showTitle() { cover.classList.add('title-in'); }
  function finishNow() { // 재생 전/중 스크롤
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    cover.classList.add('cover-instant', 'cover-open');
    requestAnimationFrame(() => requestAnimationFrame(() => cover.classList.remove('cover-instant')));
    window.removeEventListener('scroll', onScroll);
    showInfo();
    showTitle();
  }
  function onScroll() { if (window.scrollY > 2) finishNow(); }

  if (reduced || window.scrollY > 2) { finishNow(); return; }
  window.addEventListener('scroll', onScroll, { passive: true });

  function start() {
    if (started || done) return;
    started = true;
    later(() => {
      cover.classList.add('cover-open');
      later(showInfo, PLAY * INFO_AT);
      later(showTitle, PLAY * INFO_AT + TITLE_AFTER_INFO);
      later(() => { done = true; window.removeEventListener('scroll', onScroll); }, PLAY + 100);
    }, PAUSE);
  }
  const first = cover.querySelector('.cover-env-photo img') || cover.querySelector('.cover-envelope img');
  if (first && first.decode) first.decode().then(start, start); else start();
  setTimeout(start, DECODE_MAX); // decode 가 오래 걸리면 기다리지 않고 시작
}

// ===========================
// 표지 후반 → 청첩장 문구: letter card grows to full screen (scroll-scrubbed)
// ===========================
function initLetterGrow() {
  const wrap = document.getElementById('intro-wrap');
  const stage = document.getElementById('intro');
  if (!wrap || !stage) return;
  const paper = stage.querySelector('.letter-paper');
  const shadow = stage.querySelector('.letter-shadow');
  const letterText = stage.querySelector('.letter-text');
  const card = stage.querySelector('.letter-card');   // 카드 문구(또는 손글씨 이미지)
  const p1 = stage.querySelector('.letter-p1');
  const p2 = stage.querySelector('.letter-p2');
  const photo1 = stage.querySelector('.intro-photo-1');
  const photo2 = stage.querySelector('.intro-photo-2');
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CARD_W = 296, CARD_H = 242, CARD_ROT = -12.18;
  const CARD_CX = 195.2, CARD_CY = 722.5, FRAME_W = 390, FRAME_H = 910; // Figma 1449:18
  const CARD_HALF_BOX = (CARD_W * Math.sin(Math.abs(CARD_ROT) * Math.PI / 180) + CARD_H * Math.cos(CARD_ROT * Math.PI / 180)) / 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const smooth = (t) => t * t * (3 - 2 * t);
  const range01 = (p, a, b) => clamp01((p - a) / (b - a));

  let ticking = false;
  function update() {
    ticking = false;
    const { W, H, dist, top } = geo; // 레이아웃 값은 resize 때만 읽음 (스크롤 프레임마다 강제 레이아웃 방지)
    let p = dist > 0 ? clamp01((window.scrollY - top) / dist) : 0;
    if (reduced) p = p < 0.3 ? 0 : 1; // 줄임 모션: 카드 ↔ 완성 페이지(두 문단 모두)

    // 진행도(핀 1000px): 0–0.75 카드 확대(스크럽) → 첫 문단만 → p≥0.85 에서 둘째 문단 단계(시간 기반 0.6s)
    const g = smooth(range01(p, 0, 0.75));        // card geometry
    const inv = 1 - g;
    const dx = (CARD_CX - FRAME_W / 2) * inv;     // card center relative to stage center
    // 카드 중심(피그마 910 프레임 기준). 짧은 화면에서는 카드 아래가 잘리지 않게 하단 12px 여백으로 제한
    const dy = Math.min(CARD_CY - FRAME_H / 2, H / 2 - CARD_HALF_BOX - 12) * inv;
    const insetY = Math.max(0, (H - CARD_H) / 2) * inv;
    const insetX = Math.max(0, (W - CARD_W) / 2) * inv;
    const rot = CARD_ROT * inv;
    const tf = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) rotate(${rot.toFixed(3)}deg)`;
    paper.style.transform = tf;
    paper.style.clipPath = `inset(${insetY.toFixed(2)}px ${insetX.toFixed(2)}px)`;
    shadow.style.transform = tf;
    shadow.style.opacity = (1 - range01(p, 0, 0.12)).toFixed(3);

    // 카드 문구 → 첫 문단: 카드가 커지는 동안 카드 문구는 살짝 커지며 사라지고, 같은 문구의 페이지 첫 문단이 나타남 (스크럽)
    const cardOut = range01(g, 0.25, 0.65), p1In = range01(g, 0.45, 0.9);
    card.style.opacity = (1 - cardOut).toFixed(3);
    card.style.transform = `translate(-50%, -50%) scale(${(1 + 0.06 * cardOut).toFixed(4)})`;
    p1.style.opacity = p1In.toFixed(3);
    letterText.style.transform = `translate(-50%, -50%) scale(${(0.94 + 0.06 * p1In).toFixed(4)})`;
    // 둘째 문단 단계: 첫 문단이 피그마 위치로 올라가고 3줄이 함께 올라옴 (CSS transition, 위로 가면 역순)
    const stepOn = p >= 0.85;
    letterText.classList.toggle('step-on', stepOn);
    letterText.style.translate = stepOn ? '0 0' : `0 ${geo.shift.toFixed(1)}px`;

    const d = smooth(range01(p, 0, 0.6));
    const fade = (1 - range01(p, 0, 0.5)).toFixed(3);
    photo1.style.transform = `translateX(-50%) translate3d(${(-60 * d).toFixed(1)}px, ${(-90 * d).toFixed(1)}px, 0) rotate(${(-6 * d).toFixed(2)}deg)`;
    photo2.style.transform = `translateX(-50%) translate3d(${(70 * d).toFixed(1)}px, ${(-70 * d).toFixed(1)}px, 0) rotate(${(6 * d).toFixed(2)}deg)`;
    photo1.style.opacity = fade;
    photo2.style.opacity = fade;
  }
  const geo = { W: 0, H: 0, dist: 0, top: 0, shift: 0 };
  function measure() {
    geo.W = stage.clientWidth; geo.H = stage.clientHeight;
    geo.dist = wrap.offsetHeight - geo.H;
    geo.top = wrap.getBoundingClientRect().top + window.scrollY;
    geo.shift = (p2.offsetHeight + 32) / 2; // gap 32 (Figma 1449:24)
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', () => { measure(); req(); });
  window.addEventListener('load', () => { measure(); req(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); req(); });
  measure();
  update();
}

// ===========================
// Background Music
// ===========================
let musicPlaying = false;

function toggleMusic() {
  const audio = document.getElementById('bg-music');
  const btn = document.getElementById('music-btn');
  if (!audio) return;

  if (musicPlaying) {
    audio.pause();
    musicPlaying = false;
    btn.classList.remove('playing');
  } else {
    audio.play().catch(() => {});
    musicPlaying = true;
    btn.classList.add('playing');
  }
}

// ===========================
// D-DAY Counter
// ===========================
function initDDay() {
  const el = document.getElementById('dday-num');
  if (!el) return;
  const wedding = new Date('2027-04-11');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.ceil((wedding - today) / (1000 * 60 * 60 * 24));
  el.textContent = diff > 0 ? `D-${diff}` : diff === 0 ? 'D-Day' : `D+${Math.abs(diff)}`;
}

// ===========================
// Parents two-phase scroll
// ===========================
// 어린 시절 사진: 보류 중 (false = 숨김, 성인 사진 + 반지만 바로 표시).
// true로 바꾸면 원래의 2단계 스크롤(어린 시절 → 성인)로 돌아갑니다. 이미지 파일은 그대로 있습니다.
const SHOW_CHILDHOOD_PHOTOS = false;

function initParentsScroll() {
  const wrapper = document.getElementById('parents-wrapper');
  if (!wrapper) return;

  if (!SHOW_CHILDHOOD_PHOTOS) {
    initParentsSimple(wrapper);
    return;
  }

  const phase1 = wrapper.querySelector('.parents-phase-1');
  const phase2 = wrapper.querySelector('.parents-phase-2');
  const parentsTop = wrapper.querySelector('.parents-top');
  const groomCol = document.getElementById('groom-col');
  const brideCol = document.getElementById('bride-col');
  const ringWrap = document.getElementById('ring-wrap');

  let ringAnimated = false;

  function update() {
    const rect = wrapper.getBoundingClientRect();
    const wrapperHeight = wrapper.offsetHeight;
    const viewportHeight = window.innerHeight;
    const scrolled = -rect.top;
    const maxScroll = wrapperHeight - viewportHeight;
    const p = Math.max(0, Math.min(1, scrolled / maxScroll));

    if (p >= 0.05) parentsTop.classList.add('p-visible');
    if (p >= 0.20) groomCol.classList.add('p-visible');
    if (p >= 0.35) brideCol.classList.add('p-visible');

    if (p >= 0.60) {
      phase1.classList.add('p-out');
      phase2.classList.add('p-in');
    } else {
      phase1.classList.remove('p-out');
      phase2.classList.remove('p-in');
      ringAnimated = false;
      ringWrap.classList.remove('ring-animate');
    }

    if (p >= 0.75 && !ringAnimated) {
      ringAnimated = true;
      ringWrap.classList.add('ring-animate');
    }
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
}

// 혼주 섹션 단계 등장: ① 허재호 → (0.5s) ② 이다빈 → (pin 스크롤) ③ 반지 → ④ 혼주 줄
function initParentsSimple(wrapper) {
  wrapper.classList.add('no-childhood');
  const sec = document.getElementById('parents');
  const parentsTop = wrapper.querySelector('.parents-top');
  const ringWrap = document.getElementById('ring-wrap');
  const cols = wrapper.querySelector('.parents-adult-cols');
  const [groom, bride] = wrapper.querySelectorAll('.adult-col');
  const heart = wrapper.querySelector('.adult-heart');
  const linesWrap = wrapper.querySelector('.parents-lines');
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced || !('IntersectionObserver' in window)) {
    parentsTop.classList.add('p-visible');
    ringWrap.classList.add('ring-animate', 'ring-static');
    return;
  }

  wrapper.classList.add('pin-steps');
  const PIN = 320; // 고정 거리: 스크롤 한 단계 → 반지 (혼주 줄·사진은 진입 시 자동 순차)
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  let stickyTop = 0, wrapTop = 0, ticking = false, groomTimer = 0, brideTimer = 0;

  function layout() {
    const secH = sec.offsetHeight;
    stickyTop = Math.round((window.innerHeight - secH) / 2); // 내용이 화면 가운데 오도록
    sec.style.top = stickyTop + 'px';
    wrapper.style.height = (secH + PIN) + 'px';
    wrapTop = wrapper.getBoundingClientRect().top + window.scrollY;
  }

  function update() {
    ticking = false;
    const p = clamp01((window.scrollY - (wrapTop - stickyTop)) / PIN);
    // 단계 도달 시 클래스만 토글 → CSS 시간 기반 애니메이션으로 재생, 위로 가면 사라짐
    ringWrap.classList.toggle('step-on', p >= 0.25);
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };

  // 위→아래 순서(Figma 1449:27): ① 혼주 두 줄 함께(0.6s, 둘째 줄 0.12s) → 0.45s 뒤 ② 허재호 사진+이름 → 0.5s 뒤 이다빈(+하트)
  // ③ 반지는 핀 스크롤 한 단계. 위로 벗어나면 모두 숨김(다시 들어오면 재생)
  new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        linesWrap.classList.add('step-on');
        clearTimeout(groomTimer); clearTimeout(brideTimer);
        groomTimer = setTimeout(() => groom.classList.add('visible'), 450);
        brideTimer = setTimeout(() => { bride.classList.add('visible'); heart.classList.add('visible'); }, 950);
      } else if (e.boundingClientRect.top > 0) {
        clearTimeout(groomTimer); clearTimeout(brideTimer);
        linesWrap.classList.remove('step-on');
        [groom, bride, heart].forEach(el => el.classList.remove('visible'));
      }
    });
  }, { threshold: 0, rootMargin: '0px 0px -12% 0px' }).observe(linesWrap);

  new IntersectionObserver((es) => {
    es.forEach(e => { if (e.isIntersecting) parentsTop.classList.add('p-visible'); });
  }, { threshold: 0.4 }).observe(parentsTop);

  layout();
  update();
  window.addEventListener('load', () => { layout(); req(); });
  window.addEventListener('scroll', req, { passive: true });
  // 모바일 툴바가 접히고 펴질 때(높이만 조금 변함)는 다시 계산하지 않음 → 고정 중 섹션이 튀지 않게
  let lastW = window.innerWidth, lastH = window.innerHeight;
  window.addEventListener('resize', () => {
    const w = window.innerWidth, h = window.innerHeight;
    if (w === lastW && Math.abs(h - lastH) < 160) return;
    lastW = w; lastH = h;
    layout(); req();
  });
}

// ===========================
// Floating hearts
// ===========================
function spawnFloatHeart(x, y) {
  const svg = `<svg width="28" height="25" viewBox="0 0 30 27" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 27L12.825 25.0578C5.1 18.1864 0 13.6545 0 8.09264C0 3.56076 3.63 0 8.25 0C10.86 0 13.365 1.19183 15 3.0752C16.635 1.19183 19.14 0 21.75 0C26.37 0 30 3.56076 30 8.09264C30 13.6545 24.9 18.1864 17.175 25.0725L15 27Z" fill="#2A2420"/></path></svg>`;
  const el = document.createElement('div');
  el.className = 'float-heart';
  el.innerHTML = svg;
  const spread = (Math.random() - 0.5) * 60;
  el.style.left = (x + spread - 14) + 'px';
  el.style.top = (y - 14) + 'px';
  document.body.appendChild(el);
  el.addEventListener('animationend', () => el.remove());
}

// ===========================
// Scroll Reveal
// ===========================
// 일반 구간 reveal: 화면 아래 15% 전부터 시작, 이미 화면 안쪽까지 들어온 뒤 트리거되면(빠른 플링·처음부터 보임) 즉시 표시.
// 한 번 보이면 유지(다시 숨기지 않음).
const REVEAL_MARGIN = '0px 0px 5% 0px'; // 화면 하단 +5% 에서 시작
// 스크롤 속도(px/s) — 아주 빠르게 플링해 지나가는 중일 때만 페이드를 기다리지 않고 바로 보이게.
// 이벤트 간 순간값은 튀므로 ~120ms 기준으로 평활화하고, 스크롤이 멈추면 0으로. 보통 손가락 스크롤(~1–3k px/s)은 일반 리빌.
const FAST_FLING = 4000;
let scrollVel = 0;
(() => {
  let lastY = window.scrollY, lastT = performance.now(), idle = 0;
  window.addEventListener('scroll', () => {
    const t = performance.now(), y = window.scrollY;
    const dt = t - lastT;
    if (dt > 0) {
      const v = Math.abs(y - lastY) / dt * 1000;
      const k = Math.min(1, dt / 120);
      scrollVel = dt > 200 ? v : scrollVel + (v - scrollVel) * k;
    }
    lastY = y; lastT = t;
    clearTimeout(idle);
    idle = setTimeout(() => { scrollVel = 0; }, 150);
    // 페이드 도중에 아주 빠르게 넘기기 시작하면 진행 중인 페이드를 바로 끝냄
    if (scrollVel > FAST_FLING && revealing.size) {
      revealing.forEach(el => { if (el.getAnimations) el.getAnimations().forEach(a => a.finish()); });
      revealing.clear();
    }
  }, { passive: true });
})();
const revealing = new Set();
function trackReveal(el) {
  revealing.add(el);
  setTimeout(() => revealing.delete(el), 900);
}
// 즉시 표시: 감지됐을 때 이미 화면 위쪽 절반 이상 들어와 있음(건너뛴 요소) 또는 아주 빠른 플링 중
const revealFast = (entry) =>
  entry.boundingClientRect.top < window.innerHeight * 0.5 || scrollVel > FAST_FLING;
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      if (!el.closest('#intro') && revealFast(e)) el.classList.add('reveal-now');
      el.classList.add('visible');
      if (!el.closest('#intro')) trackReveal(el);
      obs.unobserve(el);
    });
  }, { threshold: 0, rootMargin: REVEAL_MARGIN });
  els.forEach(el => obs.observe(el));
}

function initSeqReveal() {
  // data-reveal-with="<선택자>" 요소는 따로 관찰하지 않고 지정한 요소와 같은 순간·같은 지연으로 등장
  const followers = [...document.querySelectorAll('.reveal-seq[data-reveal-with]')];
  const els = [...document.querySelectorAll('.reveal-seq:not([data-reveal-with])')];
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    els.concat(followers).forEach(el => el.classList.add('visible'));
    return;
  }
  const withLeader = (leader) => followers.filter(f => leader.matches(f.dataset.revealWith));
  const STEP = 0.12, MAX = Infinity; // 항목당 0.12s (269191d 이전 값)
  const obs = new IntersectionObserver((entries) => {
    let i = 0;
    entries.filter(e => e.isIntersecting)
      .sort((a, b) => els.indexOf(a.target) - els.indexOf(b.target))
      .forEach((e) => {
        const el = e.target;
        obs.unobserve(el);
        const now = revealFast(e);
        const delay = now ? 0 : Math.min(i++ * STEP, MAX);
        [el, ...withLeader(el)].forEach(t => {
          if (now) t.classList.add('reveal-now');
          t.style.setProperty('--reveal-delay', delay + 's');
          t.classList.add('visible');
          trackReveal(t);
          // 등장 후 지연값 제거 (하트 클릭 등 이후 transition 에 영향 없게)
          setTimeout(() => { t.style.removeProperty('--reveal-delay'); t.classList.remove('reveal-now'); }, 650 + delay * 1000);
        });
      });
  }, { threshold: 0, rootMargin: REVEAL_MARGIN });
  els.forEach(el => obs.observe(el));
}

// ===========================
// 내 캘린더에 추가 (.ics) — iOS Safari: 캘린더 추가 화면 / Android: 삼성·구글 캘린더로 열기
// 카카오톡 인앱은 외부 브라우저로, 그 밖의 인앱은 안내만
// ===========================
function initCalendarButton() {
  const btn = document.getElementById('cal-add-btn');
  if (!btn) return;
  const ua = navigator.userAgent || '';
  const isKakao = /KAKAOTALK/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isOtherInApp = /Instagram|FBAN|FBAV|FB_IAB|Line\/|NAVER\(inapp|DaumApps|everytimeApp|Whale\/.*inapp/i.test(ua);
  const icsUrl = () => new URL(btn.getAttribute('href'), location.href).href;

  function toast(msg, ms) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
      t.classList.remove('show');
      t.textContent = '링크가 복사되었습니다 ✓';
    }, ms);
  }
  const androidHint = () => toast('다운로드한 파일을 눌러 캘린더에 추가해 주세요', 3200);

  // 카톡에서 넘어온 경우(?addcal=1): 바로 일정 추가 화면을 띄우고, 막히면 버튼을 강조
  const params = new URLSearchParams(location.search);
  if (params.get('addcal') === '1' && !isKakao) {
    params.delete('addcal');
    const q = params.toString();
    history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash);
    // 다른 섹션들의 높이 계산(pin 등)이 끝난 다음 버튼을 화면 가운데로
    const focusBtn = () => btn.scrollIntoView({ block: 'center' });
    requestAnimationFrame(() => requestAnimationFrame(focusBtn));
    window.addEventListener('load', focusBtn, { once: true });
    btn.classList.add('cal-pulse');
    setTimeout(() => btn.classList.remove('cal-pulse'), 6000);
    btn.dataset.action = 'auto-ics';
    setTimeout(() => {
      location.href = icsUrl(); // iOS Safari: 일정 1건 추가 시트 / Android: 파일 열기·다운로드
      if (isAndroid) androidHint();
    }, 400);
  }

  btn.addEventListener('click', (e) => {
    if (isKakao) {
      // .ics 주소를 바로 넘기면 iOS 가 '캘린더 구독' 으로 처리함 → 페이지를 외부 브라우저로 열고
      // 그쪽에서 ?addcal=1 을 보고 .ics 를 자동으로 열어 한 번 탭으로 끝나게 함
      e.preventDefault();
      btn.dataset.action = 'kakao-external';
      toast(isAndroid ? '크롬에서 캘린더를 열게요' : '사파리에서 캘린더를 열게요', 1500);
      const pageUrl = location.origin + location.pathname + '?addcal=1#calendar-sec';
      setTimeout(() => {
        location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(pageUrl);
      }, 900);
      return;
    }
    if (isOtherInApp) {
      e.preventDefault();
      btn.dataset.action = 'inapp-notice';
      toast('Safari·Chrome 등 다른 브라우저로 열어 주세요', 2800);
      return;
    }
    if (isAndroid) {
      btn.dataset.action = 'android-download';
      androidHint();
    }
  });
}

// ===========================
// Init
// ===========================
document.addEventListener('DOMContentLoaded', () => {
  initHeart();
  initCoverOpen();
  initLetterGrow();
  initKakaoMap();
  initGallery();
  initCalendarButton();
  // initLetterRise(); // 새 표지(Figma)는 전체 화면으로 보여야 하므로 비활성화
  initParentsScroll();
  initDDay();
  initScrollReveal();
  initSeqReveal();
});
