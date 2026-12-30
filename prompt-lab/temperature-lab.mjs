// AI를 부르지 않고, "확률로 다음 단어 뽑기"만 흉내 내는 실험 (API 키 불필요)
const words = ['복습', '휴식', '게임'];
const scores = [2.0, 1.0, 0.5];          // 모델이 매긴 점수(클수록 어울리는 단어)

// 점수 → 확률 (softmax)
function toProbabilities(scores, T) {
  const powered = scores.map((z) => Math.exp(z / T));
  const sum = powered.reduce((a, b) => a + b, 0);
  return powered.map((p) => p / sum);
}

// 확률에 따라 하나 뽑기 (룰렛 돌리기)
function pick(probabilities) {
  let r = random();
  for (let i = 0; i < words.length; i++) {
    r -= probabilities[i];
    if (r < 0) return words[i];
  }
  return words[words.length - 1];
}

// 모두 같은 결과를 보도록 고정한 난수. Math.random으로 바꾸면 매번 달라진다.
let seed = 2027;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

for (const T of [0.5, 1.0, 2.0]) {
  const p = toProbabilities(scores, T);
  const picks = Array.from({ length: 20 }, () => pick(p));
  console.log(`\nT = ${T}`);
  words.forEach((w, i) => {
    const count = picks.filter((x) => x === w).length;
    console.log(`  ${w}  확률 ${(p[i] * 100).toFixed(1).padStart(4)}%  20번 중 ${String(count).padStart(2)}번 ${'■'.repeat(count)}`);
  });
}
