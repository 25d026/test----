// 20문항 Likert(5점) 검사: 각 문항은 축(axis)에 가중치로 점수를 추가
// 선택지: 4(매우 그렇다), 3(그렇다), 2(보통이다), 1(그렇지 않다), 0(매우 그렇지 않다)
const questions = [
  {text:'새로운 문제를 풀 때 계획을 세우고 차근차근 푸는 편이다.', axis:'J', reverse:false},
  {text:'혼자 공부하는 것이 더 효율적이라고 느낀다.', axis:'I', reverse:false},
  {text:'세부사항을 꼼꼼히 챙기는 편이다.', axis:'S', reverse:false},
  {text:'상상하거나 창의적인 아이디어를 떠올리는 것을 좋아한다.', axis:'N', reverse:false},
  {text:'시험 준비 시 감정보다 사실과 논리를 더 신뢰한다.', axis:'T', reverse:false},
  {text:'학습에서 타인의 감정이나 관계를 중요하게 생각한다.', axis:'F', reverse:false},
  {text:'정해진 규칙과 루틴을 따르는 것을 선호한다.', axis:'J', reverse:false},
  {text:'새로운 정보를 접하면 즉시 적용해보는 편이다.', axis:'P', reverse:false},
  {text:'토론이나 그룹 활동에서 에너지를 얻는다.', axis:'E', reverse:false},
  {text:'원리 이해가 암기보다 더 중요하다고 느낀다.', axis:'N', reverse:false},
  {text:'긴 시간 집중해서 공부하는 것을 선호한다.', axis:'J', reverse:false},
  {text:'시각적 자료(그림,도표)가 학습에 도움이 된다.', axis:'S', reverse:false},
  {text:'아이디어를 글이나 말로 정리해 전달하는 걸 좋아한다.', axis:'N', reverse:false},
  {text:'혼자 깊게 파고들어 공부하는 것을 선호한다.', axis:'I', reverse:false},
  {text:'실습과 체험 중심의 활동에서 흥미를 느낀다.', axis:'P', reverse:false},
  {text:'데이터나 사실을 검증하는 습관이 있다.', axis:'T', reverse:false},
  {text:'다른 사람들과 함께 공부할 때 더 오래 집중한다.', axis:'E', reverse:false},
  {text:'계획이 변하면 유연하게 적응하는 편이다.', axis:'P', reverse:false},
  {text:'작은 디테일을 놓치지 않고 체크하는 편이다.', axis:'S', reverse:false},
  {text:'학습 목표를 세우고 이를 작은 단계로 나누어 실행한다.', axis:'J', reverse:false}
];

// 축 초기화: we'll track sums for I/E, S/N, T/F, J/P
const axes = ['I','E','S','N','T','F','J','P'];

const questionsEl = document.getElementById('questions');
const resultEl = document.getElementById('result');
const resultText = document.getElementById('resultText');
const adviceEl = document.getElementById('advice');

function renderQuestions(){
  questionsEl.innerHTML = '';
  questions.forEach((q, idx) =>{
    const div = document.createElement('div');
    div.className = 'question';
    div.innerHTML = `
      <div class="qtext">${idx+1}. ${q.text}</div>
      <div class="options">
        <label class="option" data-idx="${idx}" data-value="4"><input type="radio" name="q${idx}" value="4"> 매우 그렇다</label>
        <label class="option" data-idx="${idx}" data-value="3"><input type="radio" name="q${idx}" value="3"> 그렇다</label>
        <label class="option" data-idx="${idx}" data-value="2"><input type="radio" name="q${idx}" value="2"> 보통이다</label>
        <label class="option" data-idx="${idx}" data-value="1"><input type="radio" name="q${idx}" value="1"> 그렇지 않다</label>
        <label class="option" data-idx="${idx}" data-value="0"><input type="radio" name="q${idx}" value="0"> 매우 그렇지 않다</label>
      </div>
    `;
    questionsEl.appendChild(div);
  });
  attachOptionListeners();
}

