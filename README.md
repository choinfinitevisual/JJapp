# jjdoctor.app · JJDoctor Medical Consultant AI (초안 v0.4.2 · 4개 언어)

jjdoctor.kr의 "Medical Consultant AI" 버튼이 연결되는 환자용 사전 상담 사이트입니다. 디자인(떠 있는 흰색 헤더, 금색 코인 버튼, 민트 도트 배경, #236B45)과 문구 원칙은 jjdoctor.kr에 맞췄습니다. 서버 프로그램 없이 HTML/CSS/JS만으로 동작하므로, 이 폴더 안의 파일을 그대로 웹 호스팅의 루트(jjdoctor.app)에 올리면 됩니다.

## 언어

- 한국어: `/` (기존 주소 그대로)
- English: `/en/`
- 日本語: `/ja/`
- 简体中文: `/zh/`

상단 메뉴의 KR · EN · JP · CN 으로 같은 페이지의 다른 언어로 이동합니다. 모바일에서는 메뉴(≡) 안 맨 위에 있습니다. 번역 문구는 원어민·의료 법무 검토를 권장합니다.

## 폴더 구조

```
index.html            홈 (히어로 진료과 허브 · 진료과 카드 · 이용 방법 · jjdoctor.kr 배너)
dept/plastic.html     성형외과 상세 (우선 적용)
dept/derma.html       피부과 상세 (우선 적용)
dept/eye|dental|ortho|internal|ent.html   확장 예정 진료과 (오픈 알림)
start/plastic.html    성형외과 문진
start/derma.html      피부과 문진
terms.html            이용약관 (내용 입력 필요)
privacy.html          개인정보처리방침 (내용 입력 필요)
404.html              없는 주소로 들어왔을 때
assets/css/style.css  디자인 전체
assets/js/main.js     메뉴, 알림 폼 등 공통 동작
assets/js/start.js    문진 대화 흐름
assets/img/           캐릭터, 파비콘, 공유 이미지(og.png)
```

## 업로드 전에 바꿀 곳

- **로고 교체:** `assets/img/logo.png`, `assets/img/logo-white.png`는 임시 로고입니다. jjdoctor.kr의 `/images/logo.png`, `/images/logo-white.png`를 같은 이름으로 덮어쓰세요. (파비콘은 `assets/img/favicon.png`)

- `[사업자명]`, `[대표자]`, `[000-00-00000]`, `[주소]`, `[전화번호/이메일]` — 모든 페이지 푸터
- start/*.html의 `[개인정보 수집·이용 동의 문구]`
- terms.html, privacy.html 본문
- 호스팅에서 404 페이지를 `404.html`로 지정 (Netlify·Cloudflare Pages·GitHub Pages는 자동)

## jjdoctor.kr 연결

모든 jjdoctor.kr 링크는 새 탭으로 열리고, 어느 버튼에서 넘어왔는지 알 수 있게 UTM 값이 붙어 있습니다.
예: `https://jjdoctor.kr/?utm_source=jjdoctor_app&utm_medium=referral&utm_campaign=consultant&utm_content=header`
도입 문의 버튼은 `#contact`로 바로 이동합니다.

`utm_content` 값: header, header_contact, mobile_menu, mobile_contact, hero, dept_grid, banner, banner_contact, footer, mobile_bar, dept_[진료과], notify_[진료과], 404

## 아직 연결되지 않은 기능

- **사전 상담**은 정해진 질문 순서로 진행되는 버전입니다. 답변마다 상태(응답·없음·모름·보류)가 기록되고, 마지막에 직접 고칠 수 있습니다. 답변은 브라우저 안에서만 쓰이며 어디에도 전송되지 않습니다.
- **병원에 전달하기**는 데모 안내만 띄웁니다. 병원이 보낸 링크(예: `start/derma.html?t=토큰`)로 들어온 경우 서버로 보내도록 `assets/js/start.js`의 `send()`를 연결해야 합니다. AI 대화는 `nextQuestion()` / `answer()`를 교체하세요.
- **KR · EN · JP**는 표시만 되어 있고 영어·일본어 페이지는 아직 없습니다.
- **오픈 알림 받기** 폼은 아직 신청을 저장하지 않고 "준비 중" 안내만 띄웁니다 (`assets/js/main.js`의 TODO).
- 글꼴은 Pretendard(jsDelivr CDN)를 불러오고, 실패하면 기기 기본 한글 글꼴로 보입니다.
