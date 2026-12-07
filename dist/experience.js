import { localAnalyzerCommands } from "./onboarding.js";

const root = document.querySelector("#experience");
const titles = [
  "업무 기록으로 실무 채용 과제를 만드세요",
  "회사 PC에서 원본을 검토하세요",
  "승인한 파일을 채용 과제로 바꾸세요",
  "기업 담당자로 평가를 확정하세요",
  "면접에서 무엇을 물어볼까요?",
];
const labels = [
  "체험 소개",
  "회사 PC",
  "Fast Cast",
  "점수 검토",
  "면접 리포트",
];
const qc = ["예산·일정", "전략 근거", "클라이언트 설득", "성과 검증"],
  pc = ["직무 관련성", "본인 기여", "검증 가능한 결과", "회고"];
const initial = () => ({
  step: 0,
  weight: 30,
  redacted: false,
  imported: false,
  q: null,
  p: null,
  consent: false,
  confirmed: null,
});
let state = initial(),
  data,
  approvedQuest;
const sum = (row) => row.points.reduce((a, b) => a + b, 0);
const total = (q, p) =>
  Math.round((q * (100 - state.weight) + p * state.weight) / 100);
const box = (title, body) =>
  '<section class="sheet"><h2>' + title + "</h2>" + body + "</section>";
const line = (a, b) =>
  '<div class="line"><span>' + a + "</span><b>" + b + "</b></div>";
const buttons = (label) =>
  '<div class="actions">' +
  (state.step ? '<button type="button" data-back>이전</button>' : "") +
  '<button class="primary">' +
  label +
  "</button></div>";
const options = (rows, name, selected) =>
  '<div class="options">' +
  rows
    .map(
      (r, i) =>
        '<label class="option"><input required type="radio" name="' +
        name +
        '" value="' +
        i +
        '" ' +
        (selected === i ? "checked" : "") +
        "> <strong>" +
        r.label +
        "</strong><p>" +
        r.text +
        "</p></label>",
    )
    .join("") +
  "</div>";
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (key) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[key],
  );
const weightInput = (weight) =>
  '<label>포트폴리오 비중 <select name="weight">' +
  [10, 30, 50]
    .map(
      (v) =>
        '<option value="' +
        v +
        '" ' +
        (v === weight ? "selected" : "") +
        ">" +
        v +
        "%</option>",
    )
    .join("") +
  '</select></label><p class="muted">나머지는 퀘스트 점수입니다.</p>';
const rail = (step) =>
  '<div class="rail"><span>' +
  labels[step] +
  " · " +
  (step + 1) +
  ' / 5</span><progress aria-label="체험 진행" max="5" value="' +
  (step + 1) +
  '"></progress></div>';
