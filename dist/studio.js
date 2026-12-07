import { interviewExample } from "./interview-example.js";
import { setupOnboarding } from "./onboarding.js";
import { landing } from "./hero.js";
if (location.origin === "http://127.0.0.1:8504") {
  location.replace("/classic.html" + location.search + location.hash);
}
const main = document.querySelector("#main");
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const A = (hash, label, second = false) =>
  '<a class="btn ' +
  (second ? "secondary" : "") +
  '" href="#' +
  esc(hash) +
  '">' +
  esc(label) +
  "</a>";
const header = (section, title, intro = "") =>
  '<header class="head"><span class="crumb">' +
  esc(section) +
  "</span><h1>" +
  esc(title) +
  "</h1>" +
  (intro ? "<p>" + esc(intro) + "</p>" : "") +
  "</header>";
const tag = (s, mint = false) =>
  '<span class="pill ' + (mint ? "mint" : "") + '">' + esc(s) + "</span>";
const empty = (s) => '<p class="empty">' + esc(s) + "</p>";
const field = (name, label, value = "", max = 140, area = false) =>
  '<label class="field">' +
  esc(label) +
  (area
    ? '<textarea required name="' +
      name +
      '" maxlength="' +
      max +
      '">' +
      esc(value) +
      "</textarea>"
    : '<input required name="' +
      name +
      '" maxlength="' +
      max +
      '" value="' +
      esc(value) +
      '">') +
  "</label>";
const days = (t) => String(t).slice(0, 10).replaceAll("-", ".");
const identity = () => "기록은 이 브라우저에 연결됩니다.";
const kind = (k) => (k === "marketing" ? "마케팅" : "직무 과제");
let session = {},
  epoch = 0,
  draft = null,
  requestId = crypto.randomUUID(),
  activeQuest = null,
  activeReport = null,
  busy = false,
  timer;
async function api(endpoint, data) {
  const res = await fetch("/api/" + endpoint, {
    credentials: "same-origin",
    cache: "no-store",
    ...(data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {}),
  });
  let result;
  try {
    result = await res.json();
  } catch {
    throw Error("서버 응답을 읽지 못했습니다. 다시 시도해 주세요.");
  }
  if (!res.ok) throw Error(result.error || "요청이 실패했습니다.");
  return result;
}
function toast(text) {
  clearTimeout(timer);
  const t = document.querySelector("#toast");
  t.textContent = text;
  timer = setTimeout(() => {
    t.textContent = "";
  }, 3500);
}
function formError(e) {
  let host = main.querySelector("[data-error]");
  if (!host) {
    host = document.createElement("p");
    main.prepend(host);
  }
  host.className = "error";
  host.setAttribute("role", "alert");
  host.textContent = e.message;
  host.scrollIntoView({ block: "center" });
}
const list = (items) =>
  '<ul class="list">' +
  items.map((s) => "<li>" + esc(s) + "</li>").join("") +
  "</ul>";
function writtenLimits(criteria, choiceMax) {
  const total = 100 - choiceMax;
  return criteria.map(
    (_, i) =>
      Math.floor(total / criteria.length) + Number(i < total % criteria.length),
  );
}
// 이전 AE 과제에 저장된 배점 표기는 현재 문항 구성으로 계산한 값과 중복된다.
const criterionLabel = (c) => c.replace(/ \(\d+점\)(?= · )/u, "");
const jobCard = (q, url) =>
  '<a class="job" href="#' +
  esc(url) +
  '"><div class="job-art ' +
  esc(q.kind) +
  '">' +
  esc(q.org) +
  "</div><div>" +
  tag(q.practice ? "연습 과제" : "모집 중", !q.practice) +
  "</div><h3>" +
  esc(q.title) +
  "</h3><p>" +
  esc(q.brief) +
  '</p><span class="meta">' +
  esc(q.role) +
  " · " +
  q.minutes +
  "분</span></a>";
