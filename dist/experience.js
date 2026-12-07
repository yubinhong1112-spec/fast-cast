import { localAnalyzerCommands } from "./onboarding.js";

const main = document.querySelector("#experience");
const exit = document.querySelector("#exit");
const tracks = {
  company: ["로컬 자료 검토", "퀘스트 제작", "지원자 검토", "면접 리포트"],
  candidate: ["퀘스트 확인", "답안 작성", "포트폴리오", "제출 확인", "내 결과"],
};
const people = [
  { name: "한서윤", work: "뷰티 브랜드 소재 실험", q: 0, p: 0 },
  { name: "이도현", work: "브랜드 콘텐츠 프로젝트", q: 1, p: 1 },
  { name: "박지민", work: "마케팅 동아리 운영", q: 2, p: 2 },
];
let examples, brief, role, step, state;
const esc = (x) =>
  String(x ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const sum = (x) => x.reduce((a, b) => a + b, 0);
const act = (id, label, secondary = false) =>
  `<button class="${secondary ? "secondary" : "primary"}" data-do="${id}">${label}</button>`;
const box = (label, body) =>
  `<section class="panel"><h3>${label}</h3>${body}</section>`;
const heading = (tag, title, desc) =>
  `<small class="kicker">${tag}</small><h1>${title}</h1><p class="lede">${desc}</p>`;
const avatar = (name, i) =>
  `<i class="avatar tone${i}" aria-hidden="true">${name.slice(-2, -1)}</i>`;
const fileRow = (type, name, note) =>
  `<div class="file"><b>${type}</b><div><strong>${esc(name)}</strong><small>${esc(note)}</small></div></div>`;
const match = (kind, value) =>
  examples[kind].find((x) => x.text.trim() === value.trim());
function reset() {
  state = {
    masked: false,
    approved: false,
    imported: false,
    seats: 2,
    weight: 30,
    model: examples.quest[0].text,
    selected: 0,
    scores: people.map((x) => [
      sum(examples.quest[x.q].points),
      sum(examples.portfolio[x.p].points),
    ]),
    answer: "",
    portfolio: "",
    filename: "",
    consent: false,
    submitted: false,
  };
}
function entry() {
  return (
    heading(
      "FAST CAST  /  채용 체험",
      "하나의 채용, 두 개의 시선.",
      "모먼트랩의 콘텐츠 마케터 채용에 참여해 보세요. 어떤 역할로 시작할까요?",
    ) +
    `<div class="cards"><a class="role-card employer" href="#company"><div class="art org-art" aria-hidden="true"><div class="mini roster"><div class="mini-top">모먼트랩 <span>지원자 검토</span></div><b>면접 후보</b>${people
      .slice(0, 2)
      .map(
        (x, i) =>
          `<div class="minirow">${avatar(x.name, i)} ${x.name} <em>${i ? "62.2" : "92.5"}점</em></div>`,
      )
      .join(
        "",
      )}</div><div class="stamp">면접 리포트 ↗</div></div><div class="card-body"><small>기업 담당자</small><h2>면접할 사람 찾기</h2><p>팀의 업무로 퀘스트를 만들고, 지원자별 근거와 면접 질문을 확인하세요.</p><strong>기업 체험 시작 <span>→</span></strong></div></a>
  <a class="role-card talent" href="#candidate"><div class="art talent-art" aria-hidden="true"><div class="folio"><small>PORTFOLIO</small><b>콘텐츠 마케팅<br>프로젝트 기록</b><div class="chart"><i></i><i></i><i></i><i></i><i></i></div></div><div class="stamp">✓ 포트폴리오 첨부</div></div><div class="card-body"><small>지원자</small><h2>내 실무 역량 보여주기</h2><p>캠페인 전략을 제안하고, 직접 고른 포트폴리오와 함께 제출하세요.</p><strong>지원자 체험 시작 <span>→</span></strong></div></a></div>`
  );
}
function source() {
  const masked = state.masked;
  return (
    heading(
      "모먼트랩  /  회사 PC",
      "회사 업무에서 퀘스트의 재료를 고르세요.",
      "실제 기업은 PC에 로컬 분석기를 설치합니다. 여기서는 가상 회의록과 대화로 가림 결과를 검토해 보세요.",
    ) +
    box(
      "캠페인 자료",
      fileRow("MD", "신제품 론칭 회의록.md", "Notion 내보내기") +
        fileRow("TXT", "브랜드팀 대화.txt", "카카오톡 대화 내보내기") +
        `<div class="excerpt"><small>${masked ? "가림 결과 · 검토용" : "원문 미리보기 · 가상 자료"}</small><p>“${masked ? "[담당자 A]" : "김하린"}님, 총예산 600만 원 안에서 배너와 숏폼을 같이 테스트할 수 있을까요?”</p><p>“네. ${masked ? "[브랜드 B]" : "라움뷰티"} 신제품 출시까지 14일 남았어요.”</p></div>` +
        (masked
          ? act("approve", "가림 결과 승인하고 계속 →")
          : act("mask", "예시 자료 가리기 →")),
    ) +
    `<details><summary>실제 PC에서 로컬 분석기 설치하기</summary><p>Windows에서 Python 3.11 이상과 Ollama를 설치하고 분석기 ZIP을 풉니다. app.py 폴더의 PowerShell에서 실행하세요.</p><a href="/local-agent.zip" download>로컬 분석기 다운로드 ↓</a><pre>${esc(localAnalyzerCommands)}</pre><p>회사 PC에서 가린 문서를 직접 검토하고 승인하면 quest_input.json을 내보낼 수 있습니다.</p></details>`
  );
}
function setup() {
  return (
    heading(
      "모먼트랩  /  퀘스트 스튜디오",
      "면접에서 볼 역량을 정하세요.",
      "승인한 업무 요약을 가져온 뒤, 평가자가 참고할 모범답안과 면접 인원을 정합니다.",
    ) +
    box(
      "승인 파일",
      fileRow(
        "JSON",
        "quest_input.json",
        "회사 PC에서 승인한 업무 요약 · 체험용",
      ) +
        (state.imported
          ? '<span class="chip">가져오기 완료</span>'
          : act("import", "승인 JSON 가져오기")),
    ) +
    (state.imported
      ? box(
          esc(brief.task),
          `<p>${esc(brief.company_context)}</p><label>기업 모범답안<textarea data-field="model" maxlength="8000">${esc(state.model)}</textarea></label><div class="pair"><label>면접 인원<select data-field="seats">${[1, 2, 3].map((n) => `<option ${n === state.seats ? "selected" : ""} value="${n}">${n}명</option>`).join("")}</select></label><label>포트폴리오 반영 비율 (%)<input type="number" data-field="weight" min="0" max="100" value="${state.weight}"></label></div><p class="hint">미리 평가한 가상 지원서 3건으로 순위를 확인합니다. 모범답안 수정은 퀘스트 미리보기에 반영됩니다.</p>` +
            act("publish", "퀘스트 생성하고 응시 현황 보기 →"),
        )
      : "")
  );
}
const total = (i) =>
  Math.round(
    (state.scores[i][0] * (100 - state.weight) +
      state.scores[i][1] * state.weight) /
      10,
  ) / 10;
const ranking = () =>
  people.map((_, i) => i).sort((a, b) => total(b) - total(a));
function list() {
  return (
    heading(
      "모먼트랩  /  응시 현황",
      "면접 후보를 검토하세요.",
      esc(brief.task),
    ) +
    `<div class="metrics"><div><small>응시 완료</small><b>3명</b></div><div><small>면접 인원</small><b>${state.seats}명</b></div><div><small>포트폴리오</small><b>${state.weight}%</b></div></div>` +
    box(
      "지원자별 종합점수",
      ranking()
        .map(
          (i, pos) =>
            `<button class="person" data-do="report" data-i="${i}">${avatar(people[i].name, i)}<span><b>${people[i].name}</b><small>${people[i].work}</small></span><span class="person-score"><b>${total(i)}점</b><small>${pos < state.seats ? "면접 후보" : "후순위"}</small></span><em>›</em></button>`,
        )
        .join(""),
    ) +
    `<details><summary>게시된 퀘스트와 평가 기준</summary><h3>${esc(brief.task)}</h3><p>${esc(brief.deliverable)}</p><p>기업 모범답안 · ${esc(state.model)}</p><ul>${brief.decision_criteria.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>`
  );
}
function report() {
  const i = state.selected,
    person = people[i],
    q = examples.quest[person.q],
    p = examples.portfolio[person.p];
  const shortlisted = ranking().indexOf(i) < state.seats;
  const criteria = brief.decision_criteria
    .map((criterion, index) => {
      const label = criterion.split(" · ")[0];
      const points = q.points[index];
      return `<div class="rating"><span>${esc(label)}</span><meter aria-label="${esc(label)}" min="0" max="25" value="${points}"></meter><b>${points}/25</b></div>`;
    })
    .join("");
  return (
    heading(
      "모먼트랩  /  면접 준비",
      person.name + (shortlisted ? " 님의 면접 리포트" : " 님의 지원서 검토"),
      person.work + " · 분석 자료 제공 동의 완료 (가상 지원서)",
    ) +
    `<div class="reportband"><div><small>종합점수</small><b>${total(i)}<em> / 100</em></b></div><div>퀘스트 ${state.scores[i][0]}점<br>포트폴리오 ${state.scores[i][1]}점</div></div>` +
    box(
      "답안에서 확인한 판단",
      `<blockquote>${esc(q.text)}</blockquote><p>${esc(q.reason)}</p>`,
    ) +
    box(
      "평가 기준별 근거 점수",
      criteria +
        '<p class="hint">예시 답안을 처음 검토했을 때의 항목별 점수입니다.</p>',
    ) +
    box(
      "포트폴리오에서 확인한 근거",
      `<blockquote>${esc(p.text)}</blockquote><p>${esc(p.reason)}</p>`,
    ) +
    (shortlisted
      ? box(
          "면접에서 물어볼 질문",
          `<ol><li>${esc(q.question)}</li><li>${esc(p.question)}</li></ol>`,
        )
      : '<p class="hint">면접 정원 밖의 지원서입니다. 면접 질문은 면접 후보에게 제공됩니다.</p>') +
    `<details><summary>AI 초안과 검토 점수 확인·조정</summary><p>예시 자료의 AI 초안은 퀘스트 ${sum(q.aiPoints)}점, 포트폴리오 ${sum(p.aiPoints)}점입니다. 근거를 확인하고 최종 점수를 조정하세요.</p><div class="pair"><label>퀘스트 점수<input id="qs" type="number" min="0" max="100" value="${state.scores[i][0]}"></label><label>포트폴리오 점수<input id="ps" type="number" min="0" max="100" value="${state.scores[i][1]}"></label></div>${act("save", "점수 반영하고 목록 보기")}</details>` +
    act("backlist", "지원자 목록으로", true)
  );
}
function opening() {
  return (
    heading(
      "모먼트랩  /  콘텐츠 마케팅 · AE",
      "신제품 론칭 캠페인을 제안해 주세요.",
      brief.company_context,
    ) +
    `<div class="metrics"><div><small>예산</small><b>600만 원</b></div><div><small>출시까지</small><b>14일</b></div><div><small>도구 활용</small><b>AI 허용</b></div></div>` +
    box(
      "제출할 과제",
      `<p>${esc(brief.deliverable)}</p><p class="hint">이 공고의 평가 비중은 퀘스트 70%, 포트폴리오 30%입니다.</p>` +
        act("next", "퀘스트 응시하기 →"),
    ) +
    `<details><summary>업무 조건과 평가 기준 보기</summary><ul>${[...brief.constraints, ...brief.decision_criteria].map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>`
  );
}
function sampleList(kind) {
  return `<details class="samples"><summary>연습용 ${kind === "quest" ? "답안" : "포트폴리오"} 선택</summary>${examples[kind].map((x, i) => `<button class="sample" data-do="sample" data-kind="${kind}" data-i="${i}">${esc(x.label)} <span>불러오기 ↗</span></button>`).join("")}</details>`;
}
function answer() {
  return (
    heading(
      "내 지원서  /  캠페인 제안",
      "어디에 예산을 쓰시겠어요?",
      "브랜드팀과 성장팀을 설득할 실행안을 적어 주세요. 연습용 답안을 불러와 고쳐도 좋아요.",
    ) +
    box(
      "클라이언트에게 보낼 메모",
      `<p class="hint">예산 600만 원 · 출시까지 14일 · 초기 반응과 구매 전환 검증</p>` +
        sampleList("quest") +
        `<label>내 답안<textarea data-field="answer" maxlength="8000" placeholder="선택한 전략과 그 이유를 적어 주세요.">${esc(state.answer)}</textarea></label>` +
        act("next", "포트폴리오 첨부로 →"),
    )
  );
}
function portfolio() {
  return (
    heading(
      "내 지원서  /  프로젝트 증빙",
      "내가 한 일을 첨부하세요.",
      "프로젝트에서 직접 내린 결정과 그 결과가 드러나는 자료를 골라 주세요.",
    ) +
    box(
      "포트폴리오 첨부",
      `<label class="upload"><b>↑ &nbsp; 내 파일 선택</b><small>TXT 또는 MD · 최대 32 KB / 8,000자</small><input type="file" id="upload" accept=".txt,.md,text/plain,text/markdown"></label>` +
        sampleList("portfolio") +
        (state.filename
          ? fileRow(
              "DOC",
              state.filename,
              "첨부한 내용 · 아래에서 검토 및 수정",
            )
          : "") +
        `<label>포트폴리오 내용<textarea data-field="portfolio" maxlength="8000" placeholder="파일 대신 프로젝트 내용을 직접 붙여 넣어도 됩니다.">${esc(state.portfolio)}</textarea></label><p class="hint">이 체험에서 선택한 파일은 현재 브라우저 안에서만 읽습니다.</p>` +
        act("next", "제출 내용 확인 →"),
    )
  );
}
function confirmPage() {
  return (
    heading(
      "내 지원서  /  제출 전 확인",
      "모먼트랩에 제출할 내용을 확인하세요.",
      "퀘스트와 포트폴리오를 확인한 뒤 분석 자료를 기업에 제공할지 선택하세요.",
    ) +
    box("퀘스트 답안", `<p class="preserve">${esc(state.answer)}</p>`) +
    box(
      esc(state.filename || "내 포트폴리오"),
      `<p class="preserve">${esc(state.portfolio)}</p>`,
    ) +
    box(
      "분석 자료 제공 동의",
      `<label class="check"><input type="checkbox" id="consent" ${state.consent ? "checked" : ""}>모먼트랩이 면접 검토를 위해 내 답안, 포트폴리오, 평가 점수와 분석 근거를 확인하는 데 동의합니다.</label><p class="hint">발표용 체험이므로 실제 기업에 전송되지 않습니다.</p>` +
        act("submit", "동의하고 지원서 제출"),
    )
  );
}
function result() {
  const q = match("quest", state.answer),
    p = match("portfolio", state.portfolio);
  return (
    heading(
      "내 지원서  /  제출 완료",
      "지원서를 제출했어요.",
      "모먼트랩 · 콘텐츠 마케팅 AE · " + brief.task,
    ) +
    box(
      "내 제출 결과",
      q && p
        ? `<div class="resultscore">${Math.round((sum(q.points) * 0.7 + sum(p.points) * 0.3) * 10) / 10}<small> / 100점</small></div><p>선택한 예시의 검토 점수입니다. 퀘스트 ${sum(q.points)}점과 포트폴리오 ${sum(p.points)}점을 반영했습니다.</p><blockquote>${esc(p.reason)}</blockquote>`
        : "<p>직접 작성한 자료의 제출 체험이 끝났습니다. 자유 작성 자료의 점수는 담당자 검토 후 확정되며, 이 체험에서는 채점하지 않습니다.</p>",
    ) +
    `<details><summary>내가 제출한 자료 보기</summary><h3>퀘스트 답안</h3><p class="preserve">${esc(state.answer)}</p><h3>${esc(state.filename || "포트폴리오")}</h3><p class="preserve">${esc(state.portfolio)}</p></details>` +
    act("finish", "체험 마치기", true)
  );
}
const views = {
  company: [source, setup, list, report],
  candidate: [opening, answer, portfolio, confirmPage, result],
};
function render(focus = true) {
  document.body.dataset.role = role || "entry";
  document.querySelector("#location").textContent =
    role === "company"
      ? "기업 담당자"
      : role === "candidate"
        ? "지원자"
        : "채용 체험";
  exit.hidden = !role;
  const nav = role
    ? `<nav class="steps" aria-label="현재 진행 단계">${tracks[role].map((x, i) => `<span class="${i === step ? "active" : i < step ? "done" : ""}" ${i === step ? 'aria-current="step"' : ""}>${x}</span>`).join("")}</nav>`
    : "";
  main.innerHTML =
    nav +
    `<div class="${role ? "work" : "entry"}">${role ? views[role][step]() : entry()}<p id="notice" aria-live="polite"></p>${role && step > 0 && !state.submitted && !(role === "company" && step === 3) ? act("back", "← 이전 단계", true) : ""}</div>`;
  if (focus) {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}
function route() {
  role = Object.hasOwn(views, location.hash.slice(1))
    ? location.hash.slice(1)
    : "";
  step = 0;
  reset();
  render();
}
function go(n) {
  step = n;
  render();
}
function notice(s) {
  document.querySelector("#notice").textContent = s;
}
main.addEventListener("input", (e) => {
  const k = e.target.dataset.field;
  if (k) {
    state[k] = ["weight", "seats"].includes(k)
      ? Number(e.target.value)
      : e.target.value;
    state.consent = false;
  }
  if (e.target.id === "consent") state.consent = e.target.checked;
});
main.addEventListener("change", async (e) => {
  if (e.target.id !== "upload") return;
  const f = e.target.files[0];
  if (!f) return;
  if (!/\.(md|txt)$/i.test(f.name) || f.size > 32768)
    return notice("32 KB 이하의 TXT 또는 MD 파일을 선택해 주세요.");
  try {
    const value = await f.text();
    if (!e.target.isConnected) return;
    if (!value.trim() || value.length > 8000)
      return notice("내용이 있는 8,000자 이하의 파일을 선택해 주세요.");
    state.filename = f.name;
    state.portfolio = value;
    state.consent = false;
    render(false);
    notice("포트폴리오를 첨부했습니다.");
  } catch {
    notice("파일을 읽지 못했습니다. 파일을 다시 선택해 주세요.");
  }
});
exit.onclick = () => {
  location.hash = "";
};
main.addEventListener("click", (e) => {
  const b = e.target.closest("[data-do]");
  if (!b) return;
  switch (b.dataset.do) {
    case "mask":
      state.masked = true;
      render(false);
      break;
    case "approve":
      state.approved = true;
      go(1);
      break;
    case "import":
      state.imported = true;
      render(false);
      break;
    case "publish": {
      const input = main.querySelector('[data-field="weight"]');
      if (!state.model.trim()) return notice("기업 모범답안을 입력해 주세요.");
      if (input.value === "" || !input.reportValidity())
        return notice("0~100 사이의 반영 비율을 입력해 주세요.");
      go(2);
      break;
    }
    case "report":
      state.selected = Number(b.dataset.i);
      go(3);
      break;
    case "save": {
      const fields = [main.querySelector("#qs"), main.querySelector("#ps")];
      if (fields.some((el) => el.value === "" || !el.reportValidity()))
        return notice("0~100 사이의 점수를 입력해 주세요.");
      state.scores[state.selected] = fields.map((el) => Number(el.value));
      go(2);
      break;
    }
    case "backlist":
      go(2);
      break;
    case "sample": {
      const kind = b.dataset.kind,
        sample = examples[kind][Number(b.dataset.i)];
      if (kind === "quest") state.answer = sample.text;
      else {
        state.portfolio = sample.text;
        state.filename = sample.label + ".md";
      }
      state.consent = false;
      render(false);
      notice("예시를 불러왔습니다.");
      break;
    }
    case "next":
      if (step === 1 && !state.answer.trim())
        return notice("답안을 작성하거나 연습용 답안을 선택해 주세요.");
      if (step === 2 && !state.portfolio.trim())
        return notice("포트폴리오를 첨부하거나 내용을 입력해 주세요.");
      go(step + 1);
      break;
    case "submit":
      if (!state.consent)
        return notice("제출하려면 분석 자료 제공 동의를 확인해 주세요.");
      state.submitted = true;
      go(4);
      break;
    case "back":
      go(step - 1);
      break;
    case "finish":
      location.hash = "";
      break;
  }
});
try {
  [examples, brief] = await Promise.all(
    ["experience-data", "approved-marketing"].map(async (x) => {
      const r = await fetch("/" + x + ".json");
      if (!r.ok) throw Error();
      return r.json();
    }),
  );
  window.addEventListener("hashchange", route);
  route();
} catch {
  main.innerHTML =
    '<h1>체험 자료를 불러오지 못했습니다.</h1><a href="/experience.html">다시 열기</a>';
}
