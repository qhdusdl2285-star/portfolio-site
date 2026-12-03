# CLAUDE.md

이 저장소는 개인 포트폴리오 정적 사이트입니다(UI/UX · 게임 엔진 · 레벨 디자인 · 3D 라이팅).
빌드 도구, 패키지 매니저, 프레임워크 없이 HTML + CSS + 바닐라 JS(ES5 스타일 IIFE)만 씁니다.
GitHub Pages로 배포합니다(`.nojekyll`, 원격: `qhdusdl2285-star/portfolio-site`, 브랜치 `main`).

## 로컬 실행

`content.json`을 `fetch`로 읽기 때문에 `file://`로 열면 갤러리가 비어 보입니다. 로컬 서버로 여세요.

```powershell
python -m http.server 8000
```

## 파일 구조

```
index.html      홈(표지): 점 격자 캔버스(cover.js) + 분야 롤러(roller.js)
about.html      소개: 분야별 카드 (문구는 전부 i18n.js 사전에 있음)
gallery.html    작품 갤러리: 그리드/시네마 보기, 카테고리 필터, 상세 다이얼로그
contact.html    문의: 폼(백엔드 없음) + 이메일 링크
edit.html       작품 편집기(noindex, 내비에 링크 없음, 한국어 전용)
content.json    작품 목록과 연락처 데이터 (사이트의 유일한 데이터 소스)
css/style.css   공통 스타일(모든 페이지)
css/gallery.css 갤러리·편집기 전용
js/i18n.js      다국어(ko/en/zh) 사전과 적용 로직. <head>에서 동기 로드
js/main.js      공통: 모바일 메뉴, 스포트라이트/리플 효과, 이메일 주입, 문의 폼
js/cover.js     홈 표지 캔버스 애니메이션
js/roller.js    홈 분야 롤러 (마지막 li는 첫 항목 복제본: 이음새 없는 루프용)
js/gallery.js   content.json → 갤러리 렌더링
js/edit.js      content.json 편집 + GitHub API로 커밋
works/          실제 작품 이미지 (content.json이 참조)
images/         work1~9.png: 프로토타입 전용 샘플 (아래 참고)
prototype/      gallery.html: 초기 갤러리 프로토타입 (사이트에서 링크 안 됨)
```

## 데이터 흐름

### content.json 형식

```json
{
  "contact": { "email": "..." },
  "works": [
    {
      "cat": "3d | ui | engine | level",
      "image": "works/파일.jpg",          // 있으면 이미지
      "gradient": "linear-gradient(...)", // image가 없을 때 대신 칠할 배경
      "video": "경로.mp4",                // 선택: 그리드 hover 재생, 시네마 자동 재생
      "title": { "ko": "", "en": "", "zh": "" },
      "desc":  { "ko": "", "en": "", "zh": "" }
    }
  ]
}
```

- 작품 순서 = 배열 순서.
- 텍스트는 현재 언어 값을 쓰고, 없으면 `ko`로 대체합니다.
- 카테고리 표시 이름은 content.json에 없습니다. i18n.js의 `cat_<cat>` 키에서 가져옵니다.

### 읽는 쪽

- `gallery.js`가 `content.json`을 가져와(`cache: "no-store"`) `#bento` 안에 `.work` 버튼을 만들고, 필터 개수, 시네마 보기, 상세 다이얼로그를 처리합니다. `langchange` 이벤트가 오면 텍스트를 다시 그립니다.
- `main.js`는 `[data-email]` 요소에 `contact.email`을 넣습니다. HTML에는 같은 주소가 fallback으로 하드코딩되어 있습니다.
- `gallery.html` 필터 버튼의 `<sup class="filter-count">` 숫자는 하드코딩된 초기값입니다. 로드 후 JS가 덮어씁니다.

### 쓰는 쪽 (edit.html / edit.js)

- 브라우저에서 content.json을 불러와 카드 단위로 편집합니다. 제목·설명은 contentEditable이고, 편집 언어는 ko/en/zh 중 선택합니다. 카테고리, 이미지 경로, 순서, 추가·삭제도 할 수 있습니다.
- 저장하면 GitHub Contents API(`PUT /repos/qhdusdl2285-star/portfolio-site/contents/content.json`)로 직접 커밋합니다. 사진 업로드는 `works/<timestamp>-<파일명>`으로 커밋합니다.
- GitHub 토큰은 해당 브라우저의 `localStorage["gh_token"]`에만 저장됩니다.
- **결과적으로 원격 `main`에 사이트 편집 커밋이 생깁니다** ("Edit works (via /edit)", "Upload works/..."). 로컬 작업 전에 `git pull`로 맞추세요. content.json을 손으로 고칠 때도 원격 변경과 충돌하지 않게 주의하세요.
- `edit.js`의 `CATS` 목록과 `gallery.html`의 필터 버튼, i18n.js의 `cat_*`/`filter_*` 키는 따로 관리됩니다. 카테고리를 추가하려면 세 곳을 모두 고쳐야 합니다.

