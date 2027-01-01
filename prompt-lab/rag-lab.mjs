// RAG의 '검색' 단계만 흉내 내는 실험 (AI·서버·API 키 불필요)
const notes = [
  { id: 1, title: '트랜잭션과 ACID', content: '트랜잭션은 DB 작업의 논리적 단위다. 원자성은 전부 성공 또는 전부 실패를 뜻한다. 일관성은 규칙을 유지하는 것, 고립성은 동시 실행 간 간섭 방지, 지속성은 커밋 후 영구 저장이다.' },
  { id: 2, title: '트랜잭션 격리 수준', content: '격리 수준은 READ UNCOMMITTED, READ COMMITTED, REPEATABLE READ, SERIALIZABLE 네 가지다. MariaDB InnoDB의 기본 격리 수준은 REPEATABLE READ다. 팬텀 리드는 SERIALIZABLE에서 완전히 막힌다.' },
  { id: 3, title: 'B+트리 인덱스', content: 'B+트리는 리프 노드끼리 연결되어 범위 검색에 유리하다. 인덱스는 조회를 빠르게 하지만 쓰기 성능을 떨어뜨린다.' },
  { id: 4, title: '프로세스와 스레드', content: '프로세스는 독립된 메모리 공간을 가지며 스레드는 프로세스 안에서 메모리를 공유한다. 컨텍스트 스위칭 비용은 스레드가 더 작다.' },
];

// ① 글을 조각으로 나누기: 영어는 단어, 한글은 두 글자씩
function tokenize(text) {
  const tokens = [];
  for (const word of text.toLowerCase().split(/[^\p{L}0-9]+/u)) {
    if (word.length < 2) continue;
    if (/\p{Script=Hangul}/u.test(word)) {
      for (let i = 0; i + 2 <= word.length; i++) tokens.push(word.slice(i, i + 2));
    } else {
      tokens.push(word);
    }
  }
  return tokens;
}

const question = process.argv[2] ?? 'MariaDB 기본 격리 수준이 뭐였지?';
const queryTokens = [...new Set(tokenize(question))];
const docs = notes.map((n) => tokenize(`${n.title} ${n.title} ${n.content}`));   // 제목은 두 번 = 가중치 2배

console.log(`질문: ${question}`);
console.log(`조각: ${queryTokens.join(' | ')}\n`);

// ② 노트마다 점수 매기기: 나온 횟수(tf) × 드문 정도(idf)
const results = notes.map((note, i) => {
  let score = 0;
  const matched = [];
  for (const t of queryTokens) {
    const tf = docs[i].filter((x) => x === t).length;
    const df = docs.filter((d) => d.includes(t)).length;
    const idf = Math.log((notes.length + 1) / (df + 1)) + 1;
    if (tf > 0) matched.push(`${t}(${tf}번)`);
    score += tf * idf;
  }
  return { note, score, matched };
});

// ③ 점수가 있는 노트만 높은 순서로 3개
const top = results.filter((r) => r.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
if (top.length === 0) console.log('관련 노트 없음 → AI를 부르지 않는다');
for (const { note, score, matched } of top) {
  console.log(`#${note.id} ${note.title}  점수 ${score.toFixed(2)}  겹친 조각: ${matched.join(', ')}`);
}
