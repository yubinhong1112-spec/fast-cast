import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
const origin = process.env.MARKUEST_TEST_ORIGIN || "http://127.0.0.1:8769";
function visitor() {
  const cookies = new Map();
  return async (path, data, expected = 200) => {
    const r = await fetch(origin + "/api/" + path, {
      headers: {
        cookie: [...cookies]
          .map(([key, value]) => key + "=" + value)
          .join("; "),
        ...(data ? { "Content-Type": "application/json", Origin: origin } : {}),
      },
      ...(data ? { method: "POST", body: JSON.stringify(data) } : {}),
    });
    for (const header of r.headers.getSetCookie()) {
      const pair = header.split(";")[0];
      const i = pair.indexOf("=");
      cookies.set(pair.slice(0, i), pair.slice(i + 1));
    }
    const j = await r.json();
    assert.equal(r.status, expected, JSON.stringify(j));
    return j;
  };
}
const owner = visitor(),
  a = visitor(),
  b = visitor();
await Promise.all([owner("session"), a("session"), b("session")]);
const template = await owner("template/team"),
  publish = { quest: template, request: randomUUID(), listed: false };
const { id } = await owner("publish", publish);
assert.equal((await owner("publish", publish)).id, id);
assert.equal((await a("quest/" + id)).quest.questions[0].correct, undefined);
assert.equal(
  (await a("catalog")).some((j) => j.id === id),
  false,
);
const response = {
  alias: "응시자 가",
  contribution: "인터뷰 설계",
  writing:
    "작성 이탈의 원인을 확인하고 참여 가능한 시간을 먼저 안내하겠습니다.",
  picks: template.questions.map((q) => q.correct),
};
await a("submit/" + id, response, 400);
await b("submit/" + id, { ...response, submissionConsent: false }, 400);
await a("submit/marketing", { ...response, submissionConsent: "true" }, 400);
assert.equal((await owner("results/" + id)).rows.length, 0);
assert.equal((await a("quest/marketing")).existing, undefined);
response.submissionConsent = true;
assert.ok((await a("submit/marketing", response)).id);
console.log("동의 누락·거부·잘못된 값 3건 차단, 연습 과제 동의 제출 1건 확인");
const [ra, rb] = await Promise.all([
  a("submit/" + id, response),
  b("submit/" + id, {
    ...response,
    alias: "응시자 나",
    picks: response.picks.map((n) => (n + 1) % 3),
  }),
]);
assert.notEqual(ra.id, rb.id);
assert.equal((await a("submit/" + id, response)).id, ra.id);
const { rows } = await owner("results/" + id);
assert.equal(rows.length, 2);
assert.deepEqual(
  rows.map((r) => r.score).sort((x, y) => x - y),
  [0, 30],
);
await b("answer/" + ra.id, null, 403);
await a("results/" + id, null, 403);
await b(
  "evaluate/" + ra.id,
  { points: [1, 1, 1], feedback: "다른 응시자" },
  403,
);
await owner("evaluate/" + ra.id, {
  points: [20, 20, 20],
  feedback: "시간 정보를 앞에 배치한 근거가 답안에 있습니다.",
});
assert.equal((await a("answer/" + ra.id)).review.total, 90);
assert.equal(
  (await a("portfolio")).some((r) => r.id === ra.id && r.review.total === 90),
  true,
);
const input = JSON.parse(
  await readFile(new URL("./dist/approved-team.json", import.meta.url), "utf8"),
);
const d = {
  ...template,
  org: "검증용 팀",
  title: input.task,
  brief: input.goal,
  writing: input.deliverable,
  criteria: input.decision_criteria,
  materials: [{ label: "자료 제약", text: input.constraints.join("\n") }],
  questions: input.quest_questions,
};
const c = await owner("publish", { quest: d, request: randomUUID() });
const cs = await a("submit/" + c.id, {
  ...response,
  picks: d.questions.map((q) => q.correct),
});
assert.equal((await a("answer/" + cs.id)).score, 10);
await owner("evaluate/" + cs.id, {
  points: [30, 30, 30],
  feedback: "기준별 예시 검토 완료",
});
assert.equal((await a("answer/" + cs.id)).review.total, 100);
console.log(
  "두 독립 응시 세션 확인, 30/30 및 0/30점, 검토 후 90/100점, 로컬 AI 선택형 10/10점·검토 후 100/100점. 중복 제출·권한 검사 완료.",
);

// 가입 전에도 역할별 안내의 진행 위치가 방문자별로 보존되어야 한다.
const firstVisit = visitor(),
  otherVisit = visitor();
assert.equal((await firstVisit("session")).onboarding, null);
await firstVisit("onboarding", { role: "company", step: 2, status: "active" });
assert.deepEqual((await firstVisit("session")).onboarding, {
  role: "company",
  step: 2,
  status: "active",
});
assert.equal((await otherVisit("session")).onboarding, null);
await firstVisit("onboarding", { role: "company", step: 4, status: "done" });
assert.equal((await firstVisit("session")).onboarding.status, "done");
await otherVisit(
  "onboarding",
  { role: "other", step: 1, status: "active" },
  400,
);
console.log("첫 방문·진행 복원·완료·방문자 분리 확인");

