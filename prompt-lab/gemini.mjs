const KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL ?? 'gemini-flash-lite-latest';
const URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

if (!KEY) {
  console.error('GEMINI_API_KEY가 없습니다. 실습 A-1의 "키 불러오기"를 먼저 실행하세요.');
  process.exit(1);
}

/** Gemini에 한 번 질문하고 답변 글자만 돌려준다. */
export async function ask(prompt, { system, json = false } = {}) {
  // ① 보낼 내용 만들기
  const body = { contents: [{ role: 'user', parts: [{ text: prompt }] }] };
  if (system) body.systemInstruction = { parts: [{ text: system }] };
  if (json) body.generationConfig = { responseMimeType: 'application/json' };

  // ② 보내기
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
    body: JSON.stringify(body),
  });

  // ③ 실패했으면 이유를 알려 주고 멈추기
  if (!res.ok) throw new Error(`Gemini 호출 실패 ${res.status}: ${await res.text()}`);

  // ④ 응답 JSON에서 답변 글자만 꺼내기
  const data = await res.json();
  const parts = data.candidates?.[0]?.content?.parts ?? [];
  return parts.filter((p) => !p.thought).map((p) => p.text ?? '').join('');
}

export const line = (title) => console.log(`\n========== ${title} ==========`);
