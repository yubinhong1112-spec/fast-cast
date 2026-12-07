const install = [
  "python -m venv .venv",
  "& .\\.venv\\Scripts\\python.exe -m pip install streamlit jsonschema",
  "ollama pull exaone3.5:2.4b",
].join("\n");
const launch =
  "& .\\.venv\\Scripts\\python.exe -X utf8 -m streamlit run app.py --server.address 127.0.0.1 --server.port 8501 --browser.gatherUsageStats false";
export const localAnalyzerCommands = install + "\n" + launch;
const company = [
  {
    tag: "내 PC · 처음 한 번",
    title: "회사 PC에 분석기를 준비하세요",
    description:
      "Windows에 Python 3.11 이상과 Ollama를 설치하세요. 분석기 ZIP을 동기화 폴더 밖에 풀고, app.py가 있는 폴더에서 PowerShell을 열어 아래 명령을 차례로 실행하세요.",
    links: [
      ["분석기 ZIP 받기", "/local-agent.zip"],
      ["Python 다운로드", "https://www.python.org/downloads/windows/"],
      ["Ollama 다운로드", "https://ollama.com/download/windows"],
    ],
    cmd: install,
    visual: [
      "PC 설치",
      "로컬 분석 환경",
      "Python 3.11 이상",
      "Ollama",
      "exaone3.5:2.4b",
    ],
    focus: 3,
  },
  {
    tag: "내 PC · 분석 실행",
    title: "자료를 고르고 분석을 시작하세요",
    description:
      "Ollama 앱을 켠 뒤 같은 폴더의 PowerShell에서 실행 명령을 입력하세요. 예시 폴더에서 캠페인 회의록과 대화를 고른 뒤 ‘분석 시작’을 누르세요. 회사 자료로 진행할 때는 업무 자료 폴더를 선택하세요.",
    cmd: launch,
    links: [["실행한 로컬 분석기 열기", "http://127.0.0.1:8501/"]],
    visual: [
      "로컬 분석기",
      "기밀 검토와 내보내기",
      "예시 폴더    마케팅",
      "분석할 문서    노션 · 카카오톡",
      "분석 시작",
    ],
    focus: 3,
  },
  {
    tag: "내 PC · 검토와 승인",
    title: "가림 결과를 보고 문항을 승인하세요",
    description:
      "‘가린 문서’에서 이름과 별명을 확인하고 남은 표현은 직접 가리세요. 서술형 과제는 업무와 평가 기준을 검토한 뒤 바로 승인할 수 있습니다. 선택형도 필요하면 ‘로컬 AI로 문항 생성’을 누르세요. 승인 후 내보내면 outputs 폴더에 quest_input.json이 생깁니다.",
    visual: [
      "로컬 분석기",
      "공유 전 최종 검토",
      "가린 문서    [직원 A]",
      "업무와 평가 기준 확인",
      "승인    →    내보내기",
    ],
    focus: 3,
  },
  {
    tag: "Fast Cast · 퀘스트 제작",
    title: "승인한 JSON을 퀘스트로 가져오세요",
    description:
      "‘퀘스트 직접 제작’ 화면의 ‘승인 JSON 가져오기’에서 quest_input.json을 선택하세요. 입력된 업무 배경과 평가 기준, 포함한 선택형 문항을 확인하고 모집 조직과 직무, 원하는 면접 인원을 정합니다. 평가자가 참고할 기업 모범답안도 작성할 수 있습니다. 샘플 파일로 이 단계부터 연습할 수도 있어요.",
    links: [["연습용 승인 JSON 받기", "/approved-marketing.json"]],
    visual: [
      "기업 작업공간",
      "우리 팀의 업무로 과제 만들기",
      "과제 브리프",
      "승인 JSON 가져오기",
      "quest_input.json",
    ],
    focus: 2,
  },
  {
    tag: "Fast Cast · 공유와 평가",
    title: "면접 대상자의 리포트를 열어 보세요",
    description:
      "응시 링크를 공유하고 제출된 과제의 평가를 마치세요. 결과 화면에서 설정한 면접 인원에 해당하는 지원자를 확인하고 리포트를 엽니다. 답안과 포트폴리오에서 드러난 근거를 면접 질문과 함께 살펴보세요.",
    visual: [
      "기업 작업공간",
      "지원자 결과",
      "응시 링크    링크 복사",
      "퀘스트 점수 · 면접 인원",
      "지원자별 면접 리포트",
    ],
    focus: 3,
  },
];
const candidate = [
  {
    tag: "지원자 · 과제 선택",
    title: "초대받은 과제나 연습 과제를 여세요",
    description:
      "기업에서 받은 응시 링크를 열거나 ‘퀘스트 탐색’에서 기업과 역할을 선택하세요. 과제 상세에서 예상 시간, 제출물, 평가 기준을 읽고 ‘퀘스트 응시하기’를 누릅니다.",
    visual: [
      "퀘스트 탐색",
      "모먼트랩 · 콘텐츠 마케팅·AE",
      "업무 자료",
      "예상 20분 · 평가 기준",
      "퀘스트 응시하기",
    ],
    focus: 3,
  },
  {
    tag: "지원자 · 답안 작성",
    title: "내가 내린 판단과 근거를 적으세요",
    description:
      "AI를 활용해도 좋습니다. 자료를 어떻게 해석했고 왜 그렇게 결정했는지 적어 주세요. 관련 경험은 선택 사항입니다. 포트폴리오 내용을 붙여 넣거나 TXT·MD 파일에서 가져온 뒤, 마지막에 제출할 자료와 이용 목적을 확인하세요.",
    visual: [
      "응시 화면",
      "답안 작성",
      "응시 이름 또는 별칭",
      "답안과 포트폴리오",
      "제출 전 동의",
    ],
    focus: 2,
  },
  {
    tag: "지원자 · 결과 확인",
    title: "내 포트폴리오에서 결과를 다시 보세요",
    description:
      "기업 과제는 평가가 끝나면 내 포트폴리오에서 최종 점수를 확인할 수 있어요. 신제품 론칭 연습 과제에서는 저장한 답안과 평가 기준을 다시 보며 스스로 점검할 수 있습니다.",
    visual: [
      "개인 작업공간",
      "내 포트폴리오",
      "제출한 작업 · 맡은 역할",
      "제출한 답안과 평가 기준",
      "최종 점수 · 피드백",
    ],
    focus: 3,
  },
];
const paths = { company, candidate };
const names = { company: "기업 담당자", candidate: "지원자" };
const iconShapes = {
  company:
    '<path d="M4 20h16M6 20V6l8-3v17m0-12h4v12M9 8v2m2-3v2m-2 4v2m2-3v2"/>',
  candidate:
    '<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20c.5-4.2 3.2-6.4 7.2-6.4s6.7 2.2 7.2 6.4"/>',
};
function icon(role) {
  return (
    '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    iconShapes[role] +
    "</svg>"
  );
}
function plate(s, role) {
  return (
    '<div class="tour-stage ' +
    role +
    '" aria-label="화면 예시"><div class="tour-window"><div class="tour-chrome"><i></i><i></i><i></i><span>' +
    s.visual[0] +
    '</span></div><div class="tour-window-body"><b>' +
    s.visual[1] +
    "</b>" +
    s.visual
      .slice(2)
      .map(
        (label, i) =>
          '<div class="tour-ui-row ' +
          (s.focus === i + 1 ? "point" : "") +
          '"><i aria-hidden="true"></i>' +
          label +
          (s.focus === i + 1
            ? '<span class="tour-target" aria-hidden="true">✓</span>'
            : "") +
          "</div>",
      )
      .join("") +
    "</div></div></div>"
  );
}
function link([label, url]) {
  let dl = url === "/local-agent.zip" || url === "/approved-marketing.json";
  return (
    '<a href="' +
    url +
    '" ' +
    (dl ? "download" : 'target="_blank" rel="noopener"') +
    ">" +
    label +
    "</a>"
  );
}
export function setupOnboarding(session) {
  const dialog = document.getElementById("welcome"),
    replay = document.getElementById("tour-replay");
  let role = "",
    step = 0,
    source = "";
  function draw() {
    const pages = paths[role],
      slide = pages?.[step];
    const top =
      '<div class="tour-top"><span class="tour-brand">Fast Cast<span>.</span></span><button type="button" data-tour="skip" class="tour-pass">닫기</button></div>';
    if (!slide) {
      dialog.innerHTML =
        top +
        '<div class="tour-pick"><span class="tour-kicker">첫 이용 안내</span><h2 id="tour-title" tabindex="-1">어떤 역할로 시작할까요?</h2><p>역할을 고르면 사용 방법을 한 장씩 볼 수 있습니다.</p><div class="tour-options">' +
        Object.entries(names)
          .map(
            ([id, name]) =>
              '<button data-role-choice="' +
              id +
              '" class="tour-role ' +
              id +
              '"><span class="tour-icon">' +
              icon(id) +
              "</span><strong>" +
              name +
              "</strong><span>" +
              (id === "company"
                ? "업무 자료로 과제를 만들고 지원자 결과를 검토해요."
                : "과제를 풀고 내 결과와 피드백을 모아요.") +
              "</span></button>",
          )
          .join("") +
        '</div></div><p class="tour-error" role="alert"></p>';
    } else {
      const dots =
        '<div class="tour-progress" aria-label="전체 ' +
        pages.length +
        "장 중 " +
        (step + 1) +
        '번째">' +
        pages
          .map(
            (_, i) =>
              '<i class="' +
              (i === step ? "current" : i < step ? "past" : "") +
              '"></i>',
          )
          .join("") +
        "<span>" +
        (step + 1) +
        " / " +
        pages.length +
        "</span></div>";
      dialog.innerHTML =
        top +
        '<div class="tour-slide">' +
        dots +
        '<div class="tour-layout"><div class="tour-copy"><span class="tour-kicker">' +
        slide.tag +
        '</span><h2 id="tour-title" tabindex="-1">' +
        slide.title +
        "</h2><p>" +
        slide.description +
        "</p></div>" +
        plate(slide, role) +
        "</div>" +
        (slide.links
          ? '<div class="tour-resources">' +
            slide.links.map(link).join("") +
            "</div>"
          : "") +
        (slide.cmd
          ? '<details class="tour-cmd"><summary>Windows PowerShell 명령 보기</summary><pre><code></code></pre><button data-tour="copy">명령 복사</button></details>'
          : "") +
        '<p class="tour-error" role="alert"></p><div class="tour-controls"><button data-tour="back">' +
        (step ? "이전" : "안내 닫기") +
        '</button><button class="tour-next" data-tour="next">' +
        (step < pages.length - 1 ? "다음" : endLabel()) +
        "</button></div></div>";
      if (slide.cmd) dialog.querySelector("code").textContent = slide.cmd;
    }
    dialog.scrollTop = 0;
    dialog.querySelector("#tour-title").focus({ preventScroll: true });
  }
  function dest() {
    if (
      role === "candidate" &&
      /^(company|create|review|results)(\/|$)/.test(source)
    )
      return "candidate";
    if (!source || /^(home|intro|welcome)$/.test(source))
      return role === "company" ? "company" : "candidate";
    return source;
  }
  function endLabel() {
    const d = dest();
    if (/^(quest|apply|marketing)(\/|$)/.test(d)) return "초대받은 과제 열기";
    if (d === "company" || d === "create") return "기업 작업공간 열기";
    if (d === "candidate") return "퀘스트 탐색 시작";
    return "안내 마치기";
  }
  function show() {
    if (dialog.open) return;
    source = location.hash.slice(1) || "home";
    role = session.workspace || "";
    step = 0;
    dialog.showModal();
    document.documentElement.classList.add("tour-open");
    draw();
  }
  function close(finished = false) {
    dialog.close();
    document.documentElement.classList.remove("tour-open");
    if (finished) location.hash = dest();
    else if (source === "welcome") location.hash = "home";
  }
  async function control(action) {
    if (action === "skip") return close();
    if (action === "back") {
      if (step === 0) return close();
      step--;
      return draw();
    }
    if (action === "next") {
      if (step + 1 >= paths[role].length) return close(true);
      step++;
      return draw();
    }
    if (action === "copy") {
      try {
        await navigator.clipboard.writeText(paths[role][step].cmd);
        dialog.querySelector('[data-tour="copy"]').textContent = "복사했습니다";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(dialog.querySelector("code"));
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        dialog.querySelector(".tour-error").textContent =
          "선택된 명령을 복사하세요.";
      }
    }
  }
  dialog.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.roleChoice) {
      role = b.dataset.roleChoice;
      step = 0;
      draw();
    } else control(b.dataset.tour);
  });
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    control("skip");
  });
  dialog.addEventListener("keydown", (e) => {
    if (
      !role ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.target.closest("pre,details")
    )
      return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      control(e.key === "ArrowRight" ? "next" : "back");
    }
  });
  let touch = null;
  dialog.addEventListener(
    "touchstart",
    (e) => {
      touch =
        e.touches.length === 1 && !e.target.closest("a,button,details")
          ? [e.touches[0].clientX, e.touches[0].clientY]
          : null;
    },
    { passive: true },
  );
  dialog.addEventListener(
    "touchend",
    (e) => {
      if (!touch || !role) return;
      const dx = e.changedTouches[0].clientX - touch[0],
        dy = e.changedTouches[0].clientY - touch[1];
      touch = null;
      if (Math.abs(dx) > 65 && Math.abs(dx) > 2 * Math.abs(dy))
        control(dx < 0 ? "next" : "back");
    },
    { passive: true },
  );
  replay.onclick = show;
  window.addEventListener("hashchange", () => {
    if (location.hash === "#welcome") show();
  });
  if (location.hash === "#welcome") show();
  const shown = new Set();
  return function showOnFirstEntry(role) {
    if (!paths[role] || shown.has(role)) return;
    shown.add(role);
    const key = "questquest:first-guide:" + role;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "seen");
    } catch (error) {
      console.warn("첫 이용 안내 상태 저장 실패", error.name);
    }
    show();
  };
}