const campaignOwner = visitor(),
  campaignApplicant = visitor(),
  uninvited = visitor();
await Promise.all([
  campaignOwner("session"),
  campaignApplicant("session"),
  uninvited("session"),
]);
assert.deepEqual(
  (await campaignApplicant("catalog"))
    .filter((q) => q.practice)
    .map((q) => q.id),
  ["campaign"],
);
const campaign = await campaignOwner("template/campaign");
assert.equal(campaign.questions.length, 0);
assert.equal(campaign.criteria.length, 4);
assert.ok(campaign.reference.includes("600만 원"));
assert.equal(
  (await campaignApplicant("quest/campaign")).quest.reference,
  undefined,
);
const secret = "검증용 회사 평가 참고 문장";
const { id: campaignId } = await campaignOwner("publish", {
  request: randomUUID(),
  quest: { ...campaign, reference: secret, interviewCount: 1 },
});
assert.equal(
  (await campaignApplicant("quest/" + campaignId)).quest.reference,
  undefined,
);
const { id: submissionId } = await campaignApplicant("submit/" + campaignId, {
  ...response,
  writing: "두 팀의 우려를 확인하고 함께 승인받을 계획을 제안합니다.",
  portfolioText: "제품 출시 프로젝트에서 소재별 구매 전환을 비교했습니다.",
  picks: [],
});
assert.equal((await campaignOwner("answer/" + submissionId)).reference, secret);
assert.equal(
  (await campaignApplicant("answer/" + submissionId)).reference,
  undefined,
);
await uninvited("answer/" + submissionId, null, 403);
await campaignOwner("evaluate/" + submissionId, {
  points: [23, 22, 21, 20],
  feedback: "예산과 실행안을 근거로 평가했습니다.",
});
assert.equal(
  (await campaignApplicant("answer/" + submissionId)).review.total,
  86,
);
console.log("AE 서술형 4기준·모범답안 비공개 3경로·기업 86점 평가 저장 검증");

const second = await uninvited("submit/" + campaignId, {
  ...response,
  picks: [],
});
await campaignOwner("interview/" + second.id, {}, 403);
await campaignOwner("evaluate/" + second.id, {
  points: [20, 20, 20, 20],
  feedback: "두 팀의 요구를 정리했습니다.",
});
assert.deepEqual((await campaignOwner("results/" + campaignId)).shortlist, [
  submissionId,
]);
const interview = await campaignOwner("interview/" + submissionId, {});
assert.equal(interview.review.total, 86);
assert.ok(interview.portfolioText.includes("구매 전환"));
assert.equal(interview.analysis, null);
await campaignOwner("interview/" + second.id, {}, 403);
await campaignOwner("evaluate/" + second.id, {
  points: [23, 23, 23, 23],
  feedback: "재검토에서 추가 근거를 확인했습니다.",
});
assert.deepEqual((await campaignOwner("results/" + campaignId)).shortlist, [
  second.id,
]);
await campaignOwner("interview/" + submissionId, {}, 403);
console.log(
  "면접 정원 1명 · 평가 전과 정원 밖 리포트 제한 · 재평가 순위, 제출한 포트폴리오 연결 확인",
);

// 점수 비중은 모집마다 저장하고, 기존 모집의 계산은 유지한다.
const weighted = await campaignOwner("publish", {
  request: randomUUID(),
  quest: { ...campaign, portfolioWeight: 30, interviewCount: 1 },
});
await campaignApplicant(
  "submit/" + weighted.id,
  { ...response, picks: [] },
  400,
);
const weightedAnswer = await campaignApplicant("submit/" + weighted.id, {
  ...response,
  picks: [],
  portfolioText: "전환율을 비교한 마케팅 실험을 직접 설계했습니다.",
});
const weightedSecond = await uninvited("submit/" + weighted.id, {
  ...response,
  picks: [],
  portfolioText: "광고 소재를 검토하고 결과를 공유했습니다.",
});
const evalData = {
  points: [20, 20, 20, 20],
  feedback: "제안의 근거를 확인했습니다.",
  portfolioFeedback: "소재 실험 경험을 확인했습니다.",
};
await campaignOwner(
  "evaluate/" + weightedAnswer.id,
  { ...evalData, portfolioScore: 101 },
  400,
);
await campaignOwner("evaluate/" + weightedAnswer.id, {
  ...evalData,
  portfolioScore: 95,
});
await campaignOwner("evaluate/" + weightedSecond.id, {
  ...evalData,
  points: [23, 23, 23, 23],
  portfolioScore: 25,
});
assert.equal(
  (await campaignApplicant("answer/" + weightedAnswer.id)).review.total,
  85,
);
assert.deepEqual((await campaignOwner("results/" + weighted.id)).shortlist, [
  weightedAnswer.id,
]);
assert.equal(
  (await campaignOwner("interview/" + weightedAnswer.id, {})).review
    .portfolioScore,
  95,
);
console.log("퀘스트·포트폴리오 70/30 합산 및 순위 역전, 미제출·범위 검사 확인");
