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
index.html      홈: 왼쪽 정렬 표지(이름 중앙, 아래로 키워드·버튼, 스크롤로 키워드 전환) + 그 아래 갤러리 섹션
about.html      소개: 분야별 카드 (문구는 전부 i18n.js 사전에 있음)
gallery.html    갤러리 단독 페이지 (헤더 + 공유 갤러리)
contact.html    문의: 폼(Web3Forms 전송) + 이메일 링크
content.json    작품 목록과 연락처 데이터 (사이트의 유일한 데이터 소스)
css/header.css  공통 헤더(내비·언어 전환), 4개 페이지 모두 로드
css/style.css   헤더를 제외한 공통 스타일(index/about/contact)
css/gallery.css 갤러리 스타일 (index·gallery 공유, 모두 .works 아래로 한정)
js/i18n.js      다국어(ko/en/zh/ja) 사전과 적용 로직. <head>에서 동기 로드
js/main.js      공통: 모바일 메뉴, 스포트라이트/리플 효과, 이메일 주입, 문의 폼
js/cover.js     홈 표지 캔버스 애니메이션
js/home.js      홈: 스크롤 진행도로 키워드 전환, '작품 보기' 부드러운 스크롤
js/gallery.js   갤러리 마크업·렌더링·상세 뷰어 (index·gallery 공유)
works/          실제 작품 이미지 (content.json이 참조)
images/         work1~9.png: 프로토타입 전용 샘플 (아래 참고)
prototype/      gallery.html: 갤러리 원본 실험 파일 (사이트에서 링크 안 됨)
```

## 갤러리 (index.html · gallery.html 공유)

- `[data-works]` 요소에 `js/gallery.js`가 마크업을 넣고 `content.json`으로 채웁니다. 스타일은 `css/gallery.css`입니다. 갤러리를 고칠 때는 이 두 파일만 고치면 두 페이지에 반영됩니다.
- `style.css`와 같이 쓰므로 선택자는 `.works` 아래로 한정하고, 그리드 카드 클래스는 `.tile`입니다(`.card`는 소개 페이지가 씀).
- `js/i18n.js` 다음에 `defer`로 로드해야 삽입한 `data-i18n` 요소가 번역됩니다.
- content.json의 `works[].video` 필드(대표 영상)는 지원하지 않습니다. 상세 화면의 `details` 영상은 지원합니다.
- `prototype/gallery.html`은 샘플 데이터를 쓰는 원본 실험 파일로 남아 있습니다.

## 홈 (index.html)

- 표지는 고정(sticky)하지 않습니다. `js/home.js`는 기본 스크롤 위치만 읽어, 표지 높이의 45%를 내리는 동안 `.keywords li`의 `--lit`(0~1)을 연속으로 바꿉니다. 휠·터치 이벤트를 가로채거나 고정 구간을 다시 넣지 마세요(뻑뻑하다는 피드백). 배경 점 캔버스는 화면 밖에서 그리기를 멈춥니다.

## 상세 화면 (프로젝트 뷰어)

- `js/gallery.js`가 만드는 전체 화면 `<dialog class="viewer">`입니다. 제목 → `details` 컷(세로 나열, 번호 캡션) → 툴·작업 노트 순서입니다.
- 대표 컷(`image`)은 상세 화면에 다시 넣지 않습니다. `details`에는 다른 컷만 넣으세요.
- 닫기: ✕ 버튼, 바깥 어두운 영역 클릭, ESC. 뒤 화면의 필터·보기·슬라이드 상태는 유지됩니다.
- 추가 컷 이미지는 `works/<작품>/`에 JPG로 둡니다(`works/space-crate/`는 `images/` PNG를 변환한 것).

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
      "title": { "ko": "", "en": "", "zh": "", "ja": "" },
      "desc":  { "ko": "", "en": "", "zh": "", "ja": "" },
      "subtitle":    { "ko": "", "en": "", "zh": "", "ja": "" },  // 상세 화면 한 줄 소개 (비면 desc)
      "tools":       ["Blender"],
      "description": { "ko": "", "en": "", "zh": "", "ja": "" },  // 상세 작업 노트 (비면 desc)
      "details": [                                    // 대표 컷과 다른 추가 컷·제작 과정
        { "type": "image | video", "src": "works/...", "poster": "(video 선택)", "caption": { "ko": "", "en": "", "zh": "", "ja": "" } }
      ]
    }
  ]
}
```