function attachOptionListeners(){
  document.querySelectorAll('.option').forEach(el=>{
    el.addEventListener('click', ()=>{
  const idx = el.dataset.idx;
  const value = el.dataset.value;
      // 선택 스타일 처리
  document.querySelectorAll(`.option[data-idx="${idx}"]`).forEach(o=>o.classList.remove('selected'));
  el.classList.add('selected');
  // 체크박스 value 설정
  const input = el.querySelector('input');
  input.checked = true;
  input.value = value;
    });
  });
}

function calculateResult(){
  // 축 점수 초기화 (I/E, S/N, T/F, J/P) - we'll store numeric sums for each axis pair
  const scores = {I:0, E:0, S:0, N:0, T:0, F:0, J:0, P:0};
  let answered = 0;
  questions.forEach((q, idx)=>{
    const sel = document.querySelector(`input[name=q${idx}]:checked`);
    if(sel){
  answered++;
  let val = parseInt(sel.value,10); // 0..4
  // reverse 문항이면 역코딩 (5점 척도 기준)
  if(q.reverse) val = 4 - val;
      // 해당 축에 더하기 (축이 I/E 등 분류에 따라 더할 축 결정)
      // 간단한 규칙: I/E는 'I' 축에, S/N은 해당 축에, T/F는 해당 축에, J/P는 J 또는 P에 할당
      // 설계상 질문의 axis는 특정 편향을 의미하므로 같은 축 이름으로 가중치 추가
      const axis = q.axis;
      // 일부 질문에서 'P' 또는 'E' 등 보조 축을 사용했으므로 axis가 단일 문자일 것임
      if(scores.hasOwnProperty(axis)) scores[axis] += val;
    }
  });
  return {scores, answered};
}

function mapToType(scores){
  // 4문자 유형 생성: 각 쌍의 합을 비교
  const ie = (scores.I || 0) >= (scores.E || 0) ? 'I' : 'E';
  const sn = (scores.N || 0) >= (scores.S || 0) ? 'N' : 'S';
  const tf = (scores.T || 0) >= (scores.F || 0) ? 'T' : 'F';
  const jp = (scores.J || 0) >= (scores.P || 0) ? 'J' : 'P';
  return `${ie}${sn}${tf}${jp}`;
}

