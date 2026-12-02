// JJ 사전 상담 흐름 (프론트엔드 시나리오 버전, 다국어)
// - 질문·화면 문구: 각 start/*.html 안의 #flow-data JSON (flow, ui, codes)
// - 응답 상태코드(jjdoctor.kr 기준 일부): A 응답 · N 부인(없음) · U 모름 · D 보류
// - AI 대화로 바꿀 때는 nextQuestion()/answer()를, 병원 전달은 send()를 서버 API로 교체하세요.
(function () {
  var data = JSON.parse(document.getElementById('flow-data').textContent);
  var flow = data.flow, ui = data.ui, LABEL = data.codes;
  var CLS = { A: '', N: '', U: ' u', D: ' d' };
  var $ = function (id) { return document.getElementById(id); };
  var log = $('log'), opts = $('opts'), form = $('form'), msg = $('msg');
  var step = 0, answers = [];
  var fmt = function (s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k] != null ? o[k] : ''; }); };
  var isNone = function (v) { return v === ui.none || v === LABEL.N; };

  function checkAgree() { $('startBtn').disabled = !($('agree1').checked && $('agree2').checked); }
  $('agree1').addEventListener('change', checkAgree);
  $('agree2').addEventListener('change', checkAgree);
  $('startBtn').addEventListener('click', start);
  $('restartBtn').addEventListener('click', function () { $('result').classList.remove('show'); $('sent').classList.remove('show'); start(); });
  $('printBtn').addEventListener('click', function () { window.print(); });
  $('sendBtn').addEventListener('click', send);
  $('copyBtn').addEventListener('click', function () {
    var text = fmt(ui.copy_head, { dept: data.dept }) + ' ' + $('date').textContent + '\n' +
      answers.map(function (a) { return '- ' + a.key + ' (' + LABEL[a.code] + '): ' + a.value; }).join('\n') +
      '\n' + ui.copy_foot;
    var done = function () { $('copyBtn').textContent = ui.copied; setTimeout(function () { $('copyBtn').textContent = ui.copy; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    function fallback() { var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) {} t.remove(); }
  });

  function start() {
    step = 0; answers = []; log.innerHTML = '';
    $('consent').classList.add('hidden');
    $('chat').classList.remove('hidden');
    form.classList.remove('hidden');
    say('bot', fmt(ui.greet, { dept: data.dept }));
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
    $('stepLabel').textContent = step < flow.length ? fmt(ui.q_of, { i: step + 1, n: flow.length }) : ui.confirm;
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
        if (o.indexOf(ui.direct) !== -1) { msg.placeholder = ui.ph_direct; msg.focus(); return; }
        answer(o, isNone(o) ? 'N' : 'A');
      });
    });
    addOpt(ui.unknown, ' sub', function () { answer(ui.unknown, 'U'); });
    addOpt(ui.later, ' sub', function () { answer(ui.later, 'D'); });
    msg.value = ''; msg.placeholder = ui.ph_default;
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
      var edit = document.createElement('button'); edit.type = 'button'; edit.className = 'edit'; edit.textContent = ui.edit;
      edit.setAttribute('aria-label', a.key + ' ' + ui.edit);
      edit.addEventListener('click', function () {
        var input = document.createElement('input'); input.value = a.code === 'A' || a.code === 'N' ? a.value : '';
        input.setAttribute('aria-label', a.key);
        val.replaceWith(input); edit.textContent = ui.save; input.focus();
        edit.onclick = function () {
          var v = input.value.trim();
          if (v) { answers[i] = { key: a.key, value: v, code: isNone(v) ? 'N' : 'A' }; }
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
    say('bot', ui.done);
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
    el.textContent = params.get('t') ? ui.sent_token : ui.sent_demo;
    el.classList.add('show');
  }
})();