- 작품 순서 = 배열 순서.
- 텍스트는 현재 언어 값을 쓰고, 없으면 `ko`로 대체합니다.
- 카테고리 표시 이름은 content.json에 없습니다. i18n.js의 `filter_<cat>` 키에서 가져옵니다.

### 읽는 쪽

- `js/gallery.js`가 `content.json`을 가져와(`cache: "no-store"`) 필터, 그리드, 시네마틱 보기, 상세 다이얼로그를 만듭니다.
- `main.js`는 `[data-email]` 요소에 `contact.email`을 넣습니다. HTML에는 같은 주소가 fallback으로 하드코딩되어 있습니다.

### 쓰는 쪽

- 웹 편집기(edit.html)는 삭제했습니다. 작품 추가·수정은 content.json과 `works/` 이미지를 직접 고쳐서 커밋합니다.
- 카테고리를 추가하려면 `js/gallery.js`의 `CATS` 배열과 i18n.js의 `filter_*` 키를 함께 고쳐야 합니다.

## 다국어 (i18n.js)

- 지원 언어는 `ko`(기본), `en`, `zh`, `ja`입니다. 선택한 언어는 `localStorage["lang"]`에 저장됩니다.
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

- HTML에 적힌 한국어 제목은 JS 실행 전과 JS가 꺼진 환경에서 보이는 fallback입니다. 사전의 `ko` 값과 같게 유지하세요.
- 새 페이지를 추가할 때는 `title_<page>` 키를 사전에 넣고, `<title data-i18n="title_<page>">`로 적어야 합니다.

### 사전에 남은 미사용 키

`work_desert_*`, `work_space_*`, `work_3_*` ~ `work_6_*`는 현재 어디에서도 참조하지 않습니다. 작품 텍스트를 content.json으로 옮기기 전에 쓰던 흔적입니다. 작품 텍스트를 바꿀 때는 이 키가 아니라 content.json을 고치세요.

## images/work1~9.png 사용처

`prototype/gallery.html`의 샘플 데이터만 참조합니다(`work1~12.png`, 이 중 `work10~12.png`는 없음). 실제 사이트는 쓰지 않습니다.
프로토타입을 지우기로 하면 함께 정리할 수 있습니다.

## 작업 시 주의

- **캐시 버스팅:** HTML에서 CSS/JS를 `?v=N`으로 불러옵니다(예: `style.css?v=15`, `i18n.js?v=6`). 파일을 고치면 그 파일을 참조하는 모든 HTML의 `v`를 올리세요.
- 공통 헤더/내비/언어 전환 마크업은 각 HTML에 복사되어 있습니다. 마크업을 바꿀 때는 4개 페이지를 모두 고치고, 스타일은 `css/header.css`에서 고치세요.
- `prefers-reduced-motion`을 존중합니다(cover, 홈 스크롤, 스포트라이트/리플). 새 애니메이션에도 같은 처리를 넣으세요.
- `localStorage` 접근은 try/catch로 감쌉니다. 기존 패턴을 따르세요.
- 문의 폼은 Web3Forms(`https://api.web3forms.com/submit`)로 전송합니다. 키는 `contact.html`의 `access_key` 숨김 필드에 넣으며, 비어 있으면 실패 안내(`form_error`)만 표시합니다. 전송 로직은 `js/main.js`에 있습니다.
- about 페이지 문구 일부와 작품 3~6은 아직 임시(placeholder) 내용입니다.