## 다국어 (i18n.js)

- 지원 언어는 `ko`(기본), `en`, `zh`입니다. 선택한 언어는 `localStorage["lang"]`에 저장됩니다.
- `<head>`에서 `defer` 없이 로드하고, DOM이 준비되면 `apply()`를 실행합니다.
- `apply()`는 `[data-i18n]`이 붙은 모든 요소의 `textContent`를 사전 값으로 바꾸고, `<html lang>`(zh는 `zh-CN`)과 언어 토글 라벨을 갱신한 뒤 `langchange` 이벤트를 보냅니다.
- 다른 스크립트는 `window.BB_I18N.t(key)`, `.set(lang)`, `.lang`을 씁니다. 사전에 없는 키를 넣으면 키 문자열이 그대로 출력됩니다.

### `<title>` 처리

별도 코드는 없습니다. `<title>` 태그에도 `data-i18n`을 붙여서 일반 요소와 같은 방식으로 `textContent`를 바꿉니다.

| 페이지 | `<title>` | 키 |
|---|---|---|
| index.html | `<title data-i18n="title_home">포트폴리오 - 홈</title>` | `title_home` |
| about.html | `data-i18n="title_about"` | `title_about` |
| gallery.html | `data-i18n="title_gallery"` | `title_gallery` |
| contact.html | `data-i18n="title_contact"` | `title_contact` |
| edit.html | `<title>작품 편집</title>` (i18n.js를 로드하지 않음) | 없음 |

- HTML에 적힌 한국어 제목은 JS 실행 전과 JS가 꺼진 환경에서 보이는 fallback입니다. 사전의 `ko` 값과 같게 유지하세요.
- 새 페이지를 추가할 때는 `title_<page>` 키를 사전에 넣고, `<title data-i18n="title_<page>">`로 적어야 합니다.

### 사전에 남은 미사용 키

`work_desert_*`, `work_space_*`, `work_3_*` ~ `work_6_*`는 현재 어디에서도 참조하지 않습니다. 작품 텍스트를 content.json으로 옮기기 전에 쓰던 흔적입니다. 작품 텍스트를 바꿀 때는 이 키가 아니라 content.json을 고치세요.

## images/work1~9.png 사용처

**실제 사이트(index/about/gallery/contact/edit, js, css, content.json)에서는 어디에서도 쓰이지 않습니다.**

유일한 참조는 `prototype/gallery.html`(361~375행)의 샘플 데이터입니다. 이 프로토타입은 `images/work1.png` ~ `work12.png`를 참조하는데, `work10~12.png`는 저장소에 없습니다. 주석에 따르면 이미지가 없으면 어두운 배경으로 보입니다. 실제 작품 이미지는 `works/`에 있고 content.json이 그쪽을 참조합니다.

images/를 정리할 때는 프로토타입을 계속 둘지 함께 정하세요.

## 작업 시 주의

- **캐시 버스팅:** HTML에서 CSS/JS를 `?v=N`으로 불러옵니다(예: `style.css?v=7`, `gallery.js?v=8`). 파일을 고치면 그 파일을 참조하는 모든 HTML의 `v`를 올리세요. `main.js`, `cover.js`, `roller.js`는 현재 버전 쿼리가 없습니다.
- 공통 헤더/내비/언어 전환 마크업은 각 HTML에 복사되어 있습니다. 바꿀 때는 4개 페이지를 모두 고치세요.
- `prefers-reduced-motion`을 존중합니다(cover, roller, 스포트라이트/리플). 새 애니메이션에도 같은 처리를 넣으세요.
- `localStorage` 접근은 try/catch로 감쌉니다. 기존 패턴을 따르세요.
- 문의 폼은 실제로 전송하지 않습니다(`form_sent` 메시지만 표시).
- about 페이지 문구 일부와 작품 3~6은 아직 임시(placeholder) 내용입니다.
