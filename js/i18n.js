(function () {
  "use strict";

  // All visible copy in four languages. Korean is the original text.
  var DICT = {
    title_home: { en: "Portfolio - Home", ko: "포트폴리오 - 홈", zh: "作品集 - 首页", ja: "ポートフォリオ - ホーム" },
    title_about: { en: "Portfolio - About", ko: "포트폴리오 - 소개", zh: "作品集 - 关于", ja: "ポートフォリオ - プロフィール" },
    title_gallery: { en: "Portfolio - Gallery", ko: "포트폴리오 - 갤러리", zh: "作品集 - 画廊", ja: "ポートフォリオ - ギャラリー" },
    title_contact: { en: "Portfolio - Contact", ko: "포트폴리오 - 문의", zh: "作品集 - 联系", ja: "ポートフォリオ - お問い合わせ" },

    nav_menu: { en: "Menu", ko: "메뉴", zh: "菜单", ja: "メニュー" },
    nav_home: { en: "Home", ko: "홈", zh: "首页", ja: "ホーム" },
    nav_about: { en: "About", ko: "소개", zh: "关于", ja: "プロフィール" },
    nav_gallery: { en: "Gallery", ko: "갤러리", zh: "画廊", ja: "ギャラリー" },
    nav_contact: { en: "Contact", ko: "문의", zh: "联系", ja: "お問い合わせ" },

    roller_1: { en: "UI/UX", ko: "UI/UX", zh: "UI/UX", ja: "UI/UX" },
    roller_2: { en: "Game Engine", ko: "게임 엔진", zh: "游戏引擎", ja: "ゲームエンジン" },
    roller_3: { en: "Level Design", ko: "레벨 디자인", zh: "关卡设计", ja: "レベルデザイン" },
    home_cta: { en: "View Works", ko: "작품 보기", zh: "查看作品", ja: "作品を見る" },

    about_eyebrow: { en: "About", ko: "About", zh: "About", ja: "About" },
    about_title: { en: "Profile", ko: "소개", zh: "简介", ja: "プロフィール" },
    about_lead: {
      en: "I design screens people never get lost in, and spaces where players move on naturally. (placeholder)",
      ko: "사용자가 헤매지 않는 화면, 플레이어가 자연스럽게 나아가는 공간을 만드는 일을 합니다. (임시 문구)",
      zh: "我设计让用户不会迷失的界面，以及让玩家自然前行的空间。（临时文案）",
      ja: "ユーザーが迷わない画面と、プレイヤーが自然に先へ進める空間をつくっています。（仮テキスト）"
    },
    card_ui_h: { en: "UI/UX", ko: "UI/UX", zh: "UI/UX", ja: "UI/UX" },
    card_ui_p: {
      en: "I design information structure, screen flows and interactions. I value validating and improving through prototypes.",
      ko: "정보 구조, 화면 흐름, 인터랙션을 설계합니다. 프로토타입으로 검증하고 개선하는 과정을 중요하게 생각합니다.",
      zh: "我设计信息结构、界面流程和交互。重视通过原型验证并持续改进。",
      ja: "情報設計、画面遷移、インタラクションを設計します。プロトタイプで検証し、改善するプロセスを大切にしています。"
    },
    card_engine_h: { en: "Game Engine", ko: "Game Engine", zh: "Game Engine", ja: "Game Engine" },
    card_engine_1: { en: "Engines: Unity / Unreal (placeholder)", ko: "사용 엔진: Unity / Unreal (임시)", zh: "使用引擎：Unity / Unreal（临时）", ja: "使用エンジン：Unity / Unreal（仮）" },
    card_engine_2: { en: "Features: interaction, UI systems (placeholder)", ko: "기능 구현: 인터랙션, UI 시스템 (임시)", zh: "功能实现：交互、UI系统（临时）", ja: "実装：インタラクション、UIシステム（仮）" },
    card_engine_3: { en: "Prototyping and optimization (placeholder)", ko: "프로토타이핑 및 최적화 (임시)", zh: "原型制作与优化（临时）", ja: "プロトタイピングと最適化（仮）" },
    card_level_h: { en: "Level Design", ko: "Level Design", zh: "Level Design", ja: "Level Design" },
    card_level_p: {
      en: "I design player paths, the rhythm of tension and release, and reward placement. I work directly from blockout to final layout.",
      ko: "플레이 동선, 긴장과 이완의 리듬, 보상 배치를 설계합니다. 블록아웃부터 최종 배치까지 직접 만듭니다.",
      zh: "我设计玩家动线、张弛节奏与奖励布局，从白模到最终摆放全程亲自完成。",
      ja: "プレイヤーの動線、緊張と緩和のリズム、報酬の配置を設計します。ブロックアウトから最終配置まで自分で手がけます。"
    },

    contact_title: { en: "Contact", ko: "문의", zh: "联系", ja: "お問い合わせ" },
    contact_lead: {
      en: "For project inquiries, send a message using the form below or by email.",
      ko: "작업 의뢰나 문의는 아래 폼 또는 이메일로 보내 주세요.",
      zh: "项目合作或咨询请通过下方表单或邮件联系。",
      ja: "制作のご依頼やお問い合わせは、下のフォームまたはメールでお送りください。"
    },
    label_name: { en: "Name", ko: "이름", zh: "姓名", ja: "お名前" },
    label_email: { en: "Email", ko: "이메일", zh: "邮箱", ja: "メールアドレス" },
    label_message: { en: "Message", ko: "메시지", zh: "留言", ja: "メッセージ" },
    btn_send: { en: "Send", ko: "보내기", zh: "发送", ja: "送信" },
    contact_email: { en: "Email:", ko: "이메일:", zh: "邮箱：", ja: "メール：" },
    form_sending: { en: "Sending…", ko: "보내는 중…", zh: "发送中…", ja: "送信中…" },
    form_sent: { en: "Your message has been sent. Thank you!", ko: "문의가 전송되었습니다. 감사합니다!", zh: "留言已发送，谢谢！", ja: "お問い合わせを送信しました。ありがとうございます！" },
    form_error: {
      en: "Could not send. Please use the email address below.",
      ko: "전송하지 못했습니다. 아래 이메일로 보내 주세요.",
      zh: "发送失败，请通过下方邮箱联系。",
      ja: "送信できませんでした。下記のメールアドレスへお送りください。"
    },

    btn_close: { en: "Close", ko: "닫기", zh: "关闭", ja: "閉じる" },
    load_failed: { en: "Could not load the works.", ko: "작품 목록을 불러오지 못했습니다.", zh: "无法加载作品列表。", ja: "作品一覧を読み込めませんでした。" },

    tools_label: { en: "Tools", ko: "사용 툴", zh: "使用工具", ja: "使用ツール" },
    notes_label: { en: "Notes", ko: "작업 노트", zh: "制作笔记", ja: "制作ノート" },
    details_empty: { en: "Process cuts are coming soon.", ko: "추가 컷과 제작 과정은 준비 중입니다.", zh: "更多镜头与制作过程即将发布。", ja: "追加カットと制作過程は準備中です。" },
    media_missing: { en: "Could not load this file.", ko: "파일을 불러오지 못했습니다.", zh: "无法加载该文件。", ja: "ファイルを読み込めませんでした。" },

    gallery_title: { en: "Work Gallery", ko: "작품 갤러리", zh: "作品画廊", ja: "作品ギャラリー" },
    filter_all: { en: "All", ko: "전체", zh: "全部", ja: "すべて" },
    filter_ui: { en: "UI/UX", ko: "UI/UX", zh: "UI/UX", ja: "UI/UX" },
    filter_engine: { en: "Game Engine", ko: "게임 엔진", zh: "游戏引擎", ja: "ゲームエンジン" },
    filter_level: { en: "Level Design", ko: "레벨 디자인", zh: "关卡设计", ja: "レベルデザイン" },
    filter_3d: { en: "3D · Lighting", ko: "3D · 라이팅", zh: "3D · 灯光", ja: "3D・ライティング" },
    view_grid: { en: "Grid", ko: "그리드", zh: "网格", ja: "グリッド" },
    view_cinema: { en: "Cinema", ko: "시네마", zh: "影院", ja: "シネマ" },
    cat_ui: { en: "UI/UX", ko: "UI/UX", zh: "UI/UX", ja: "UI/UX" },
    cat_engine: { en: "Game Engine", ko: "게임 엔진", zh: "游戏引擎", ja: "ゲームエンジン" },
    cat_level: { en: "Level Design", ko: "레벨 디자인", zh: "关卡设计", ja: "レベルデザイン" },
    cat_3d: { en: "3D · Lighting", ko: "3D · 라이팅", zh: "3D · 灯光", ja: "3D・ライティング" },

    work_desert_title: { en: "Desert Battle Scene", ko: "사막 전투 씬 연출", zh: "沙漠战斗场景", ja: "砂漠の戦闘シーン" },
    work_desert_desc: {
      en: "A Blender scene staging tanks and explosion effects over desert terrain.",
      ko: "사막 지형 위 전차와 폭발 이펙트를 한 장면에 연출한 Blender 작업입니다.",
      zh: "在沙漠地形上融合坦克与爆炸特效的 Blender 场景作品。",
      ja: "砂漠の地形に戦車と爆発エフェクトを一つのシーンとして演出した Blender 作品です。"
    },
    work_space_title: { en: "Space Supply Crate Lighting", ko: "스페이스 보급 상자 라이팅", zh: "太空补给箱灯光", ja: "スペース補給コンテナのライティング" },
    work_space_desc: {
      en: "A Blender lighting study of glowing canisters and supply crates in a dark space.",
      ko: "어두운 공간에서 발광 캐니스터와 보급 상자를 조명으로 연출한 Blender 작업입니다.",
      zh: "在黑暗空间中用灯光表现发光罐体与补给箱的 Blender 作品。",
      ja: "暗い空間で発光キャニスターと補給コンテナをライティングで演出した Blender 作品です。"
    },
    work_3_title: { en: "Work Title 3", ko: "작품 제목 3", zh: "作品标题 3", ja: "作品タイトル 3" },
    work_3_desc: {
      en: "Describe the level's flow, tension curve and reward placement. (placeholder)",
      ko: "레벨의 동선, 긴장감 곡선, 보상 배치 등 설계 의도를 적어 주세요. (임시)",
      zh: "请填写关卡的动线、紧张感曲线与奖励布局等设计意图。（临时）",
      ja: "レベルの動線、緊張感のカーブ、報酬配置などの設計意図を記入してください。（仮）"
    },
    work_4_title: { en: "Work Title 4", ko: "작품 제목 4", zh: "作品标题 4", ja: "作品タイトル 4" },
    work_4_desc: {
      en: "Introduces a case of improving screen flow or interaction. (placeholder)",
      ko: "화면 흐름이나 인터랙션 개선 사례를 소개합니다. (임시)",
      zh: "介绍界面流程或交互改进案例。（临时）",
      ja: "画面遷移やインタラクションの改善事例を紹介します。（仮）"
    },
    work_5_title: { en: "Work Title 5", ko: "작품 제목 5", zh: "作品标题 5", ja: "作品タイトル 5" },
    work_5_desc: {
      en: "An experiment using engine features such as shaders and physics. (placeholder)",
      ko: "셰이더나 물리 등 엔진 기능을 활용한 실험 작업입니다. (임시)",
      zh: "利用着色器、物理等引擎功能的实验作品。（临时）",
      ja: "シェーダーや物理演算などのエンジン機能を活用した実験作品です。（仮）"
    },
    work_6_title: { en: "Work Title 6", ko: "작품 제목 6", zh: "作品标题 6", ja: "作品タイトル 6" },
    work_6_desc: {
      en: "Covers the level production process from blockout to final layout. (placeholder)",
      ko: "블록아웃부터 최종 배치까지의 레벨 제작 과정을 담습니다. (임시)",
      zh: "记录从白模到最终摆放的关卡制作过程。（临时）",
      ja: "ブロックアウトから最終配置までのレベル制作過程をまとめています。（仮）"
    }
  };

  var LANGS = ["en", "ko", "zh", "ja"];
  var LABELS = { en: "EN", ko: "KR", zh: "中文", ja: "日本語" };
  var current = "ko";

  try {
    var saved = localStorage.getItem("lang");
    if (LANGS.indexOf(saved) > -1) current = saved;
  } catch (e) { /* storage unavailable: keep default */ }

  function t(key) {
    var entry = DICT[key];
    if (!entry) return key;
    return entry[current] || entry.ko || key;
  }

  function apply() {
    document.documentElement.lang = current === "zh" ? "zh-CN" : current;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });

    // The toggle shows the current language; the dropdown lists only the others.
    document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
      btn.textContent = LABELS[current];
    });

    document.querySelectorAll(".lang-menu [data-lang]").forEach(function (btn) {
      btn.parentElement.hidden = btn.getAttribute("data-lang") === current;
    });

    document.dispatchEvent(new CustomEvent("langchange", { detail: current }));
  }

  function set(lang) {
    if (LANGS.indexOf(lang) < 0) return;
    current = lang;
    try { localStorage.setItem("lang", lang); } catch (e) { /* ignore */ }
    apply();
  }

  function closeMenus() {
    document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-expanded", "false");
    });
    document.querySelectorAll(".lang-menu").forEach(function (menu) {
      menu.hidden = true;
    });
  }

  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;

    var toggle = e.target.closest("[data-lang-toggle]");
    if (toggle) {
      var menu = toggle.parentElement.querySelector(".lang-menu");
      var open = toggle.getAttribute("aria-expanded") !== "true";
      closeMenus();
      toggle.setAttribute("aria-expanded", String(open));
      if (menu) menu.hidden = !open;
      return;
    }

    var option = e.target.closest(".lang-menu [data-lang]");
    if (option) {
      closeMenus();
      set(option.getAttribute("data-lang"));
      return;
    }

    if (!e.target.closest(".lang-switch")) closeMenus();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenus();
  });

  window.BB_I18N = {
    t: t,
    set: set,
    get lang() { return current; }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", apply);
  } else {
    apply();
  }
})();
