// JJ 사전 상담 흐름 (프론트엔드 시나리오 버전)
// - 질문 목록: 각 start/*.html 안의 #flow-data JSON
// - 응답 상태코드(jjdoctor.kr 기준 일부): A 응답 · N 부인(없음) · U 모름 · D 보류
// - AI 대화로 바꿀 때는 nextQuestion()/answer()를, 병원 전달은 send()를 서버 API로 교체하세요.
(function () {
  var data = JSON.parse(document.getElementById('flow-data').textContent);
  var flow = data.flow;
  var $ = function (id) { return document.getElementById(id); };
  var log = $('log'), opts = $('opts'), form = $('form'), msg = $('msg');
  var step = 0, answers = [];
  var LABEL = { A: '응답', N: '없음', U: '모름', D: '보류' };
  var CLS = { A: '', N: '', U: ' u', D: ' d' };

  function checkAgree() { $('startBtn').disabled = !($('agree1').checked && $('agree2').checked); }
  $('agree1').addEventListener('change', checkAgree);
  $('agree2').addEventListener('change', checkAgree);
  $('startBtn').addEventListener('click', start);
  $('restartBtn').addEventListener('click', function () { $('result').classList.remove('show'); $('sent').classList.remove('show'); start(); });
  $('printBtn').addEventListener('click', function () { window.print(); });
  $('sendBtn').addEventListener('click', send);
  $('copyBtn').addEventListener('click', function () {
    var text = '[JJDoctor ' + data.dept + ' 사전 기록] ' + $('date').textContent + '\n' +
      answers.map(function (a) { return '- ' + a.key + ' (' + LABEL[a.code] + '): ' + a.value; }).join('\n') +
      '\n※ 환자 진술 기반 사전 기록이며 진단이 아닙니다.';
    var done = function () { $('copyBtn').textContent = '복사했어요'; setTimeout(function () { $('copyBtn').textContent = '기록 복사'; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    function fallback() { var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) {} t.remove(); }
  });

  function start() {
    step = 0; answers = []; log.innerHTML = '';
    $('consent').classList.add('hidden');
    $('chat').classList.remove('hidden');
    form.classList.remove('hidden');
    say('bot', '방문 전, 제가 먼저 여쭤볼게요! ' + data.dept + ' 진료에 필요한 내용을 한 번에 하나씩 여쭤볼게요.');
    setTimeout(nextQuestion, 500);
  }

  function say(who, text) {
    var b = document.createElement('div');
    b.className = 'bubble ' + who;
    b.textContent = text;
    log.appendChild(b);
    b.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function progress() {
    $('bar').style.width = Math.round(step / flow.length * 100) + '%';
    $('stepLabel').textContent = step < flow.length ? '질문 ' + (step + 1) + ' / ' + flow.length : '확인 단계';
  }

  function addOpt(text, cls, onClick) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'opt' + (cls || ''); b.textContent = text;
    b.addEventListener('click', onClick);
    opts.appendChild(b);
  }

  function nextQuestion() {
    progress();
    if (step >= flow.length) return finish();
    var q = flow[step];
    say('bot', q.q);
    opts.innerHTML = '';
    q.opts.forEach(function (o) {
      addOpt(o, '', function () {
        if (/직접 입력/.test(o)) { msg.placeholder = '여기에 적어 주세요'; msg.focus(); return; }
        answer(o, /^없어요$/.test(o) ? 'N' : 'A');
      });
    });
    addOpt('잘 모르겠어요', ' sub', function () { answer('잘 모르겠어요', 'U'); });
    addOpt('나중에 답할게요', ' sub', function () { answer('나중에 답할게요', 'D'); });
    msg.value = ''; msg.placeholder = '직접 입력하거나 위에서 골라 주세요';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = msg.value.trim();
    if (v && step < flow.length) answer(v, 'A');
  });

  function answer(v, code) {
    opts.innerHTML = '';
    say('me', v);
    answers.push({ key: flow[step].key, value: v, code: code });
    step++;
    setTimeout(nextQuestion, 450);
  }

  function renderSummary() {
    var sum = $('sum'); sum.innerHTML = '';
    answers.forEach(function (a, i) {
      var el = document.createElement('div'); el.className = 'sum-item';
      var b = document.createElement('b'); b.textContent = a.key;
      var c = document.createElement('span'); c.className = 'code' + CLS[a.code]; c.textContent = LABEL[a.code];
      b.appendChild(c); el.appendChild(b);
      var val = document.createElement('div'); val.textContent = a.value; el.appendChild(val);
      var edit = document.createElement('button'); edit.type = 'button'; edit.className = 'edit'; edit.textContent = '고치기';
      edit.setAttribute('aria-label', a.key + ' 고치기');
      edit.addEventListener('click', function () {
        var input = document.createElement('input'); input.value = a.code === 'A' || a.code === 'N' ? a.value : '';
        input.setAttribute('aria-label', a.key);
        val.replaceWith(input); edit.textContent = '저장'; input.focus();
        edit.onclick = function () {
          var v = input.value.trim();
          if (v) { answers[i] = { key: a.key, value: v, code: /^없(어요|음)$/.test(v) ? 'N' : 'A' }; }
          renderSummary();
        };
        input.addEventListener('keydown', function (e) { if (e.key === 'Enter') edit.onclick(); });
      }, { once: true });
      el.appendChild(edit);
      sum.appendChild(el);
    });
  }

  function finish() {
    form.classList.add('hidden');
    say('bot', '답변 고마워요! 정리한 내용을 읽어드릴게요. 틀린 곳이 있으면 직접 고쳐 주세요.');
    var d = new Date();
    $('date').textContent = d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate();
    renderSummary();
    $('result').classList.add('show');
    setTimeout(function () { $('result').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 300);
  }

  function send() {
    // TODO: 병원 링크(토큰)로 진입한 경우 서버 API로 전송. 지금은 데모 안내만 표시합니다.
    var params = new URLSearchParams(location.search);
    var el = $('sent');
    el.textContent = params.get('t')
      ? '전달 준비가 끝났어요. 병원 연동 후 의료진과 상담실장이 방문 전에 확인하게 돼요.'
      : '데모 버전이라 실제로 전송되지는 않아요. 병원에서 받은 링크로 들어오면 그 병원의 의료진과 상담실장에게 전달돼요. 지금은 ‘기록 복사’나 ‘저장·인쇄’로 보관해 두세요.';
    el.classList.add('show');
  }
})();