function adviceForType(type){
  // 더 구체적인 반환: 설명, 강점, 약점, 4주 학습계획, 팁
  const detail = {
    'INTJ':{
      title:'전략가형 (INTJ) - 계획적·분석적',
      desc:'장기 목표 설정과 체계적 계획에 강하며, 개념화와 추상화로 빠르게 핵심을 파악합니다.',
      strengths:'전략적 사고, 문제 구조화, 지속적 목표 추구',
      weaknesses:'세부 관리 미흡, 감정적 측면 간과',
      plan:['1주차: 전체 커리큘럼 설계 및 핵심 개념 정리','2주차: 세부 단원별 문제풀이와 요약','3주차: 약점 보완 및 심화 연습','4주차: 모의고사 및 오답분석으로 마무리'],
      tips:['주간/월간 체크리스트 작성','요약 노트로 개념 연결','타임박스로 세부 연습 배정']
    },
    'INTP':{
      title:'분석가형 (INTP) - 탐구적·논리적',
      desc:'원리 이해와 논리적 분석을 통해 학습합니다. 문제의 뿌리를 파고드는 것을 즐깁니다.',
      strengths:'원리 이해, 비판적 사고, 창의적 해결',
      weaknesses:'일관된 루틴 부족, 세부 마감 관리 어려움',
      plan:['1주차: 핵심 원리 노트 작성','2주차: 문제풀이로 적용','3주차: 토론/설명으로 지식 정교화','4주차: 복습 및 적용 문제 풀기'],
      tips:['프로젝트 기반 학습 도입','설명하기(teach-back)로 이해 점검','작은 마감일 설정으로 계속 진행']
    },
    'INFJ':{
      title:'옹호자형 (INFJ) - 통찰적·이해 중심',
      desc:'의미와 목적을 중시하며 학습을 가치와 연결할 때 몰입도가 높아집니다.',
      strengths:'통합적 이해, 동기 유지, 계획성',
      weaknesses:'완벽주의, 과도한 자기검열',
      plan:['1주차: 학습 목적 정립 및 큰 그림 구성','2주차: 핵심 개념 심화','3주차: 스터디 파트너와 토론','4주차: 실전 점검 및 정리'],
      tips:['목표와 가치를 연결한 노트 작성','작은 성취로 동기 유지','정해진 복습 루틴 만들기']
    },
    'INFP':{
      title:'중재자형 (INFP) - 창의적·내향적',
      desc:'관심 기반 학습에서 큰 힘을 발휘하며, 자발적인 프로젝트가 효과적입니다.',
      strengths:'창의성, 독창적 관점, 자기주도성',
      weaknesses:'일관성 부족, 구조화 어려움',
      plan:['1주차: 관심 주제 선정 및 목표 설정','2주차: 프로젝트/작업 기반 학습','3주차: 피드백 수집 및 개선','4주차: 결과 정리 및 복습'],
      tips:['흥미 중심의 작은 과제 설정','마인드맵과 시각화 활용','짧은 복습 세션으로 습관화']
    },
    'ISTJ':{
      title:'관리자형 (ISTJ) - 성실·체계적',
      desc:'규칙적이고 계획적인 학습으로 안정적인 성과를 냅니다. 세부 관리에 강합니다.',
      strengths:'성실성, 체계적 학습, 시간관리',
      weaknesses:'융통성 부족, 창의적 접근 제한',
      plan:['1주차: 일정표 및 세부 계획 수립','2주차: 반복 학습과 암기','3주차: 실전 문제 연습','4주차: 오답노트 정리 및 복습'],
      tips:['일정 고정 및 알람 설정','체크리스트로 진행 관리','주기적 점검으로 누락 방지']
    },
    'ISFJ':{
      title:'수호자형 (ISFJ) - 신중·배려심',
      desc:'세부에 강하고 꾸준한 학습으로 안정적인 결과를 냅니다. 체계적 복습이 효과적입니다.',
      strengths:'세부 집중력, 꾸준함, 규칙성',
      weaknesses:'유연성 부족, 스트레스 축적',
      plan:['1주차: 핵심 개념 정리 및 플래시카드 준비','2주차: 단계별 복습','3주차: 문제풀이로 적용','4주차: 복습 및 정리'],
      tips:['플래시카드로 반복 학습','안정된 루틴 유지','스트레스 관리 시간 확보']
    },
    'ISTP':{
      title:'장인형 (ISTP) - 실용적·즉흥적',
      desc:'실습과 문제풀이를 통한 학습에 강합니다. 즉시 적용하는 방식이 효과적입니다.',
      strengths:'문제해결능력, 실전 적용, 융통성',
      weaknesses:'장기 계획 약함, 이론 심화 부족',
      plan:['1주차: 핵심 개념 실습으로 이해','2주차: 다양한 문제 즉시 풀이','3주차: 실전 연습으로 적용력 강화','4주차: 약점 보완 및 정리'],
      tips:['실습 중심 학습 설계','즉시 적용으로 피드백 받기','작은 목표로 성취감 유지']
    },
    'ISFP':{
      title:'모험가형 (ISFP) - 감각적·유연',
      desc:'시각적 자료와 체험을 통한 학습에서 높은 몰입을 보입니다.',
      strengths:'감각적 관찰, 유연성, 창의성',
      weaknesses:'장기 계획 유지 어려움, 구조화 부족',
      plan:['1주차: 시각 자료·예시 중심 학습','2주차: 소규모 실습 및 적용','3주차: 결과물 제작으로 정리','4주차: 반복 학습 및 복습'],
      tips:['이미지·동영상 활용','즉각적 보상으로 동기 부여','짧은 목표로 집중 유지']
    },
    'ENTJ':{
      title:'지휘관형 (ENTJ) - 목표지향·리더십',
      desc:'목표 달성과 효율을 중시하며 경쟁적 환경에서 크게 성장합니다.',
      strengths:'리더십, 전략적 사고, 추진력',
      weaknesses:'감정적 요소 간과, 세부 무시',
      plan:['1주차: 목표·우선순위 설정','2주차: 집중 학습과 실전 연습','3주차: 그룹 스터디로 피드백','4주차: 모의고사 및 정리'],
      tips:['도전 과제 설정','성과 기반 보상 도입','세부 체크리스트 병행']
    },
    'ENTP':{
      title:'발명가형 (ENTP) - 창의적·토론형',
      desc:'아이디어와 토론 중심 학습에서 강하며 문제를 다양한 관점으로 접근합니다.',
      strengths:'창의적 사고, 토론 능력, 유연성',
      weaknesses:'일관성 부족, 세부 마무리 약함',
      plan:['1주차: 핵심 아이디어 정리','2주차: 토론 및 프로젝트 적용','3주차: 다양한 문제풀이로 확장','4주차: 정리 및 복습'],
      tips:['토론 그룹 참여','프로젝트로 적용해보기','일관성을 위한 작은 루틴 만들기']
    },
    'ENFJ':{
      title:'주도자형 (ENFJ) - 사람중심·동기부여',
      desc:'사람과의 상호작용을 통한 학습에서 큰 동기부여를 얻습니다.',
      strengths:'동기부여, 조직력, 공감능력',
      weaknesses:'과도한 타인 의존, 자기관리 약화',
      plan:['1주차: 목표 공유 및 계획 수립','2주차: 그룹 활동으로 적용','3주차: 피드백 수집 및 보완','4주차: 실전 점검 및 정리'],
      tips:['스터디 리더 역할 수행','피드백 루프 만들기','자기 주도 시간 확보']
    },
    'ENFP':{
      title:'스파크형 (ENFP) - 열정적·다재다능',
      desc:'다양한 방법으로 학습하며 흥미를 유지하면 최고의 성과를 냅니다.',
      strengths:'적응력, 창의성, 사람과의 협력',
      weaknesses:'집중 지속 어려움, 계획 미완성',
      plan:['1주차: 흥미 요소 결합한 계획','2주차: 다양한 방식 적용','3주차: 보완 및 피드백 반영','4주차: 정리 및 반복 학습'],
      tips:['작은 보상으로 동기 유지','흥미 중심 과제 설정','일정 일부 고정으로 안정성 확보']
    },
    'ESTJ':{
      title:'경영자형 (ESTJ) - 조직적·실용적',
      desc:'조직력과 실행력으로 효율적인 학습을 선호합니다.',
      strengths:'조직력, 책임감, 시간관리',
      weaknesses:'융통성 부족, 창의적 접근 제한',
      plan:['1주차: 세부 일정 수립','2주차: 반복 연습과 실전 적용','3주차: 약점 집중 보완','4주차: 모의고사 및 마무리'],
      tips:['일정과 체크리스트 엄수','성과 추적으로 동기 부여','유연성 훈련 포함']
    },
    'ESFJ':{
      title:'집정관형 (ESFJ) - 협력적·배려심',
      desc:'사람과 함께 학습할 때 안정적으로 성과를 냅니다.',
      strengths:'협력성, 실천력, 꾸준함',
      weaknesses:'타인 의존성, 새로운 방식 저항',
      plan:['1주차: 스터디 그룹 구성 및 목표 설정','2주차: 역할 분담과 실전 연습','3주차: 피드백 및 보완','4주차: 복습 및 정리'],
      tips:['정기적 그룹 스케줄 유지','피드백으로 보완하기','개인시간도 확보']
    },
    'ESTP':{
      title:'사업가형 (ESTP) - 행동지향·실전형',
      desc:'실전 문제풀이와 즉각적 피드백으로 빠르게 성장합니다.',
      strengths:'즉각적 대응, 실전 능력, 적응력',
      weaknesses:'장기 계획 약함, 세부 누락',
      plan:['1주차: 실전 문제로 감각 익히기','2주차: 응용 문제 풀이','3주차: 실전 모의고사','4주차: 약점 보완 및 정리'],
      tips:['실전 연습 중심 학습','즉시 피드백 루프 마련','세부 체크리스트 활용']
    },
    'ESFP':{
      title:'연예인형 (ESFP) - 활동적·현실적',
      desc:'활동적이고 체험 중심의 학습에서 높은 몰입도를 보입니다.',
      strengths:'실천력, 현실감각, 즐거운 학습',
      weaknesses:'계획 지속 어려움, 깊이 부족',
      plan:['1주차: 체험·시청각 자료로 학습 시작','2주차: 소규모 실습','3주차: 결과물 제작 및 공유','4주차: 복습 및 정리'],
      tips:['활동 중심의 과제 구성','작은 보상 설정','짧은 세션으로 집중 유지']
    }
  };
  // 간단히 모든 16유형을 채우지 않았으면 기본 텍스트 생성
  if(detail[type]) return detail[type];
  return {
    title:`${type} 타입`,
    desc:'해당 유형의 일반적 특성을 바탕으로 맞춤 공부법을 제안합니다.',
    strengths:'주요 강점 파악 필요',
    weaknesses:'보완할 점 파악 필요',
    plan:['1주차: 목표 설정 및 개념 정리','2주차: 문제풀이/심화','3주차: 약점 보완','4주차: 실전 점검 및 정리'],
    tips:['일정 고정','짧은 복습 주기 유지','시각 자료와 메모 활용']
  };
}

