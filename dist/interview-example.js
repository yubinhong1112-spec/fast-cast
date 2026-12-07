// 발표용 가상 자료. 실제 지원자나 채용 결과를 포함하지 않는다.
const reports = [
  {
    alias: "서윤",
    score: 94,
    strength: "두 팀이 합의할 수 있는 실험과 승인 기준을 제시합니다.",
    observation:
      "브랜드팀에는 승인된 제품 메시지를 약속하고 성장팀에는 72시간 테스트 결과로 집행 규모를 정하자고 제안했습니다. 포트폴리오에서도 초안 합의 항목과 성과 검토 시점을 분리한 경험이 확인됩니다.",
    quest:
      "숏폼은 초반 반응을 검증하고 배너는 제품 상세 페이지 유입을 맡깁니다. 제작 170만 원, 숏폼 테스트 130만 원, 배너 100만 원, 후속 집행 200만 원으로 운용합니다. 출시 전 두 팀에 메시지와 72시간 점검 기준을 함께 승인받겠습니다.",
    portfolio:
      "뷰티 브랜드 출시 회고 3쪽. 콘텐츠 톤을 먼저 합의하고 소재별 저장·공유를 비교한 뒤 성과 검토 회의에서 추가 집행안을 제시했습니다.",
    gap: "초기 반응이 높고 구매 전환이 낮을 때 후속 예산을 어느 접점에 쓸지 제안이 더 필요합니다.",
    question:
      "숏폼의 저장·공유는 높지만 제품 상세 페이지에서 구매로 이어지지 않는다면, 어떤 데이터를 보고 무엇부터 바꾸시겠어요?",
  },
  {
    alias: "도현",
    score: 88,
    strength: "제품 신뢰를 우선하면서 숏폼을 검증 채널로 활용합니다.",
    observation:
      "브랜드 공식 채널을 캠페인의 중심으로 삼고, 숏폼에는 초반 제품 반응을 검증하는 역할을 부여했습니다. 포트폴리오에는 상세 페이지와 소재 메시지를 맞춘 경험이 담겨 있습니다.",
    quest:
      "공식 채널과 배너에서 핵심 사용법을 일관되게 보여주고, 짧은 시연 영상은 타깃 반응을 확인하는 데 씁니다. 제작 160만 원, 공식 채널과 배너 240만 원, 숏폼 100만 원, 조정 예산 100만 원으로 배분합니다.",
    portfolio:
      "생활용품 상세 페이지 개선 자료 2쪽. 고객 문의 상위 항목을 바탕으로 사용법 섹션과 광고 소재를 수정한 과정이 있습니다.",
    gap: "72시간에 결과를 공유하겠다는 계획은 있지만, 숏폼을 확대할 기준과 승인 담당자는 뚜렷하지 않습니다.",
    question:
      "브랜드팀의 메시지 요구를 유지하면서 숏폼 예산을 더 쓰려면 어떤 조건을 두 팀과 먼저 합의하시겠어요?",
  },
];

export function interviewExample() {
  return `<header class="head">
    <span class="crumb">기업 작업공간 · 리포트 예시</span>
    <h1>콘텐츠 마케팅·AE 면접 준비</h1>
    <p>모먼트랩의 신제품 론칭 과제에 응시한 가상 지원자 5명 중, 기업이 정한 면접 인원 2명의 리포트입니다. 이름을 눌러 각 지원자에게 물어볼 질문과 그 근거를 확인하세요.</p>
  </header>
  <div class="stack">
    <section class="panel">
      <h2>이번 면접에서 확인할 역량</h2>
      <p>예산과 일정 안에서 실행안을 만들고, 관점이 다른 클라이언트를 설득하며, 결과에 맞춰 계획을 조정할 수 있는지 확인합니다.</p>
    </section>
    <section class="panel">
      <div class="row"><h2>면접 대상자 2명</h2><span class="meta">퀘스트 점수순 · 가상 자료</span></div>
      ${reports
        .map(
          (r, i) => `<details class="reviewline"${i === 0 ? " open" : ""}>
        <summary>${i + 1}위 · ${r.alias} · ${r.score}점</summary>
        <div class="interview-question"><h3>추천 면접 질문</h3><p>${r.question}</p></div>
        <div class="doc"><h3>${r.strength}</h3><p>${r.observation}</p></div>
        <div class="doc"><b>퀘스트 답안 발췌</b><p>“${r.quest}”</p><small class="meta">서술형 ${r.score}/100</small></div>
        <div class="doc"><b>포트폴리오 근거</b><p>${r.portfolio}</p></div>
        <div class="doc"><b>면접에서 확인할 점</b><p>${r.gap}</p></div>
      </details>`,
        )
        .join("")}
    </section>

  </div>`;
}
