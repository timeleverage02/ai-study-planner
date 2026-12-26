import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import './DdayCounter.css';

const STORAGE_KEY = 'study-planner:exams';
const OLD_STORAGE_KEY = 'study-planner:exam'; // 시험 하나만 저장하던 이전 형식
const DAY_MS = 86_400_000;

type Exam = { id: string; name: string; date: string }; // date: YYYY-MM-DD

// crypto.randomUUID는 http로 다른 기기에서 접속하면 쓸 수 없음
function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function toExam(value: unknown): Exam[] {
  const v = value as Partial<Exam> | null;
  if (typeof v?.name !== 'string' || typeof v.date !== 'string' || !v.date) return [];
  return [{ id: typeof v.id === 'string' ? v.id : newId(), name: v.name, date: v.date }];
}

function loadExams(): Exam[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) {
      const list: unknown = JSON.parse(saved);
      return Array.isArray(list) ? list.flatMap(toExam) : [];
    }
    return toExam(JSON.parse(localStorage.getItem(OLD_STORAGE_KEY) ?? 'null'));
  } catch {
    // 저장소를 못 쓰거나 값이 깨졌으면 빈 목록으로 시작
    return [];
  }
}

// 사용자의 현지 날짜 (toISOString은 UTC라 한국 오전에는 하루 밀림)
function localToday(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

// YYYY-MM-DD 문자열은 UTC 자정으로 해석되므로 차이는 항상 정확한 일 수
function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
}

function describe(today: string, date: string) {
  const days = daysBetween(today, date);
  if (days > 0) {
    return {
      label: `D-${days}`,
      caption: `시험까지 ${days}일 남았어요`,
      tone: days <= 7 ? 'urgent' : 'normal',
    };
  }
  if (days === 0) {
    return { label: 'D-DAY', caption: '오늘이 시험이에요. 화이팅! 🍀', tone: 'urgent' };
  }
  return { label: `D+${-days}`, caption: `시험이 ${-days}일 지났어요`, tone: 'past' };
}

export default function DdayCounter() {
  const [exams, setExams] = useState(loadExams);
  const [today, setToday] = useState(localToday);
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const nameInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(exams));
    } catch {
      // 저장 실패해도 화면은 계속 동작
    }
  }, [exams]);

  // 페이지를 켜둔 채 자정이 지나도 갱신
  useEffect(() => {
    const id = setInterval(() => setToday(localToday()), 60_000);
    return () => clearInterval(id);
  }, []);

  // 다가오는 시험은 가까운 순, 지난 시험은 그 뒤에 최근 순
  const upcoming = exams
    .filter((e) => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const past = exams
    .filter((e) => e.date < today)
    .sort((a, b) => b.date.localeCompare(a.date));
  const sorted = [...upcoming, ...past];

  const next = sorted.at(0);
  const hero = next
    ? describe(today, next.date)
    : { label: 'D-?', caption: '시험을 추가해 주세요', tone: 'empty' };

  function resetForm() {
    setEditingId(null);
    setName('');
    setDate('');
  }

  function startEdit(exam: Exam) {
    setEditingId(exam.id);
    setName(exam.name);
    setDate(exam.date);
    nameInput.current?.focus();
  }

  function deleteExam(id: string) {
    setExams(exams.filter((e) => e.id !== id));
    if (id === editingId) resetForm();
  }

  function saveExam(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !date) return;
    const values = { name: name.trim(), date };
    setExams(
      editingId
        ? exams.map((e) => (e.id === editingId ? { ...e, ...values } : e))
        : [...exams, { id: newId(), ...values }],
    );
    resetForm();
  }

  return (
    <section className={`dday dday--${hero.tone}`} aria-label="시험 D-Day 카운터">
      <div className="dday__hero">
        <span className="dday__title">{next?.name || '다가오는 시험'}</span>
        <strong className="dday__count">{hero.label}</strong>
        <span className="dday__caption">{hero.caption}</span>
      </div>

      {sorted.length > 0 && (
        <ul className="dday__list">
          {sorted.map((exam) => {
            const { label, tone } = describe(today, exam.date);
            return (
              <li key={exam.id} className={`dday__item dday--${tone}`}
                aria-current={exam.id === editingId || undefined}>
                <span className="dday__badge">{label}</span>
                <span className="dday__info">
                  <span className="dday__name">{exam.name || '이름 없는 시험'}</span>
                  <time dateTime={exam.date}>{exam.date}</time>
                </span>
                <button
                  type="button"
                  className="dday__icon"
                  aria-label={`${exam.name || '이름 없는 시험'} 수정`}
                  onClick={() => startEdit(exam)}
                >
                  ✎
                </button>
                <button
                  type="button"
                  className="dday__icon dday__delete"
                  aria-label={`${exam.name || '이름 없는 시험'} 삭제`}
                  onClick={() => deleteExam(exam.id)}
                >
                  ✕
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <form className="dday__form" onSubmit={saveExam}>
        <label>
          시험 이름
          <input
            ref={nameInput}
            type="text"
            value={name}
            required
            pattern=".*\S.*"
            maxLength={30}
            placeholder="예: 정보처리기사"
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          시험 날짜
          <input type="date" value={date} required onChange={(e) => setDate(e.target.value)} />
        </label>
        <button type="submit" className="dday__add">
          {editingId ? '수정 저장' : '시험 추가'}
        </button>
        {editingId && (
          <button type="button" className="dday__cancel" onClick={resetForm}>
            취소
          </button>
        )}
      </form>
    </section>
  );
}
