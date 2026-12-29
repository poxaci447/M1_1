# 김휘성 포트폴리오 웹사이트 (M1_1)

외부 프레임워크나 라이브러리 없이 순수 HTML, CSS, JavaScript만으로 제작한 반응형 개인 포트폴리오 웹사이트입니다. 시맨틱 마크업, 모바일 퍼스트 반응형 레이아웃, **이벤트 → 상태 변경 → DOM 업데이트** 흐름, 그리고 GitHub API 비동기 연동을 직접 구현했습니다.

- **배포 URL (GitHub Pages)**: https://poxaci447.github.io/M1_1/
- **GitHub 저장소**: https://github.com/poxaci447/M1_1

---

## 사용 기술

- **Markup**: HTML5 (시맨틱 태그: `header`, `nav`, `main`, `section`, `article`, `footer`)
- **Styling**: CSS3 (`:root` / `[data-theme="dark"]` CSS 변수, Flexbox, Grid `auto-fit`/`minmax`, 모바일 퍼스트 미디어 쿼리)
- **Script**: Vanilla JavaScript ES6+ (`const`/`let`, 화살표 함수, 구조분해 할당, 템플릿 리터럴, `map`/`forEach`, `fetch` + `async/await`, `IntersectionObserver`, `localStorage`)
- **API & Deploy**: GitHub REST API, GitHub Pages

---

## 프로젝트 구조

```text
M1_1/
├── index.html          # 메인 페이지 (Hero, About, Skills, Projects, Contact, Footer)
├── css/
│   └── style.css       # 라이트/다크 테마 변수 및 모바일 퍼스트 반응형 스타일
├── js/
│   └── main.js         # 상태 관리, UI 인터랙션, GitHub API 연동, 폼 검증
├── images/
│   ├── profile.svg     # 기본 프로필 아바타 이미지
│   ├── desktop.png     # 데스크톱 화면 스크린샷
│   ├── mobile.png      # 모바일 화면 스크린샷
│   └── darkmode.png    # 다크 모드 화면 스크린샷
├── .gitignore
└── README.md
```

---

## 주요 구현 기능 및 기준값

### 1. 반응형 레이아웃 (모바일 퍼스트)
- **브레이크포인트**: 태블릿 `768px`, 데스크톱 `1024px`
- **네비게이션**: Flexbox 기반 구성, 모바일 환경에서 햄버거 버튼 토글(`classList.toggle('active')`)
- **프로젝트 카드**: CSS Grid(`repeat(auto-fit, minmax(260px, 1fr))`)로 화면 폭에 맞춰 자동 배치

### 2. 인터랙션 기준값
- **네비게이션 스타일 변경**: 스크롤 **`60px`** 이상일 때 헤더 배경 및 그림자 적용 (`SCROLL_HEADER_THRESHOLD = 60`)
- **스크롤 탑 버튼**: 스크롤 **`300px`** 이상일 때 우측 하단 버튼 표시, 클릭 시 최상단 부드러운 이동 (`SCROLL_TOP_THRESHOLD = 300`)
- **스크롤 애니메이션**: `IntersectionObserver` 임계값 **`0.2`** 적용 (`OBSERVER_THRESHOLD = 0.2`)

### 3. 상태 관리 흐름 (이벤트 → 상태 변경 → DOM 업데이트)
1. **다크 모드**: 토글 버튼 클릭 → `state.theme` 변경 및 `localStorage` 저장 → `[data-theme="dark"]` 속성 및 버튼 텍스트 갱신
2. **GitHub API 연동**: `https://api.github.com/users/poxaci447/repos` 호출 → `state.projects.status`(`loading` / `success` / `error` / `empty`) 변경 → 스피너·카드 목록·에러(403 레이트 리밋 안내 및 재시도 버튼)·빈 상태 UI 렌더링
3. **Contact 폼 검증**: `input` / `submit` 이벤트 발생 → `state.form.errors` 및 `statusMessage` 갱신 → 인접 에러 메시지 표시 및 `event.preventDefault()` 기반 접수 안내 출력
4. **모바일 메뉴**: 햄버거 버튼 클릭 → `state.isMenuOpen` 변경 → 메뉴 표시 및 접근성 속성(`aria-expanded`) 갱신

---

## 실행 화면 스크린샷

### 데스크톱 화면
![데스크톱 화면](images/desktop.png)

### 모바일 화면
![모바일 화면](images/mobile.png)

### 다크 모드 화면
![다크 모드 화면](images/darkmode.png)