function showResult(){
  const {scores, answered} = calculateResult();
  if(answered < questions.length){
    alert('모든 문항에 답해주세요.');
    return;
  }
  const type = mapToType(scores);
  const detail = adviceForType(type);
  // 상세 결과 렌더링
  resultText.innerHTML = `<strong>${detail.title || ('성격유형: '+type)}</strong><p>${detail.desc}</p>`;
  // ESFJ 결과일 경우 이미지 삽입 (프로젝트 루트의 ENFJ.jpg 사용)
  if(type === 'ESFJ'){
    // 기존에 같은 이미지가 있으면 제거
    const existing = document.getElementById('result-special-img');
    if(existing) existing.remove();
    const img = document.createElement('img');
    img.id = 'result-special-img';
  img.src = 'ESFJ.jpg';
  img.alt = 'ESFJ 이미지';
    img.style.maxWidth = '100%';
    // 섹션 맨 위에 삽입
    const section = document.getElementById('result');
    if(section) section.insertBefore(img, section.firstChild);
  }
  // ENFP 결과일 경우 이미지 삽입 (프로젝트 루트의 ENFP.jpg 사용)
  if(type === 'ENFP'){
    const existing = document.getElementById('result-special-img');
    if(existing) existing.remove();
    const img2 = document.createElement('img');
    img2.id = 'result-special-img';
    img2.src = 'ENFP.jpg';
    img2.alt = 'ENFP 이미지';
    img2.style.maxWidth = '100%';
    const section2 = document.getElementById('result');
    if(section2) section2.insertBefore(img2, section2.firstChild);
  }
  // ENTJ 결과일 경우 이미지 삽입 (프로젝트 루트의 ENTJ.jpg 사용)
  if(type === 'ENTJ'){
    const existing = document.getElementById('result-special-img');
    if(existing) existing.remove();
    const img3 = document.createElement('img');
    img3.id = 'result-special-img';
    img3.src = 'ENTJ.jpg';
    img3.alt = 'ENTJ 이미지';
    img3.style.maxWidth = '100%';
    const section3 = document.getElementById('result');
    if(section3) section3.insertBefore(img3, section3.firstChild);
  }
  // ENTP 결과일 경우 이미지 삽입 (프로젝트 루트의 ENTP.jpg 사용)
  if(type === 'ENTP'){
    const existing = document.getElementById('result-special-img');
    if(existing) existing.remove();
    const img4 = document.createElement('img');
    img4.id = 'result-special-img';
    img4.src = 'ENTP.jpg';
    img4.alt = 'ENTP 이미지';
    img4.style.maxWidth = '100%';
    const section4 = document.getElementById('result');
    if(section4) section4.insertBefore(img4, section4.firstChild);
  }
  // ESFP 결과일 경우 이미지 삽입 (프로젝트 루트의 ESFP.jpg 사용)
  if(type === 'ESFP'){
    const existing = document.getElementById('result-special-img');
    if(existing) existing.remove();
    const img5 = document.createElement('img');
    img5.id = 'result-special-img';
    img5.src = 'ESFP.jpg';
    img5.alt = 'ESFP 이미지';
    img5.style.maxWidth = '100%';
    const section5 = document.getElementById('result');
    if(section5) section5.insertBefore(img5, section5.firstChild);
  }
  // ESTJ 결과일 경우 이미지 삽입 (프로젝트 루트의 ESTJ.jpg 사용)
  if(type === 'ESTJ'){
    const existing = document.getElementById('result-special-img');
    if(existing) existing.remove();
    const img6 = document.createElement('img');
    img6.id = 'result-special-img';
    img6.src = 'ESTJ.jpg';
    img6.alt = 'ESTJ 이미지';
    img6.style.maxWidth = '100%';
    const section6 = document.getElementById('result');
    if(section6) section6.insertBefore(img6, section6.firstChild);
  }
  // INFJ 결과일 경우 이미지 삽입 (프로젝트 루트의 INFJ.jpg 사용)
  if(type === 'INFJ'){
    const existing = document.getElementById('result-special-img');
    if(existing) existing.remove();
    const imgInfj = document.createElement('img');
    imgInfj.id = 'result-special-img';
    imgInfj.src = 'INFJ.jpg';
    imgInfj.alt = 'INFJ 이미지';
    imgInfj.style.maxWidth = '100%';
    const sectionInfj = document.getElementById('result');
    if(sectionInfj) sectionInfj.insertBefore(imgInfj, sectionInfj.firstChild);
  }
  // INFP 결과일 경우 이미지 삽입 (프로젝트 루트의 INFP.jpg 사용)
  if(type === 'INFP'){
    const existing = document.getElementById('result-special-img');
    if(existing) existing.remove();
    const imgInfp = document.createElement('img');
    imgInfp.id = 'result-special-img';
    imgInfp.src = 'INFP.jpg';
    imgInfp.alt = 'INFP 이미지';
    imgInfp.style.maxWidth = '100%';
    const sectionInfp = document.getElementById('result');
    if(sectionInfp) sectionInfp.insertBefore(imgInfp, sectionInfp.firstChild);
  }
  // INTJ 결과일 경우 이미지 삽입 (프로젝트 루트의 INTJ.jpg 사용)
  if(type === 'INTJ'){
    const existing = document.getElementById('result-special-img');
    if(existing) existing.remove();
    const imgIntj = document.createElement('img');
    imgIntj.id = 'result-special-img';
    imgIntj.src = 'INTJ.jpg';
    imgIntj.alt = 'INTJ 이미지';
    imgIntj.style.maxWidth = '100%';
    const sectionIntj = document.getElementById('result');
    if(sectionIntj) sectionIntj.insertBefore(imgIntj, sectionIntj.firstChild);
  }
  // INTP 결과일 경우 이미지 삽입 (프로젝트 루트의 INTP.jpg 사용)
  if(type === 'INTP'){
    const existing = document.getElementById('result-special-img');
    if(existing) existing.remove();
    const imgIntp = document.createElement('img');
    imgIntp.id = 'result-special-img';
    imgIntp.src = 'INTP.jpg';
    imgIntp.alt = 'INTP 이미지';
    imgIntp.style.maxWidth = '100%';
    const sectionIntp = document.getElementById('result');
    if(sectionIntp) sectionIntp.insertBefore(imgIntp, sectionIntp.firstChild);
  }
  // ISFJ 결과일 경우 이미지 삽입 (프로젝트 루트의 ISFJ.jpg 사용)
  if(type === 'ISFJ'){
    const existing = document.getElementById('result-special-img');
    if(existing) existing.remove();
    const imgIsfj = document.createElement('img');
    imgIsfj.id = 'result-special-img';
    imgIsfj.src = 'ISFJ.jpg';
    imgIsfj.alt = 'ISFJ 이미지';
    imgIsfj.style.maxWidth = '100%';
    const sectionIsfj = document.getElementById('result');
    if(sectionIsfj) sectionIsfj.insertBefore(imgIsfj, sectionIsfj.firstChild);
  }
  // ISFP 결과일 경우 이미지 삽입 (프로젝트 루트의 ISFP.jpg 사용)
  if(type === 'ISFP'){
    const existing = document.getElementById('result-special-img');
    if(existing) existing.remove();
    const imgIsfp = document.createElement('img');
    imgIsfp.id = 'result-special-img';
    imgIsfp.src = 'ISFP.jpg';
    imgIsfp.alt = 'ISFP 이미지';
    imgIsfp.style.maxWidth = '100%';
    const sectionIsfp = document.getElementById('result');
    if(sectionIsfp) sectionIsfp.insertBefore(imgIsfp, sectionIsfp.firstChild);
  }
  // ISTJ 결과일 경우 이미지 삽입 (프로젝트 루트의 ISTJ.jpg 사용)
  if(type === 'ISTJ'){
    const existing = document.getElementById('result-special-img');
    if(existing) existing.remove();
    const imgIstj = document.createElement('img');
    imgIstj.id = 'result-special-img';
    imgIstj.src = 'ISTJ.jpg';
    imgIstj.alt = 'ISTJ 이미지';
    imgIstj.style.maxWidth = '100%';
    const sectionIstj = document.getElementById('result');
    if(sectionIstj) sectionIstj.insertBefore(imgIstj, sectionIstj.firstChild);
  }
  // ISTP 결과일 경우 이미지 삽입 (프로젝트 루트의 ISTP.jpg 사용)
  if(type === 'ISTP'){
    const existing = document.getElementById('result-special-img');
    if(existing) existing.remove();
    const imgIStp = document.createElement('img');
    imgIStp.id = 'result-special-img';
    imgIStp.src = 'ISTP.jpg';
    imgIStp.alt = 'ISTP 이미지';
    imgIStp.style.maxWidth = '100%';
    const sectionIstp = document.getElementById('result');
    if(sectionIstp) sectionIstp.insertBefore(imgIStp, sectionIstp.firstChild);
  }
  // 강점/약점/계획/팁
  adviceEl.innerHTML = `
    <p><strong>강점:</strong> ${detail.strengths}</p>
    <p><strong>약점:</strong> ${detail.weaknesses}</p>
    <p><strong>4주 학습계획:</strong></p>
    <ol>${detail.plan.map(p=>`<li>${p}</li>`).join('')}</ol>
    <p><strong>학습 팁:</strong></p>
    <ul>${detail.tips.map(t=>`<li>${t}</li>`).join('')}</ul>
  `;
  resultEl.classList.remove('hidden');
  resultEl.scrollIntoView({behavior:'smooth'});
}

function resetQuiz(){
  document.querySelectorAll('input[type=radio]').forEach(i=>i.checked=false);
  document.querySelectorAll('.option').forEach(o=>o.classList.remove('selected'));
  // 결과 섹션 숨기기 및 삽입된 이미지 제거
  const existing = document.getElementById('result-special-img');
  if(existing) existing.remove();
  resultEl.classList.add('hidden');
}

// 초기화 및 이벤트 연결
renderQuestions();
document.getElementById('submitBtn').addEventListener('click', showResult);
document.getElementById('resetBtn').addEventListener('click', resetQuiz);
document.getElementById('closeResult').addEventListener('click', ()=>{ resetQuiz(); window.scrollTo({top:0, behavior:'smooth'}); });
