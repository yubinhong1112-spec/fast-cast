const root = document.querySelector("#experience");
const titles = [
  "우리 회사의 일로 채용을 시작하세요",
  "공유할 자료를 승인하세요",
  "지원자로 답안과 경험을 골라보세요",
  "기업 담당자로 평가를 확정하세요",
  "면접에서 무엇을 물어볼까요?",
];
const labels = [
  "채용 설계",
  "자료 검토",
  "과제 응시",
  "점수 검토",
  "면접 리포트",
];
const qc = ["예산·일정", "전략 근거", "클라이언트 설득", "성과 검증"],
  pc = ["직무 관련성", "본인 기여", "검증 가능한 결과", "회고"];
const initial = () => ({
  step: 0,
  weight: 30,
  redacted: false,
  q: null,
  p: null,
  consent: false,
  confirmed: null,
});
let state = initial(),
  data;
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
function draw() {
  const { step, weight, redacted, q, p, consent } = state,
    quest = data.quest[q],
    portfolio = data.portfolio[p];
  let body = "";
  if (step === 0)
    body =
      '<p class="lead">기업과 지원자 역할을 번갈아 맡아, 신제품 론칭 과제에서 면접 질문까지 직접 만들어 보세요.</p>' +
      box(
        "모먼트랩 · 콘텐츠 마케팅 AE",
        line("신제품 출시까지", "14일") +
          line("캠페인 예산", "600만 원") +
          line("면접 예정 인원", "2명"),
      ) +
      box(
        "이번 채용에서 경험을 얼마나 볼까요?",
        '<label>포트폴리오 비중 <select name="weight">' +
          [10, 30, 50]
            .map(
              (v) =>
                "<option " +
                (v === weight ? "selected" : "") +
                ' value="' +
                v +
                '">' +
                v +
                "%</option>",
            )
            .join("") +
          '</select></label><p class="muted">나머지는 퀘스트 점수입니다. 가상 자료만 사용하며 실제 지원서를 접수하지 않습니다.</p>',
      ) +
      buttons("자료 검토 시작");
  if (step === 1)
    body =
      '<p class="lead">회사 PC에서 이름을 가리고, 외부에 공유할 업무 조건을 확인하는 단계입니다.</p>' +
      box(
        "회의록 · 신제품 론칭",
        "<p>브랜드팀은 배너로 신뢰를 확보하고, 성장팀은 숏폼 반응을 시험하고 싶습니다.</p>",
      ) +
      box(
        "카카오톡 · 가상 대화",
        "<p><b>" +
          (redacted ? "[담당자 A]" : "한가람") +
          '</b>　출시 후 72시간에 저장·공유 수를 보고, 7일째 구매 전환을 확인해 주세요.</p><button type="button" data-mask ' +
          (redacted ? "disabled" : "") +
          ">" +
          (redacted ? "이름 가림 완료" : "가상 이름 가리기") +
          "</button>",
      ) +
      '<p class="muted">체험에서는 예시 문서로 진행합니다. 기업 작업공간에서는 로컬 분석기로 검토한 JSON을 가져옵니다.</p>' +
      buttons("승인하고 과제 열기");
  if (step === 2)
    body =
      '<p class="lead">배너와 숏폼을 두고 의견이 갈렸습니다. 사용할 제안과 함께 낼 경험을 하나씩 선택하세요.</p>' +
      box("퀘스트 · 클라이언트에게 보낼 제안", options(data.quest, "q", q)) +
      box(
        "포트폴리오 · 내가 맡았던 프로젝트",
        options(data.portfolio, "p", p),
      ) +
      '<label class="option"><input required type="checkbox" name="consent" ' +
      (consent ? "checked" : "") +
      "> 선택한 가상 답안과 포트폴리오를 체험용 기업 화면에 표시하는 데 동의합니다.</label>" +
      buttons("제출하고 평가 보기");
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
          '"> / 100</label><p class="muted">퀘스트 ' +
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
  root.innerHTML =
    '<div class="rail"><span>' +
    labels[step] +
    " · " +
    (step + 1) +
    ' / 5</span><progress max="5" value="' +
    (step + 1) +
    '"></progress></div><h1>' +
    titles[step] +
    "</h1><form>" +
    body +
    "</form>";
  if (step === 1) root.querySelector(".primary").disabled = !redacted;
  root.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
root.addEventListener("change", (e) => {
  const { name, value, checked } = e.target;
  if (["q", "p", "confirmed", "weight"].includes(name)) {
    state[name] = Number(value);
    if (name === "p") state.confirmed = null;
  }
  if (name === "consent") state.consent = checked;
});
root.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.hasAttribute("data-mask")) state.redacted = true;
  else if (b.hasAttribute("data-back")) state.step--;
  else if (b.hasAttribute("data-retry")) {
    state.step = 2;
    state.consent = false;
    state.confirmed = null;
  } else if (b.hasAttribute("data-reset")) state = initial();
  else return;
  draw();
});
root.addEventListener("submit", (e) => {
  e.preventDefault();
  if (state.step === 3)
    state.confirmed = Number(new FormData(e.target).get("confirmed"));
  state.step++;
  draw();
});
try {
  const response = await fetch("/experience-data.json");
  if (!response.ok) throw Error("자료를 불러오지 못했습니다.");
  data = await response.json();
  draw();
} catch (error) {
  root.textContent = "체험 자료를 불러오지 못했습니다. 새로고침해 주세요.";
  console.error(error);
}