function catalog(rows) {
  return (
    header(
      "지원자 작업공간",
      "직무 퀘스트",
      "실무 과제를 선택하고, 답안과 포트폴리오로 일하는 방식을 보여주세요. AI 도구를 활용할 수 있습니다.",
    ) +
    '<div class="tiles">' +
    rows.map((q) => jobCard(q, "quest/" + q.id)).join("") +
    "</div>"
  );
}
function dashboard(rows) {
  const total = rows.reduce((n, r) => n + r.total, 0);
  return (
    header(
      "기업 작업공간",
      "모집 현황",
      "만든 과제를 공유하고 지원자가 무엇을 근거로 판단했는지 확인하세요.",
    ) +
    (rows.length
      ? '<div class="facts">' +
        [
          ["등록한 퀘스트", rows.length],
          ["제출된 답안", total],
          ["응시한 과제", rows.filter((x) => x.total).length],
        ]
          .map(
            ([s, n]) =>
              '<div class="fact"><span>' + s + "</span><b>" + n + "</b></div>",
          )
          .join("") +
        "</div>"
      : "") +
    '<section class="panel"><div class="row"><h2>' +
    (rows.length ? "내 퀘스트" : "첫 퀘스트를 만들어 보세요") +
    "</h2></div>" +
    (!rows.length
      ? '<p>예시 과제를 편집하거나, 회사 PC에서 검토한 자료를 가져와 응시 링크를 만들 수 있습니다.</p><div class="actions">' +
        A("create", "퀘스트 직접 제작") +
        A("guide", "자료 준비 방법", true) +
        "</div>"
      : '<div class="actions">' +
        A("create", "퀘스트 직접 제작") +
        '</div><div class="table"><table><thead><tr><th>퀘스트</th><th>응시</th><th>등록일</th><th>결과</th></tr></thead><tbody>' +
        rows
          .map(
            (r) =>
              "<tr><td><b>" +
              esc(r.title) +
              "</b><br>" +
              esc(r.org) +
              "</td><td>" +
              r.total +
              "명</td><td>" +
              days(r.created) +
              '</td><td><a href="#results/' +
              r.id +
              '">결과 보기</a></td></tr>',
          )
          .join("") +
        "</tbody></table></div>") +
    '<div class="actions">' +
    '<a class="textlink" href="#inquiry">퀘스트 제작 문의</a>' +
    '</div><p class="subtle">' +
    identity() +
    '</p></section><section class="panel demo-report"><h2>면접 리포트 미리보기</h2><p>마케팅 지원자 두 명의 답안과 포트폴리오에서 면접 질문이 어떻게 나오는지 확인하세요.</p><div class="actions">' +
    A("example", "면접 리포트 예시 보기", true) +
    "</div></section>"
  );
}
function guide() {
  return (
    header(
      "자료 처리 안내",
      "원본은 팀의 PC에서 검토하세요.",
      "사이트에는 외부에 공유할 업무 배경과 평가 기준만 가져옵니다.",
    ) +
    '<div class="columns"><section class="panel"><h2>담당자가 하는 일</h2>' +
    [
      [
        "로컬 분석기 실행",
        "실행 안내에 따라 Ollama를 켜고 가상 자료로 먼저 시험하세요. Notion Markdown 또는 카카오톡 내보내기 파일을 선택합니다.",
      ],
      [
        "가림 결과 검토",
        "참여자 이름과 호칭, 별명, 연락처, 문서 제목까지 확인하세요. 놓친 표현은 직접 추가하고 공유할 업무 정보만 승인합니다.",
      ],
      [
        "승인 파일로 제작",
        "quest_input.json을 가져와 과제와 평가 기준을 확인한 후 등록합니다. 공개 목록 노출 여부는 담당자가 선택합니다.",
      ],
    ]
      .map(
        ([a, b]) => '<div class="doc"><b>' + a + "</b><p>" + b + "</p></div>",
      )
      .join("") +
    '</section><aside class="panel"><h2>회사 PC용 분석기</h2><p>Windows용 실행 안내, 가상 연습 자료와 분석기 소스를 함께 제공합니다.</p><div class="actions"><a class="btn" href="/local-agent.zip" download>로컬 분석기 다운로드</a><a class="btn secondary" href="/approved-marketing.json" download>연습용 승인 JSON</a><a class="textlink" target="_blank" rel="noopener" href="http://127.0.0.1:8501/">실행 중인 분석기 열기</a>' +
    (session.workspace === "candidate"
      ? A("candidate", "퀘스트 탐색으로", true)
      : A("create", "제작 화면 열기", true)) +
    "</div></aside></div>"
  );
}
function editor() {
  const d = draft;
  return (
    header(
      "기업 · 퀘스트 제작",
      "우리 팀의 업무로 과제 만들기",
      "업무 배경과 평가 기준을 정하면 지원자에게 보낼 응시 링크가 만들어집니다. 기업 모범답안은 담당자만 볼 수 있습니다.",
    ) +
    '<div class="flow"><span>자료 선택</span><span>과제·기준 검토</span><span>응시 링크 발급</span></div><div class="columns"><form id="editor" class="panel form"><h2>과제 브리프</h2><div class="inline">' +
    field("org", "모집 조직", d.org, 80) +
    field("role", "모집 역할", d.role, 60) +
    "</div>" +
    '<label class="field">종합 점수 중 포트폴리오 비중 (%)<input type="number" min="0" max="100" required name="portfolioWeight" value="' +
    esc(d.portfolioWeight ?? 30) +
    '"></label><p class="subtle">나머지는 퀘스트 점수입니다. 포트폴리오 비중이 있으면 관련 경험 제출이 필수입니다.</p>' +
    field("title", "과제 제목", d.title) +
    field("brief", "업무 배경", d.brief, 2400, true) +
    field("writing", "서술형 제출 과제", d.writing, 1400, true) +
    field(
      "criteria",
      "서술형 평가 기준 · 한 줄에 하나",
      d.criteria.join("\n"),
      2400,
      true,
    ) +
    '<label class="field">예상 소요 시간(분)<input type="number" name="minutes" required min="1" max="180" value="' +
    d.minutes +
    '"></label><details><summary>지원자에게 제공할 자료 ' +
    d.materials.length +
    "건</summary>" +
    d.materials
      .map((m, i) => field("m" + i, m.label, m.text, 2500, true))
      .join("") +
    "</details>" +
    '<label class="field">면접 예정 인원<input type="number" name="interviewCount" min="1" max="100" required value="' +
    esc(d.interviewCount ?? 3) +
    '"></label><label class="field">중점적으로 볼 직무 역량<textarea name="priorities" maxlength="800" placeholder="예: 채널별 성과 해석, 실험 설계">' +
    esc(d.priorities || "") +
    "</textarea></label>" +
    '<label class="field">기업 모범답안 · 평가 참고용<textarea name="reference" maxlength="3000">' +
    esc(d.reference || "") +
    '</textarea></label><p class="subtle">지원자에게 공개되지 않습니다. 제안이 달라도 평가 기준을 충족하면 인정할 수 있도록, 좋은 답안이 갖춰야 할 근거를 적으세요.</p>' +
    questionEditor(d) +
    '<label><input type="checkbox" name="listed" ' +
    (d.listed ? "checked" : "") +
    '> 지원자 퀘스트 목록에 공개</label><p class="subtle">선택하지 않으면 응시 링크로만 참여할 수 있습니다. ' +
    identity() +
    '</p><div data-error></div><div class="actions"><button class="primary">등록하고 응시 링크 받기</button>' +
    (session.ai
      ? '<button type="button" class="btn secondary" data-act="ai-draft">AI로 과제 다듬기</button>'
      : "") +
    '</div></form><aside class="stack sticky"><section class="panel"><h2>승인 JSON 가져오기</h2><p>로컬 분석기에서 승인한 업무 정보로 과제 초안을 구성합니다. 로컬에서 승인한 선택형 문항도 함께 반영합니다.</p><p><a class="textlink" href="/approved-marketing.json" download>연습용 승인 JSON 받기</a></p><label class="field">승인 파일<input id="import" type="file" accept=".json,application/json"></label><div class="actions">' +
    A("guide", "분석기와 사용 안내", true) +
    "</div></section></aside></div>"
  );
}
function questionEditor(d) {
  const body = d.questions
    .map(
      (q, i) =>
        '<div class="question-edit">' +
        field("prompt" + i, "문항 " + (i + 1), q.prompt, 800) +
        q.options
          .map((o, j) => field("opt" + i + "_" + j, "보기 " + (j + 1), o, 400))
          .join("") +
        '<label class="field">정답<select name="correct' +
        i +
        '">' +
        q.options
          .map(
            (_, j) =>
              '<option value="' +
              j +
              '" ' +
              (j === q.correct ? "selected" : "") +
              ">보기 " +
              (j + 1) +
              "</option>",
          )
          .join("") +
        "</select></label>" +
        field("explain" + i, "채점 해설", q.explanation, 1000, true) +
        '<button class="btn secondary" data-remove="' +
        i +
        '" type="button">이 문항 제외</button></div>',
    )
    .join("");
  return (
    '<details id="questions"><summary>자동 채점 문항 ' +
    d.questions.length +
    "개 · 문항과 정답 편집</summary>" +
    body +
    (d.questions.length < 6
      ? '<button class="btn secondary" data-act="add-question" type="button">문항 추가</button>'
      : "") +
    "</details>" +
    (d.questions.length
      ? ""
      : '<p class="note">서술형 과제는 담당자가 기준별 점수를 확정합니다. 선택형 문항을 추가하면 제출 즉시 채점됩니다.</p>')
  );
}
function syncDraft() {
  const f = main.querySelector("#editor");
  if (!f || !draft) return;
  const data = new FormData(f);
  for (const k of ["org", "role", "title", "brief", "writing"])
    draft[k] = String(data.get(k));
  draft.criteria = String(data.get("criteria"))
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
  draft.questions.forEach((q, i) => {
    q.prompt = String(data.get("prompt" + i));
    q.explanation = String(data.get("explain" + i));
    q.correct = Number(data.get("correct" + i));
    q.options = q.options.map((_, j) => String(data.get("opt" + i + "_" + j)));
  });
  draft.reference = String(data.get("reference") || "").trim();
  draft.priorities = String(data.get("priorities") || "");
  draft.portfolioWeight = Number(data.get("portfolioWeight"));
  draft.interviewCount = Number(data.get("interviewCount"));
  draft.minutes = Number(data.get("minutes"));
  draft.listed = data.has("listed");
  draft.materials.forEach((m, i) => (m.text = String(data.get("m" + i))));
}
function fromApproved(data) {
  const s = (key, n = 1200) =>
    typeof data[key] === "string" ? data[key].trim().slice(0, n) : "";
  const lines = (k) =>
    Array.isArray(data[k])
      ? data[k]
          .filter((t) => typeof t === "string" && t.trim())
          .slice(0, 6)
          .map((x) => x.trim().slice(0, 500))
      : [];
  const criteria = lines("decision_criteria"),
    constraints = lines("constraints");
  if (
    !s("task") ||
    !s("goal") ||
    !s("deliverable") ||
    !criteria.length ||
    !constraints.length
  )
    throw Error(
      "필수 업무·목표·판단 기준·제약·제출물을 담은 승인 JSON을 선택하세요.",
    );
  const questions = data.quest_questions ?? [];
  if (
    !Array.isArray(questions) ||
    questions.length > 6 ||
    questions.some(
      (q) =>
        !q ||
        typeof q.prompt !== "string" ||
        q.prompt.length > 800 ||
        !Array.isArray(q.options) ||
        q.options.length !== 3 ||
        q.options.some(
          (o) => typeof o !== "string" || !o.trim() || o.length > 400,
        ) ||
        new Set(q.options).size !== 3 ||
        !Number.isInteger(q.correct) ||
        q.correct < 0 ||
        q.correct > 2 ||
        typeof q.explanation !== "string" ||
        !q.explanation.trim() ||
        q.explanation.length > 1000,
    )
  )
    throw Error("승인 파일에 담긴 문항·정답·해설을 다시 확인하세요.");
  const k = "marketing";
  return {
    kind: k,
    title: s("task", 140),
    org: "우리 팀",
    role: s("role", 60) || "프로젝트 기획",
    minutes: 15,
    brief: [s("company_context"), s("goal")]
      .filter(Boolean)
      .join("\n")
      .slice(0, 2400),
    writing: s("deliverable"),
    criteria: [...new Set([...criteria, ...lines("work_style_signals")])].slice(
      0,
      6,
    ),
    materials: [
      { label: "업무 목표", text: s("goal") },
      {
        label: "회의에서 정한 제약",
        text: constraints.join("\n").slice(0, 2500),
      },
    ],
    questions,
  };
}
function questView(id, data) {
  const q = data.quest;
  const limits = writtenLimits(q.criteria, q.questions.length * 10);
  return (
    header(data.practice ? q.org + " · 연습 과제" : q.org, q.title, q.brief) +
    '<div class="columns"><div class="stack"><section class="panel"><div class="row"><h2>업무 자료</h2>' +
    tag(kind(q.kind), q.kind === "team") +
    "</div>" +
    q.materials
      .map(
        (m) =>
          '<div class="doc"><b>' +
          esc(m.label) +
          '</b><p class="copy">' +
          esc(m.text) +
          "</p></div>",
      )
      .join("") +
    '</section><section class="panel"><h2>평가 기준</h2>' +
    list(
      q.criteria.map((c, i) => criterionLabel(c) + " · " + limits[i] + "점"),
    ) +
    '</section></div><aside class="panel sticky"><h2>응시 안내</h2><div class="doc"><b>' +
    esc(q.role) +
    "</b><p>예상 " +
    q.minutes +
    "분 · " +
    (q.questions.length ? "선택형 " + q.questions.length + "문항 · " : "") +
    "서술형 1문항</p></div><p>" +
    esc(q.writing) +
    '</p><div class="actions">' +
    (session.workspace === "company"
      ? A("company", "내 퀘스트로 돌아가기")
      : data.existing
        ? A("answer/" + data.existing, "내 제출 결과")
        : A("apply/" + id, "퀘스트 응시하기")) +
    "</div></aside></div>"
  );
}
function apply(q, practice) {
  const consentLabel = practice
    ? "연습 답안 채점과 결과 저장에 동의합니다 (필수)"
    : "채용 평가와 면접 준비를 위한 자료 전달에 동의합니다 (필수)";
  const consentDetails = practice
    ? "이 연습 과제의 답안과 결과는 이 브라우저의 제출 기록에 연결됩니다. 기업 담당자에게 자료가 전달되지 않습니다."
    : "응시 이름 또는 별칭, 퀘스트 답안과 점수·평가 근거, 입력한 포트폴리오가 " +
      esc(q.org) +
      "의 채용 담당자에게 전달됩니다. 면접 대상자로 선정되면 답안과 포트폴리오를 바탕으로 정리한 강점, 확인할 점과 추천 질문이 면접 리포트에 포함됩니다.";
  return (
    header(
      q.org,
      q.title,
      "AI 도구를 활용해 문제를 풀고, 판단의 근거를 답안에 적어 주세요.",
    ) +
    '<div class="columns"><form id="apply" class="panel form"><h2>답안 작성</h2>' +
    field("alias", "응시 이름 또는 별칭", "", 36) +
    q.questions
      .map(
        (v, i) =>
          "<fieldset><legend>" +
          String(i + 1) +
          ". " +
          esc(v.prompt) +
          "</legend>" +
          v.options
            .map(
              (o, j) =>
                '<label class="opt"><input required type="radio" name="pick' +
                i +
                '" value="' +
                j +
                '">' +
                esc(o) +
                "</label>",
            )
            .join("") +
          "</fieldset>",
      )
      .join("") +
    field("writing", q.writing, "", 4000, true) +
    field("contribution", "이 과제에서 내가 맡은 역할", "", 250) +
    '<label class="field">함께 제출할 포트폴리오 경험 ' +
    (q.portfolioWeight
      ? "(필수 · 종합 점수의 " + q.portfolioWeight + "%)"
      : "(선택)") +
    "<textarea " +
    (q.portfolioWeight ? "required" : "") +
    ' name="portfolioText" maxlength="8000" placeholder="관련 프로젝트에서 맡았던 일과 결과를 적거나 포트폴리오의 일부를 붙여 넣으세요."></textarea></label><label class="field">파일에서 가져오기<input type="file" id="portfolio-file" accept=".txt,.md,text/plain,text/markdown" aria-describedby="file-hint"></label><p class="subtle" id="file-hint">TXT·MD 파일 한 개, 최대 32KB·8,000자. 가져온 내용은 제출 전에 수정할 수 있어요.</p>' +
    '<p class="subtle">제출물과 피드백은 내 포트폴리오에서 다시 볼 수 있습니다. ' +
    identity() +
    '</p><fieldset><legend>제출 전 확인</legend><p id="consent-details">' +
    consentDetails +
    '</p><label class="opt"><input type="checkbox" name="submissionConsent" required autocomplete="off" aria-describedby="consent-details">' +
    consentLabel +
    '</label></fieldset><div data-error></div><button class="primary">동의하고 답안 제출</button></form><aside class="panel sticky"><h2>참고 자료</h2>' +
    q.materials
      .map(
        (m) =>
          '<div class="doc"><b>' +
          esc(m.label) +
          '</b><p class="copy">' +
          esc(m.text) +
          "</p></div>",
      )
      .join("") +
    "</aside></div>"
  );
}
function results(id, r) {
  const sorted = r.rows
    .slice()
    .sort(
      (a, b) => (b.review?.total ?? b.score) - (a.review?.total ?? a.score),
    );
  return (
    header("기업 · 지원자 결과", r.quest.title, r.quest.org) +
    '<section class="panel demo-report"><h2>면접 대상 ' +
    r.shortlist.length +
    "명 / 예정 " +
    r.interviewCount +
    "명</h2><p>평가가 끝난 지원자의 최종 점수순입니다. 동점은 먼저 제출한 순서로 표시합니다.</p>" +
    (r.shortlist.length
      ? r.shortlist
          .map((key, i) => {
            const v = r.rows.find((row) => row.id === key);
            return (
              '<div class="doc row"><strong>' +
              (i + 1) +
              ". " +
              esc(v.alias) +
              " · " +
              v.review.total +
              "점</strong>" +
              A("interview/" + v.id, "면접 리포트 열기", true) +
              "</div>"
            );
          })
          .join("")
      : empty(
          "아래에서 답안을 검토하고 최종 점수를 저장하면 면접 대상자가 표시됩니다.",
        )) +
    "</section>" +
    '<div class="panel"><div class="row"><h2>응시 링크</h2><button type="button" class="btn secondary" data-act="copy">링크 복사</button></div><input id="share" readonly aria-label="응시 링크" value="' +
    esc(location.origin + "/#quest/" + id) +
    '"></div><section class="panel" style="margin-top:18px"><div class="row"><h2>지원자 ' +
    r.rows.length +
    '명</h2><button class="btn secondary" data-act="refresh">새로고침</button></div>' +
    (sorted.length
      ? '<div class="table"><table><thead><tr><th>응시자</th>' +
        (r.max ? "<th>선택형 점수</th>" : "") +
        "<th>최종 점수</th><th>제출일</th><th>답안</th></tr></thead><tbody>" +
        sorted
          .map(
            (v) =>
              "<tr><td>" +
              esc(v.alias) +
              "</td>" +
              (r.max ? "<td>" + v.score + " / " + r.max + "</td>" : "") +
              "<td>" +
              (v.review ? v.review.total + " / 100" : tag("검토 대기", true)) +
              "</td><td>" +
              days(v.created) +
              '</td><td><a href="#answer/' +
              v.id +
              '">검토하기</a></td></tr>',
          )
          .join("") +
        "</tbody></table></div>"
      : empty(
          "첫 답안을 기다리고 있습니다. 위 응시 링크를 지원자에게 전달하세요.",
        )) +
    '</section><div class="actions">' +
    A("company", "내 퀘스트 목록", true) +
    A("quest/" + id, "응시 화면 보기", true) +
    "</div>"
  );
}
function scoreBreakdown(r) {
  if (!r.portfolioWeight || !r.review) return "";
  return (
    '<div class="note">퀘스트 ' +
    r.review.questScore +
    "점 × " +
    (100 - r.portfolioWeight) +
    "% + 포트폴리오 " +
    r.review.portfolioScore +
    "점 × " +
    r.portfolioWeight +
    '%</div><p class="copy">' +
    esc(r.review.portfolioFeedback || "") +
    "</p>"
  );
}
function interviewReport(r) {
  const insight = r.analysis;
  const limits = writtenLimits(r.criteria, r.max);
  const question =
    insight?.question ||
    (r.portfolioText
      ? "포트폴리오에서 이번 제안과 비슷한 결정을 내렸던 경험을 골라 주세요. 어떤 자료를 보고 직접 판단하셨나요?"
      : "답안에 제안한 계획을 실행한다면 무엇을 먼저 측정하고, 어떤 결과가 나오면 계획을 바꾸시겠어요?");
  return (
    header(
      "기업 · 면접 리포트",
      r.alias + "님 면접 준비",
      r.org + " · " + r.title,
    ) +
    '<section class="interview-question"><h2>' +
    (insight ? "추천 면접 질문" : "면접 시작 질문") +
    "</h2><p>" +
    esc(question) +
    "</p></section>" +
    '<div class="columns"><div class="stack"><section class="panel"><h2>면접 메모</h2>' +
    (r.priorities
      ? '<div class="doc"><b>기업이 중점적으로 보는 역량</b><p>' +
        esc(r.priorities) +
        "</p></div>"
      : "") +
    (insight
      ? "<h3>AI 분석</h3>" +
        [
          ["강점", insight.strength],
          ["확인할 점", insight.gap],
        ]
          .map(
            ([k, v]) =>
              '<div class="doc"><b>' + k + "</b><p>" + esc(v) + "</p></div>",
          )
          .join("")
      : "<h3>" +
        (r.review.source === "ai" ? "AI 평가 근거" : "평가자가 확인한 근거") +
        "</h3><p>" +
        esc(r.review.feedback) +
        "</p>" +
        (session.ai
          ? '<button class="btn" data-act="interview-ai">답안과 포트폴리오로 AI 분석 생성</button>'
          : "")) +
    '<div data-error></div></section><section class="panel"><h2>면접 중 참고할 원문</h2><div class="doc"><b>퀘스트 답안</b><p class="copy">' +
    esc(r.writing) +
    '</p></div><div class="doc"><b>지원자가 제출한 포트폴리오</b><p class="copy">' +
    esc(r.portfolioText || "제출된 포트폴리오가 없습니다.") +
    '</p></div></section></div><aside class="panel"><h2>최종 점수</h2><strong class="score">' +
    r.review.total +
    " / 100</strong>" +
    scoreBreakdown(r) +
    '<ul class="rubric-list">' +
    r.criteria
      .map((c, i) => {
        const [name, ...detail] = criterionLabel(c).split(" · ");
        return (
          "<li><div><strong>" +
          esc(name) +
          "</strong><span>" +
          r.review.points[i] +
          " / " +
          limits[i] +
          "점</span></div>" +
          (detail.length ? "<p>" + esc(detail.join(" · ")) + "</p>" : "") +
          "</li>"
        );
      })
      .join("") +
    "</ul>" +
    (r.max
      ? '<p class="subtle">선택형 ' + r.score + " / " + r.max + "점 포함</p>"
      : "") +
    '</aside></div><div class="actions">' +
    A("results/" + r.quest, "지원자 목록", true) +
    "</div>"
  );
}
function report(r) {
  const limits = writtenLimits(r.criteria, r.max);
  return (
    header(
      r.owner ? "기업 · 답안 검토" : "내 포트폴리오",
      r.title,
      r.org + " · " + r.alias,
    ) +
    '<div class="columns"><div class="stack"><section class="panel"><h2>제출한 작업</h2><div class="doc"><b>맡은 역할</b><p>' +
    esc(r.contribution) +
    '</p></div><div class="doc"><b>제안과 판단 근거</b><p class="copy">' +
    esc(r.writing) +
    "</p></div><div class=doc><b>포트폴리오</b><p class=copy>" +
    esc(r.portfolioText || "제출된 자료 없음") +
    "</p></div></section>" +
    (r.details.length
      ? '<section class="panel"><h2>선택형 채점 근거</h2>' +
        r.details
          .map(
            (d) =>
              '<div class="reviewline">' +
              tag(d.correct ? "충족" : "미충족", d.correct) +
              "<p><b>" +
              esc(d.prompt) +
              "</b></p><p>내 선택 · " +
              esc(d.chosen) +
              "</p><p>" +
              esc(d.explanation) +
              "</p></div>",
          )
          .join("") +
        "</section>"
      : "") +
    '</div><aside class="stack"><section class="panel"><h2>평가 결과</h2><div class="score">' +
    (r.review
      ? r.review.total + " / 100"
      : r.max
        ? r.score + " / " + r.max
        : r.practice
          ? "제출 완료"
          : "검토 대기") +
    "</div><p>" +
    (r.review
      ? "서술형 검토 완료"
      : r.max
        ? r.practice
          ? "연습 과제 · 선택형 자동 채점 결과입니다. 제출한 글은 아래 기준으로 점검해 보세요."
          : "선택형 자동 점수 · 서술형 검토 대기"
        : r.practice
          ? "연습 답안을 저장했습니다. 아래 평가 기준에 맞춰 제안을 점검해 보세요."
          : "담당자가 서술형 평가를 완료하면 점수가 표시됩니다.") +
    "</p>" +
    scoreBreakdown(r) +
    (r.practice && !r.max ? list(r.criteria.map(criterionLabel)) : "") +
    (r.review
      ? list(
          r.criteria.map(
            (c, i) =>
              criterionLabel(c) +
              " · " +
              r.review.points[i] +
              "/" +
              limits[i] +
              "점",
          ),
        ) +
        (r.review.feedback
          ? '<p class="copy">' + esc(r.review.feedback) + "</p>"
          : "")
      : "") +
    "</section>" +
    (r.owner
      ? '<form id="evaluate" class="panel form"><h2>서술형 검토</h2>' +
        (r.reference
          ? '<details><summary>기업 모범답안 보기</summary><p class="copy">' +
            esc(r.reference) +
            "</p></details>"
          : "") +
        limits
          .map(
            (n, i) =>
              '<label class="field">' +
              esc(criterionLabel(r.criteria[i])) +
              " (" +
              n +
              '점)<input type="number" required min="0" max="' +
              n +
              '" name="point' +
              i +
              '" value="' +
              (r.review?.points[i] ?? "") +
              '"></label>',
          )
          .join("") +
        (r.portfolioWeight
          ? '<label class="field">포트폴리오 점수 (100점)<input type="number" min="0" max="100" required name="portfolioScore" value="' +
            esc(r.review?.portfolioScore ?? "") +
            '"></label>' +
            field(
              "portfolioFeedback",
              "직무 관련성 · 본인 기여 · 성과 · 회고 근거",
              r.review?.portfolioFeedback ?? "",
              1800,
              true,
            )
          : "") +
        field(
          "feedback",
          "답안에서 확인한 근거와 피드백",
          r.review?.feedback ?? "",
          1800,
          true,
        ) +
        '<div data-error></div><button class="primary">점수·피드백 저장</button>' +
        (session.ai
          ? '<button type="button" class="btn secondary" data-act="ai-review">AI 평가 초안 받기</button>'
          : "") +
        "</form>"
      : "") +
    '</aside></div><div class="actions">' +
    (r.owner
      ? A("results/" + r.quest, "지원자 목록", true)
      : A("portfolio", "포트폴리오", true)) +
    "</div>"
  );
}
function portfolio(rows) {
  return (
    header(
      "개인 작업공간",
      "내 포트폴리오",
      "퀘스트에서 맡았던 역할, 직접 작성한 제안과 받은 피드백을 모았습니다.",
    ) +
    '<p class="note">' +
    identity() +
    '</p><div class="actions">' +
    A("candidate", "퀘스트 탐색", true) +
    '</div><div class="stack" style="margin-top:18px">' +
    (rows.length
      ? rows
          .map(
            (r) =>
              '<a class="job" href="#answer/' +
              r.id +
              '"><div class="row">' +
              tag(r.role) +
              '<span class="meta">' +
              days(r.created) +
              "</span></div><h3>" +
              esc(r.title) +
              "</h3><p>" +
              esc(r.org) +
              " · " +
              (r.review
                ? "최종 " + r.review.total + "점"
                : r.max
                  ? "선택형 " +
                    r.score +
                    " / " +
                    r.max +
                    (r.practice ? "점 · 연습 완료" : "점 · 서술형 검토 대기")
                  : r.practice
                    ? "연습 완료"
                    : "서술형 검토 대기") +
              "</p></a>",
          )
          .join("")
      : empty(
          "아직 제출한 작업이 없습니다. 퀘스트를 마치면 첫 결과가 여기에 기록됩니다.",
        )) +
    "</div>"
  );
}
function inquiry() {
  return (
    header(
      "기업 지원",
      "퀘스트 제작 문의",
      "맞춤 과제 설계나 사내 자료 가져오기에 도움이 필요한 내용을 남겨 주세요.",
    ) +
    '<form id="inquiry" class="panel form"><label class="field">회신 이메일<input required type="email" maxlength="160" name="contact"></label>' +
    field("message", "어떤 도움이 필요한가요?", "", 2000, true) +
    '<p class="subtle">회신에 사용할 업무용 이메일만 적어 주세요. 내부 문서 원문은 첨부하지 마세요.</p><div data-error></div><button class="primary">문의 접수</button></form>'
  );
}
document.querySelector(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  main.focus();
});
function drawNav() {
  const role = session.workspace;
  const nav = document.querySelector("#role-nav"),
    act = document.querySelector("#account");
  const entries =
    role === "company"
      ? [
          ["company", "내 퀘스트"],
          ["create", "퀘스트 제작"],
          ["guide", "자료 처리 안내"],
        ]
      : role === "candidate"
        ? [
            ["candidate", "퀘스트 탐색"],
            ["portfolio", "내 포트폴리오"],
          ]
        : [];
  nav.hidden = entries.length === 0;
  nav.innerHTML = entries
    .map(([key, label]) => '<a href="#' + key + '">' + label + "</a>")
    .join("");
  document.querySelector('footer a[href="#inquiry"]').hidden =
    role === "candidate";
  act.hidden = !role;
  act.textContent = "역할 선택으로";
  act.href = "#home";
  document.body.dataset.workspace = role || "public";
}
async function leave() {
  try {
    const r = await api("leave", {});
    for (const key of Object.keys(sessionStorage))
      if (key.startsWith("mq:")) sessionStorage.removeItem(key);
    location.replace(r.next);
  } catch (e) {
    formError(e);
  }
}
window.addEventListener("workspace-change", drawNav);
document.querySelector("#account").addEventListener("click", (e) => {
  if (session.signedIn || session.workspace) {
    e.preventDefault();
    leave();
  }
});
let currentSession;
let showOnFirstEntry;
async function render() {
  const ticket = ++epoch;
  let [view, id] = location.hash.slice(1).split("/");
  if (!view) view = "home";
  if (view === "team" || view === "marketing") {
    id = view === "marketing" ? "campaign" : view;
    view = "quest";
  }
  if (view === "quest" && id === "marketing") id = "campaign";
  if (["take", "student", "result"].includes(view)) view = "candidate";
  if (["review", "report", "employer"].includes(view)) view = "company";
  if (["analysis", "flow", "shared"].includes(view)) view = "guide";
  if (ticket > 1) {
    main.innerHTML = '<p role="status">불러오는 중…</p>';
  }
  try {
    session = await currentSession;
    if (ticket !== epoch) return;
    showOnFirstEntry ??= setupOnboarding(session);
    const required = [
      "company",
      "create",
      "inquiry",
      "results",
      "interview",
    ].includes(view)
      ? "company"
      : ["candidate", "portfolio", "apply"].includes(view)
        ? "candidate"
        : "";
    if (required && session.workspace && required !== session.workspace) {
      main.innerHTML =
        header(
          "이용 중인 작업공간",
          "상단의 ‘역할 선택으로’를 눌러 작업공간을 변경하세요.",
        ) + A(session.workspace, "내 작업공간으로 돌아가기");
      drawNav();
      return;
    }
    if (required && !session.workspace) {
      await api("enter", { role: required });
      session.workspace = required;
    }
    drawNav();
    let html;
    if (view === "home" || view === "intro" || view === "welcome")
      html = landing(session.workspace);
    else {
      session = await currentSession;
      if (view === "candidate") html = catalog(await api("catalog"));
      else if (view === "example")
        html =
          interviewExample() + A(session.workspace || "home", "돌아가기", true);
      else if (view === "interview")
        html = interviewReport(
          await api("interview/" + encodeURIComponent(id), {}),
        );
      else if (view === "company") html = dashboard(await api("own"));
      else if (view === "create") {
        draft ??= readScratch("editor");
        if (!draft || draft.kind === "team")
          draft = await api("template/campaign");
        html = editor();
      } else if (view === "guide") html = guide();
      else if (view === "inquiry") html = inquiry();
      else if (view === "portfolio") html = portfolio(await api("portfolio"));
      else if (view === "quest" || view === "apply") {
        const data = await api("quest/" + encodeURIComponent(id));
        if (ticket !== epoch) return;
        activeQuest = data.quest;
        if (view === "apply" && data.existing) {
          location.replace("#answer/" + data.existing);
          return;
        }
        html =
          view === "quest"
            ? questView(id, data)
            : apply(data.quest, data.practice);
      } else if (view === "results")
        html = results(id, await api("results/" + encodeURIComponent(id)));
      else if (view === "answer") {
        const r = await api("answer/" + encodeURIComponent(id));
        if (ticket !== epoch) return;
        activeReport = r;
        html = report(r);
      } else
        html =
          header("페이지 안내", "요청한 화면을 찾을 수 없습니다.") +
          A("home", "홈으로");
    }
    if (ticket !== epoch) return;
    main.innerHTML = html;
    if (view === "interview") {
      const generate = main.querySelector('[data-act="interview-ai"]');
      if (generate) generate.click();
    }
    if (view === "apply") {
      const previous = readScratch("reply:" + id);
      if (previous) {
        for (const [name, value] of Object.entries(previous)) {
          const control = main.querySelector("#apply").elements.namedItem(name);
          if (
            control &&
            control.type !== "file" &&
            name !== "submissionConsent"
          )
            control.value = value;
        }
      }
    }
    document.title =
      (main.querySelector("h1")?.textContent ?? "실무 퀘스트") + " · Fast Cast";
    document.querySelectorAll(".nav nav a").forEach((a) => {
      if (a.hash === "#" + view) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
    if (ticket > 1) main.focus({ preventScroll: true });
    if (["company", "candidate", "apply", "create"].includes(view))
      showOnFirstEntry(session.workspace);
  } catch (e) {
    if (ticket === epoch) {
      main.innerHTML =
        header("페이지 안내", e.message) +
        '<button class="btn" data-act="refresh">다시 시도</button> ' +
        A("home", "홈", true);
    }
  }
}
function loadSession() {
  return api("session").catch((e) => {
    currentSession = null;
    throw e;
  });
}
async function run(fn) {
  if (busy) return;
  busy = true;
  const btns = [...main.querySelectorAll("button")];
  btns.forEach((b) => (b.disabled = true));
  try {
    await fn();
  } catch (e) {
    formError(e);
  } finally {
    busy = false;
    btns.forEach((b) => (b.disabled = false));
  }
}
function readScratch(key) {
  try {
    return JSON.parse(sessionStorage.getItem("mq:" + key) || "null");
  } catch (e) {
    console.warn("임시 저장본 열기 실패", e.name);
    return null;
  }
}
function writeScratch(key, data) {
  try {
    if (data === null) sessionStorage.removeItem("mq:" + key);
    else sessionStorage.setItem("mq:" + key, JSON.stringify(data));
  } catch (e) {
    console.warn("임시 저장 실패", e.name);
    toast("이 브라우저는 임시 저장을 제한합니다.");
  }
}
main.addEventListener("input", (e) => {
  if (e.target.form?.id === "editor") {
    syncDraft();
    writeScratch("editor", draft);
  }
  if (e.target.form?.id === "apply") {
    const fields = new FormData(e.target.form);
    fields.delete("submissionConsent");
    writeScratch(
      "reply:" + location.hash.split("/")[1],
      Object.fromEntries(fields),
    );
  }
});
main.addEventListener("change", (e) => {
  if (e.target.id === "portfolio-file" && e.target.files[0]) {
    const f = e.target.files[0],
      target = e.target.form.elements.portfolioText;
    run(async () => {
      if (!/\.(txt|md)$/i.test(f.name) || f.size > 32000)
        throw Error("32KB 이하의 TXT 또는 MD 파일을 선택하세요.");
      const value = await f.text();
      if (value.length > 8000) throw Error("8,000자 이하의 파일을 선택하세요.");
      target.value = value;
      target.dispatchEvent(new Event("input", { bubbles: true }));
      toast("포트폴리오 내용을 가져왔습니다.");
    });
    return;
  }
  if (e.target.id !== "import" || !e.target.files[0]) return;
  const file = e.target.files[0];
  run(async () => {
    if (file.size > 24000)
      throw Error("24KB 이하의 승인 JSON만 가져올 수 있습니다.");
    let data;
    try {
      data = JSON.parse((await file.text()).replace(/^\uFEFF/, ""));
    } catch {
      throw Error("JSON 파일을 읽을 수 없습니다.");
    }
    const imported = fromApproved(data);
    if (draft) {
      imported.portfolioWeight = draft.portfolioWeight;
      imported.interviewCount = draft.interviewCount;
      imported.listed = draft.listed;
      if (draft.title === imported.title) {
        imported.org = draft.org;
        imported.minutes = draft.minutes;
        imported.priorities = draft.priorities;
        imported.reference = draft.reference;
      }
    }
    draft = imported;
    writeScratch("editor", draft);
    requestId = crypto.randomUUID();
    await render();
    toast("승인 자료로 과제 초안을 구성했습니다.");
  });
});
main.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const a = b.dataset.act;
  if (b.dataset.remove === undefined && !b.dataset.act && !b.dataset.template)
    return;
  run(async () => {
    if (b.dataset.template) {
      draft = await api("template/" + b.dataset.template);
      writeScratch("editor", draft);
      requestId = crypto.randomUUID();
      await render();
    }
    if (a === "refresh") {
      currentSession ??= loadSession();
      await render();
    }
    if (a === "copy") {
      const field = document.querySelector("#share");
      try {
        await navigator.clipboard.writeText(field.value);
        toast("응시 링크를 복사했습니다.");
      } catch {
        field.focus();
        field.select();
        toast("선택한 링크를 복사하세요.");
      }
    }
    if (a === "add-question" || b.dataset.remove !== undefined) {
      syncDraft();
      if (a === "add-question") {
        if (draft.questions.length >= 6) return;
        draft.questions.push({
          prompt: "",
          options: ["", "", ""],
          correct: 0,
          explanation: "",
        });
      } else draft.questions.splice(Number(b.dataset.remove), 1);
      writeScratch("editor", draft);
      await render();
      const details = main.querySelector("#questions");
      details.open = true;
      details.scrollIntoView({ block: "center" });
    }
    if (a === "ai-draft") {
      syncDraft();
      draft = await api("ai-draft", { quest: draft });
      writeScratch("editor", draft);
      await render();
    }
    if (a === "interview-ai") {
      b.textContent = "AI가 면접 메모를 작성하는 중…";
      try {
        const key = location.hash.split("/")[1];
        const result = await api("interview/" + encodeURIComponent(key), {
          generate: true,
        });
        if (location.hash === "#interview/" + key)
          main.innerHTML = interviewReport(result);
      } finally {
        b.textContent = "AI 분석 다시 생성";
      }
    }
    if (a === "ai-review") {
      const r = await api("ai-review/" + activeReport.id, {});
      r.points.forEach(
        (n, i) => (main.querySelector('[name="point' + i + '"]').value = n),
      );
      if (activeReport.portfolioWeight) {
        main.querySelector('[name="portfolioScore"]').value = r.portfolioScore;
        main.querySelector('[name="portfolioFeedback"]').value =
          r.portfolioFeedback;
      }
      main.querySelector('[name="feedback"]').value = r.feedback;
      toast("초안을 검토한 뒤 저장하세요.");
    }
  });
});
main.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target,
    data = new FormData(form),
    id = location.hash.split("/")[1];
  run(async () => {
    if (form.id === "editor") {
      syncDraft();
      const r = await api("publish", {
        quest: draft,
        request: requestId,
        listed: draft.listed === true,
      });
      draft = null;
      writeScratch("editor", null);
      requestId = crypto.randomUUID();
      location.hash = "results/" + r.id;
    }
    if (form.id === "apply") {
      const r = await api("submit/" + id, {
        alias: data.get("alias"),
        portfolioText: data.get("portfolioText"),
        submissionConsent: data.has("submissionConsent"),
        writing: data.get("writing"),
        contribution: data.get("contribution"),
        picks: activeQuest.questions.map((_, i) =>
          Number(data.get("pick" + i)),
        ),
      });
      if (r.notice) toast(r.notice);
      writeScratch("reply:" + id, null);
      location.hash = "answer/" + r.id;
    }
    if (form.id === "evaluate") {
      await api("evaluate/" + id, {
        points: activeReport.criteria.map((_, i) =>
          Number(data.get("point" + i)),
        ),
        portfolioScore: Number(data.get("portfolioScore")),
        portfolioFeedback: data.get("portfolioFeedback"),
        feedback: data.get("feedback"),
      });
      await render();
      toast("평가 결과를 저장했습니다.");
    }
    if (form.id === "inquiry") {
      const r = await api("inquiry", {
        contact: data.get("contact"),
        message: data.get("message"),
        request: requestId,
      });
      requestId = crypto.randomUUID();
      main.innerHTML =
        header("기업 지원", "문의가 접수되었습니다.", "접수 번호 " + r.id) +
        A("company", "기업 작업공간");
    }
  });
});
window.addEventListener("hashchange", () => {
  currentSession ??= loadSession();
  render();
});
currentSession = loadSession();
render();