function draw() {
  const { step, weight, redacted, q, p, consent } = state,
    quest = data.quest[q],
    portfolio = data.portfolio[p];
  let body = "";
  if (step === 0)
    body =
      '<p class="lead">회사 PC의 로컬 AI로 업무 자료를 검토합니다. 승인한 파일만 Fast Cast로 가져와 실무 과제로 만듭니다.</p>' +
      '<div class="route-map" aria-label="회사 자료부터 면접까지"><section class="route-local"><span>회사 PC</span><h2>원본 가리기·검토</h2><p>노션 회의록 · 카톡 대화</p></section><div class="route-transfer"><span aria-hidden="true">→</span><strong>승인 JSON만</strong></div><section class="route-site"><span>Fast Cast</span><h2>퀘스트·면접 리포트</h2><p>지원자 답안 · 포트폴리오</p></section></div>' +
      buttons("회사 PC 단계부터 체험") +
      '<p class="example-note"><strong>모먼트랩 가상 사례</strong>　배너에 집중할까요, 숏폼을 시험할까요?</p>' +
      '<p class="muted landing-hint">예시 파일로 진행합니다. 휴대전화에 설치하거나 자료를 올릴 필요 없이 체험할 수 있어요.</p>';
  if (step === 1)
    body =
      '<p class="lead">담당자는 회사 PC에 Ollama와 로컬 모델을 설치하고 Fast Cast 분석기를 실행합니다. 원본 파일은 회사 PC에서 고릅니다.</p>' +
      '<div class="pc-tools"><b>실제 시작 방법</b><p>분석기 ZIP 받기 → Python·Ollama 설치 → 모델 받기 → 분석기 실행</p><div class="tool-links"><a href="/local-agent.zip" download>실제 분석기 ZIP 받기</a><a href="/#guide" target="_blank" rel="noopener">자료 처리 안내</a></div><details><summary>Windows PowerShell 명령 보기</summary><p>Python 3.11 이상과 Ollama를 설치한 뒤, ZIP을 풀고 app.py가 있는 폴더에서 실행하세요.</p><pre><code>' +
      escape(localAnalyzerCommands) +
      "</code></pre><p>분석기 주소는 http://127.0.0.1:8501/ 입니다.</p></details></div>" +
      box(
        "회사 PC에 있는 가상 원본",
        '<div class="source"><span>Notion · .md</span><p>브랜드팀은 배너로 신뢰를 확보하고, 성장팀은 숏폼 반응을 시험하고 싶습니다.</p></div>' +
          '<div class="source"><span>카카오톡 · .txt</span><p><b class="person ' +
          (redacted ? "masked" : "") +
          '">' +
          (redacted ? "[담당자 A]" : "한가람") +
          "</b>　출시 후 72시간에 저장·공유 수를 보고, 7일째 구매 전환을 확인해 주세요.</p></div>" +
          (redacted
            ? '<p class="ready" role="status">가상 이름을 가렸습니다. 검토한 업무 내용과 평가 기준을 승인하세요.</p>'
            : '<button type="button" class="primary" data-mask>가림 결과 보기</button>'),
      ) +
      '<p class="muted">실제 분석기는 로컬에서 이름과 기밀 후보를 가립니다. 담당자가 남은 표현과 추출 결과를 다시 확인해야 합니다.</p>' +
      buttons("검토한 내용 승인");
  if (step === 2 && !state.imported)
    body =
      '<p class="lead">회사 PC에서 검토한 업무 정보와 기준을 <strong>quest_input.json</strong>으로 내보냅니다. 이제 이 파일을 Fast Cast로 가져올 차례예요.</p>' +
      box(
        "회사 PC → Fast Cast",
        '<div class="file-ticket"><div><b>quest_input.json</b><p>업무 배경 · 제약 · 제출물 · 평가 기준</p></div><span>승인 파일</span></div>' +
          '<p class="muted">원본 회의록과 대화는 회사 PC에 남습니다. 아래는 같은 모먼트랩 과제로 준비한 가상 승인 파일입니다.</p>' +
          '<a href="/approved-marketing.json" download="quest_input.json">가상 승인 JSON 내려받기</a>',
      ) +
      buttons("예시 승인 파일 가져오기");
  if (step === 2 && state.imported)
    body =
      '<p class="ready" role="status">예시 승인 파일을 가져왔습니다. 이 내용으로 지원자가 풀 퀘스트를 엽니다.</p>' +
      box(
        escape(approvedQuest.task),
        "<p>" +
          escape(approvedQuest.company_context) +
          "</p>" +
          '<div class="brief-facts"><span>예산 <b>600만 원</b></span><span>출시까지 <b>14일</b></span><span>초기 반응 <b>72시간</b></span></div>' +
          "<details><summary>가져온 제출물과 평가 기준 보기</summary><p>" +
          escape(approvedQuest.deliverable) +
          "</p><ul>" +
          approvedQuest.decision_criteria
            .map((c) => "<li>" + escape(c) + "</li>")
            .join("") +
          "</ul></details>",
      ) +
      '<p class="lead"><strong>지원자 화면</strong>　클라이언트에게 보낼 제안과 함께 낼 경험을 하나씩 고르세요. 실제 응시에서는 직접 작성해서 제출할 수 있습니다.</p>' +
      box("퀘스트 답안", options(data.quest, "q", q)) +
      box("포트폴리오 경험", options(data.portfolio, "p", p)) +
      '<label class="option"><input required type="checkbox" name="consent" ' +
      (consent ? "checked" : "") +
      "> 선택한 가상 답안과 경험을 체험의 기업 평가 화면에 표시하는 데 동의합니다.</label>" +
      buttons("제출하고 기업 평가 보기");
  if (step === 3)
    body =
      '<p class="lead">예시별 로컬 AI 초안과 근거를 검토해 둔 체험입니다. 아래 점수를 확인하고 포트폴리오 최종 점수를 직접 정하세요.</p><div class="split">' +
      [
        [quest, qc, "퀘스트"],
        [portfolio, pc, "포트폴리오"],
      ]
        .map(([r, criteria, name]) =>
          box(
            name + " · " + sum(r) + "점",
            "<p>" +
              r.text +
              "</p>" +
              criteria.map((c, i) => line(c, r.points[i] + " / 25")).join("") +
              "<details><summary>AI 초안과 검토 근거</summary><p>AI 초안 " +
              r.aiPoints.join(" / ") +
              "점 (항목별 25점)</p><p>" +
              r.reason +
              "</p></details>",
          ),
        )
        .join("") +
      "</div>" +
      box(
        "담당자 최종 검토",
        '<label>포트폴리오 확정 점수　<input required type="number" min="0" max="100" name="confirmed" value="' +
          (state.confirmed ?? sum(portfolio)) +
          '"> / 100</label><details><summary>기업의 평가 비중 바꾸기</summary>' +
          weightInput(weight) +
          '</details><p class="muted" data-weights>현재 퀘스트 ' +
          (100 - weight) +
          "%와 포트폴리오 " +
          weight +
          "%를 합산합니다.</p>",
      ) +
      buttons("점수 확정하고 면접 순위 보기");
  if (step === 4) {
    const mine = total(sum(quest), state.confirmed);
    const rows = [
      {
        name: "윤서 · 가상",
        score: total(sum(data.quest[0]), sum(data.portfolio[1])),
      },
      {
        name: "도현 · 가상",
        score: total(sum(data.quest[1]), sum(data.portfolio[2])),
      },
      { name: "내 제출", score: mine },
    ].sort((a, b) => b.score - a.score);
    const rank = rows.findIndex((r) => r.name === "내 제출") + 1;
    body =
      '<p class="lead">내 제출은 3명 중 ' +
      rank +
      "위입니다. " +
      (rank <= 2
        ? "면접 예정 인원에 들었습니다."
        : "이번 면접 정원은 2명입니다.") +
      "</p>" +
      box(
        "내 종합 점수",
        '<div class="score">' +
          mine +
          " / 100</div><p>퀘스트 " +
          sum(quest) +
          "점 × " +
          (100 - weight) +
          "% + 포트폴리오 " +
          state.confirmed +
          "점 × " +
          weight +
          "%</p>",
      ) +
      box(
        "지원자 순위",
        rows
          .map((r, i) => line(i + 1 + "위　" + r.name, r.score + "점"))
          .join("") +
          "<small>동점이면 먼저 제출한 가상 지원자가 앞섭니다.</small>",
      ) +
      '<section class="question"><h2>내 경험에서 출발하는 면접 질문</h2><p>' +
      portfolio.question +
      "</p><small>포트폴리오 근거 · " +
      portfolio.text +
      '</small></section><div class="actions"><button type="button" data-retry>다른 답안으로 비교</button><button type="button" data-reset>처음부터 체험</button></div>';
  }
  const title =
    step === 2 && state.imported
      ? "업무 자료가 실무 퀘스트가 됐어요"
      : titles[step];
  root.innerHTML =
    (step ? rail(step) : "") +
    "<h1>" +
    title +
    "</h1><form>" +
    body +
    "</form>";
  if (step === 1 && !redacted) {
    const submit = root.querySelector("button:not([type])");
    submit.disabled = true;
  }
  root.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
root.addEventListener("change", (e) => {
  const { name, value, checked } = e.target;
  if (["q", "p", "confirmed", "weight"].includes(name)) {
    state[name] = Number(value);
    if (name === "p") state.confirmed = null;
    if (name === "p" || name === "q") {
      state.consent = false;
      e.target.form.elements.consent.checked = false;
    }
    if (name === "weight") {
      root.querySelector("[data-weights]").textContent =
        "현재 퀘스트 " +
        (100 - state.weight) +
        "%와 포트폴리오 " +
        state.weight +
        "%를 합산합니다.";
    }
  }
  if (name === "consent") state.consent = checked;
});
root.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.hasAttribute("data-mask")) state.redacted = true;
  else if (b.hasAttribute("data-back")) {
    if (state.step === 2 && state.imported) state.imported = false;
    else state.step--;
  } else if (b.hasAttribute("data-retry")) {
    state.step = 2;
    state.imported = true;
    state.consent = false;
    state.confirmed = null;
  } else if (b.hasAttribute("data-reset")) state = initial();
  else return;
  draw();
});
root.addEventListener("submit", (e) => {
  e.preventDefault();
  if (state.step === 2 && !state.imported) {
    state.imported = true;
    return draw();
  }
  if (state.step === 3) {
    const form = new FormData(e.target);
    state.confirmed = Number(form.get("confirmed"));
    state.weight = Number(form.get("weight"));
  }
  state.step++;
  draw();
});
try {
  [data, approvedQuest] = await Promise.all(
    ["/experience-data.json", "/approved-marketing.json"].map(async (url) => {
      const response = await fetch(url);
      if (!response.ok) throw Error("자료를 불러오지 못했습니다.");
      return response.json();
    }),
  );
  draw();
} catch (error) {
  root.textContent = "체험 자료를 불러오지 못했습니다. 새로고침해 주세요.";
  console.error(error);
}
