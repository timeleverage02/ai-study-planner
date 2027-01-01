import { useEffect, useState } from 'react';
import type React from 'react';
import { aiApi, noteApi } from '../api';
import type { Note } from '../api';
import NoteQnA from '../components/NoteQnA';

type ItemProps = {
  note: Note;
  summarizing: boolean;
  onSummarize: (note: Note) => void;
  onRemove: (id: number) => void;
};

function NoteItem({ note, summarizing, onSummarize, onRemove }: ItemProps) {
  const [open, setOpen] = useState(false);

  return (
    <li className="item">
      <div className="row">
        {note.subject && <span className="badge">{note.subject}</span>}
        <button type="button" className="item__title link" aria-expanded={open}
          onClick={() => setOpen(!open)}>
          {note.title}
        </button>
        <button type="button" disabled={summarizing} onClick={() => onSummarize(note)}>
          ✨ AI 요약
        </button>
        <button type="button" aria-label={`${note.title} 삭제`} onClick={() => onRemove(note.id)}>
          삭제
        </button>
      </div>
      {open && <p className="item__content">{note.content}</p>}
    </li>
  );
}

type Summary = { noteId: number; title: string; loading: boolean; text: string; error: string };

export default function NotePage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [writing, setWriting] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => {
    noteApi
      .list()
      .then(setNotes)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function addNote(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const created = await noteApi.create({
        title: title.trim(),
        subject: subject.trim() || null,
        content,
      });
      setNotes((list) => [created, ...list]); // 최신순
      setTitle('');
      setSubject('');
      setContent('');
      setWriting(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function removeNote(id: number) {
    setError('');
    try {
      await noteApi.remove(id);
      setNotes((list) => list.filter((n) => n.id !== id));
      setSummary((current) => (current?.noteId === id ? null : current));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function summarize(note: Note) {
    const base = { noteId: note.id, title: note.title, loading: false, text: '', error: '' };
    setSummary({ ...base, loading: true });
    let result: Summary;
    try {
      result = { ...base, text: (await aiApi.summarize(note.id)).summary };
    } catch (e) {
      result = { ...base, error: (e as Error).message };
    }
    // 기다리는 동안 노트를 지웠으면 결과를 버린다
    setSummary((current) => (current?.noteId === note.id ? result : current));
  }

  return (
    <>
      <NoteQnA />

      {writing && (
        <form className="card" onSubmit={addNote}>
          <h2>📝 노트 작성</h2>
          <div className="row">
            <input aria-label="제목" placeholder="제목" required maxLength={100}
              value={title} onChange={(e) => setTitle(e.target.value)} />
            <input aria-label="과목" placeholder="과목" maxLength={50}
              value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <textarea aria-label="내용" placeholder="내용" required maxLength={20000} rows={8}
            value={content} onChange={(e) => setContent(e.target.value)} />
          <button type="submit" className="primary" disabled={saving}>저장</button>
        </form>
      )}

      <section className="card">
        <div className="card__head">
          <h2>📚 내 노트 ({notes.length})</h2>
          <div className="row">
            <button type="button" aria-expanded={writing} onClick={() => setWriting(!writing)}>
              {writing ? '닫기' : '+ 새 노트'}
            </button>
          </div>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        {loading && <p>불러오는 중...</p>}
        {!loading && !error && notes.length === 0 && <p>아직 노트가 없습니다.</p>}

        <ul className="list">
          {notes.map((note) => (
            <NoteItem key={note.id} note={note} summarizing={summary?.loading ?? false}
              onSummarize={summarize} onRemove={removeNote} />
          ))}
        </ul>
      </section>

      {summary && (
        <section className="card" aria-live="polite">
          <h2>✨ AI 요약 <small>— {summary.title}</small></h2>
          <div className="ai-box">
            {summary.loading && '요약하는 중...'}
            {summary.error && <span className="error">{summary.error}</span>}
            {summary.text}
          </div>
        </section>
      )}
    </>
  );
}
