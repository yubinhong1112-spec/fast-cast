// 실제 지원 정보와 구분되도록 첫 화면의 데이터는 예시로 표시한다.
export function landing(role) {
  return `<div class="mq-landing">
    <section class="mq-hero" aria-labelledby="mq-intro">
      <div class="mq-story">
        <div class="mq-caption"><span class="mq-marker" aria-hidden="true"></span>스타트업·중소기업 채용</div>
        <h1 tabindex="-1" id="mq-intro">실무 퀘스트에서<br><em>면접 질문까지.</em></h1>
        <p>우리 회사의 업무를 과제로 내고 지원자의 판단을 확인하세요.<br class="mq-wide"> 답안과 포트폴리오를 함께 보면 면접에서 물어볼 질문이 보입니다.</p>
        <div class="mq-actions"><a class="mq-primary" href="/experience.html">회사 자료로 채용 체험</a>
          ${role === "company" ? '<a class="mq-primary" href="#company">내 퀘스트 관리</a>' : role === "candidate" ? '<a class="mq-primary" href="#candidate">응시할 퀘스트 찾기</a>' : '<a class="mq-primary" href="#company">기업으로 시작</a><a class="mq-secondary" href="#candidate">지원자로 시작</a>'}
        </div>
      </div>
      <figure class="mq-stage" aria-label="신제품 론칭 캠페인을 기획하는 퀘스트와 면접에서 확인할 질문 예시">
        <div class="mq-ringfield" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
        <figcaption><span aria-hidden="true"></span>콘텐츠 마케팅 · AE</figcaption>
        <div class="mq-sheet">
          <div class="mq-sheethead"><span class="mq-doc" aria-hidden="true"></span>업무 브리프 <small>마케팅</small></div>
          <strong class="mq-sheettitle">신제품 론칭 캠페인</strong>
          <div class="mq-figurebody">
            <div class="mq-donut" aria-hidden="true"><span>600만 원</span></div>
            <ul class="mq-legend">
              <li><i></i>제출물<b>제안 메모</b></li>
              <li><i></i>출시 준비<b>14일</b></li>
              <li><i></i>초기 반응<b>72시간</b></li>
            </ul>
          </div>
        </div>
        <div class="mq-result">
          <div class="mq-resulticon" aria-hidden="true"></div>
          <div><span>면접 리포트 · 확인할 질문</span><strong>두 팀을 어떻게 설득하시겠어요?</strong></div>
        </div>
      </figure>
    </section>
    <section class="mq-explore" aria-labelledby="mq-explore-title">
      <div class="mq-sectiontitle"><h2 id="mq-explore-title">서비스 미리보기</h2></div>
      <div class="mq-examples">
        <a class="mq-example" href="#quest/campaign">
          <div class="mq-thumb mq-thumb-chart" aria-hidden="true"><div class="mq-chartbars"><i></i><i></i><i></i><i></i></div></div>
          <div class="mq-examplebody"><span>지원자용 · 콘텐츠 마케팅·AE · 20분</span><h3>신제품 론칭 캠페인 기획 및 클라이언트 설득</h3><p>지면·배너와 숏폼을 두고 의견이 갈린 팀에 실행안을 제안하세요.</p></div>
        </a>
        <a class="mq-example" href="#example">
          <div class="mq-thumb mq-thumb-report" aria-hidden="true"><div class="mq-paper"><i></i><i></i><i></i></div></div>
          <div class="mq-examplebody"><span>기업용 · 면접 리포트 예시</span><h3>면접에서 무엇을 물어볼까</h3><p>답안과 포트폴리오에서 찾은 근거가 어떤 면접 질문으로 이어지는지 살펴보세요.</p></div>
        </a>
      </div>
    </section>
    <section class="journey" aria-labelledby="journey-title"><div class="row"><h2 id="journey-title">채용 담당자의 이용 흐름</h2><a class="textlink" href="#guide">회사 자료 준비 방법</a></div><div class="journey-grid">
    <article><span>과제 설계</span><h3>우리 회사의 일로 퀘스트 만들기</h3><p>직무와 평가 기준을 정하고 지원자에게 응시 링크를 보냅니다. 지원자는 AI를 활용해도 좋습니다.</p></article>
    <article><span>면접 대상 검토</span><h3>인원에 맞춰 결과 살펴보기</h3><p>기업이 정한 면접 인원에 맞춰 퀘스트 점수가 높은 지원자의 수행 결과를 확인합니다.</p></article>
    <article><span>면접 준비</span><h3>리포트를 보며 질문하기</h3><p>퀘스트에서 내린 판단과 포트폴리오의 경험을 함께 보고, 더 들어보고 싶은 부분을 질문합니다.</p></article>
    </div></section>
  </div>`;
}
