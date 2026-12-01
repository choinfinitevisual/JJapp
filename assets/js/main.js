(function () {
  // 헤더 그림자
  var header = document.querySelector('.site-header');
  var onScroll = function () { header && header.classList.toggle('scrolled', window.scrollY > 4); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 모바일 메뉴
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('mnav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); });
    });
  }

  // 상세 페이지 미리보기 선택지
  document.querySelectorAll('.chat-card .options .opt').forEach(function (o) {
    o.addEventListener('click', function () {
      o.parentNode.querySelectorAll('.opt').forEach(function (x) { x.classList.remove('on'); });
      o.classList.add('on');
    });
  });

  // 오픈 알림 폼 (서버 연동 전)
  document.querySelectorAll('.notify-form').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      // TODO: 알림 신청 API 연동 후 아래 문구 교체
      var ok = f.parentNode.querySelector('.ok');
      ok.textContent = '알림 신청 기능은 준비 중이에요. 오픈 소식은 jjdoctor.kr에서 먼저 확인해 주세요.';
      ok.style.display = 'block';
    });
  });
})();
