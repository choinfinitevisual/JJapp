(function () {
  // 헤더 그림자
  var header = document.querySelector('.site-header');
  var onScroll = function () { header && header.classList.toggle('scrolled', window.scrollY > 4); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 모바일 메뉴 (문구는 버튼의 data-open / data-close 에서 읽음)
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('mnav');
  if (btn && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? btn.dataset.close : btn.dataset.open);
    };
    btn.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
  }

  // 상세 페이지 미리보기 선택지
  document.querySelectorAll('.chat-card .options .opt').forEach(function (o) {
    o.addEventListener('click', function () {
      o.parentNode.querySelectorAll('.opt').forEach(function (x) { x.classList.remove('on'); });
      o.classList.add('on');
    });
  });

  // 오픈 알림 폼 (서버 연동 전) — 안내 문구는 form 의 data-ok 에서 읽음
  document.querySelectorAll('.notify-form').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      // TODO: 알림 신청 API 연동 후 교체
      var ok = f.parentNode.querySelector('.ok');
      ok.textContent = f.dataset.ok;
      ok.style.display = 'block';
    });
  });
})();
