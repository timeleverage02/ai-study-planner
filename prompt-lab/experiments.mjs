import { ask, line } from './gemini.mjs';

const NOTE = `트랜잭션은 DB 작업의 논리적 단위다. ACID 성질을 가진다.
원자성은 전부 성공 또는 전부 실패, 일관성은 규칙 유지, 고립성은 동시 실행 간섭 방지,
지속성은 커밋 후 영구 저장을 뜻한다.`;

const experiments = {
  // 실험 1: 모호한 프롬프트 vs 6요소 프롬프트
  async 1() {
    line('1-A 모호한 프롬프트');
    console.log(await ask(`요약해 줘\n${NOTE}`));

    line('1-B 6요소 프롬프트');
    console.log(await ask(
      `[맥락] 시험 전날 10분 안에 복습해야 한다.
[작업] 아래 <note>를 요약하라.
[제약] 노트에 없는 내용은 추가하지 마라. 전문 용어는 영어를 괄호로 병기하라.
[출력 형식] "3줄 요약" 번호 목록 + "핵심 키워드" 3개 + "셀프 체크 질문" 1개
<note>
${NOTE}
</note>`,
      { system: '너는 컴퓨터공학과 학습 도우미다.' },
    ));
  },

  // 실험 2: Zero-shot(예시 없음) vs Few-shot(예시 있음)
  async 2() {
    const title = '제목: "B+트리 인덱스와 쿼리 최적화"';
    line('2-A Zero-shot');
    console.log(await ask(`다음 노트의 과목을 분류해.\n${title}`));

    line('2-B Few-shot');
    console.log(await ask(
      `노트 제목을 보고 과목 코드 하나만 출력하라. 코드: OS, DB, NET, ALGO, WEB
예시)
제목: "프로세스와 스레드 차이" → OS
제목: "TCP 3-way handshake" → NET
제목: "다익스트라 최단 경로" → ALGO
제목: "React useEffect 정리" → WEB
${title} →`,
    ));
  },

  // 실험 3: 구조화 출력 (사람의 말 → JSON)
  async 3() {
    line('3 사람의 말 → JSON');
    const out = await ask(
      `오늘은 2027-01-20(수)이고, 한 주는 월요일에 시작한다. 다음 문장을 할 일 JSON으로 바꿔라.
형식: {"title": string, "subject": string, "dueDate": "YYYY-MM-DD", "estimatedMinutes": number}
문장: "다음 주 금요일까지 운영체제 스케줄링 과제, 2시간 정도 걸릴 듯"`,
      { json: true },
    );
    console.log('AI가 보낸 글자:', out);
    const task = JSON.parse(out);               // 글자 → 프로그램이 쓰는 데이터
    console.log('제목만 꺼내기:', task.title);
    console.log('마감일만 꺼내기:', task.dueDate);
  },

  // 실험 4: 같은 질문 3번 (자유 형식 vs 형식 고정)
  async 4() {
    line('4-A 자유롭게 3번');
    for (let i = 1; i <= 3; i++) console.log(i, await ask('트랜잭션의 원자성을 설명해 줘. 한 문장으로.'));

    line('4-B 형식을 고정하고 3번');
    for (let i = 1; i <= 3; i++) {
      console.log(i, await ask('원자성, 일관성, 고립성, 지속성 중 "전부 성공 또는 전부 실패"를 뜻하는 단어 하나만 출력하라.'));
    }
  },

  // 실험 5: 바로 답하기 vs 단계적으로 풀기
  async 5() {
    const problem = `시험까지 12일 남았다. 공부할 단원은 9개이고 단원마다 평균 150분이 필요하다.
마지막 2일은 총복습만 한다. 하루에 몇 분씩 공부해야 하나? (올림)`;
    line('5-A 바로 답하기');
    console.log(await ask(`${problem}\n숫자만 답해.`));
    line('5-B 단계적으로 풀기');
    console.log(await ask(`${problem}\n단계별로 계산 과정을 쓴 뒤 마지막 줄에 "정답: N분" 형식으로 답해.`));
  },
};

const n = process.argv[2] ?? '1';
if (!experiments[n]) {
  console.error('사용법: node experiments.mjs 1   (1~5 중 하나)');
  process.exit(1);
}
await experiments[n]();
