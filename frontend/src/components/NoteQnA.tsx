import { useState } from 'react';
import type React from 'react';
import { aiApi } from '../api';
import type { Answer } from '../api';

export default function NoteQnA() {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<Answer | null>(null);

  async function ask(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    // 이전 답을 새 질문의 답으로 착각하지 않게 바로 지운다
    setError('');
    setResult(null);
    try {
      setResult(await aiApi.ask(question));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="card" onSubmit={ask}>
      <h2>🔎 내 노트에게 질문하기</h2>
      <textarea aria-label="질문" placeholder="노트에 적은 내용을 물어보세요" required
        maxLength={500} rows={2} value={question} onChange={(e) => setQuestion(e.target.value)} />
      <button type="submit" className="primary" disabled={loading}>
        {loading ? '찾는 중...' : '질문하기'}
      </button>
      <div aria-live="polite">
        {error && <p className="error" role="alert">{error}</p>}
        {result && (
          <>
            <div className="ai-box">{result.answer}</div>
            <p>
              참고한 노트:{' '}
              {result.sources.length === 0
                ? '없음'
                : result.sources.map((s) => `#${s.id} ${s.title} (${s.score.toFixed(2)})`).join(', ')}
            </p>
          </>
        )}
      </div>
    </form>
  );
}
