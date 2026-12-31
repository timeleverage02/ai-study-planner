import { useEffect, useState } from 'react';
import type React from 'react';
import { taskApi } from '../api';
import type { Task, TaskStatus } from '../api';
import DdayCounter from '../components/DdayCounter';

const STATUS_LABEL: Record<TaskStatus, string> = { TODO: '할 일', DOING: '진행 중', DONE: '완료' };
const NEXT_STATUS: Record<TaskStatus, TaskStatus> = { TODO: 'DOING', DOING: 'DONE', DONE: 'TODO' };

export default function TaskPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [busyIds, setBusyIds] = useState<number[]>([]);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [minutes, setMinutes] = useState('60');

  useEffect(() => {
    taskApi
      .list()
      .then(setTasks)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function addTask(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const created = await taskApi.create({
        title: title.trim(),
        subject: subject.trim() || null,
        dueDate: dueDate || null,
        estimatedMinutes: Number(minutes),
      });
      setTasks((list) => [...list, created]);
      setTitle('');
      setSubject('');
      setDueDate('');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  // 같은 항목의 버튼을 연달아 눌러도 요청이 겹치지 않게 한다
  async function runOn(id: number, action: () => Promise<void>) {
    setBusyIds((ids) => [...ids, id]);
    setError('');
    try {
      await action();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusyIds((ids) => ids.filter((busy) => busy !== id));
    }
  }

  function toggleStatus(task: Task) {
    return runOn(task.id, async () => {
      const updated = await taskApi.changeStatus(task.id, NEXT_STATUS[task.status]);
      setTasks((list) => list.map((t) => (t.id === updated.id ? updated : t)));
    });
  }

  function removeTask(id: number) {
    return runOn(id, async () => {
      await taskApi.remove(id);
      setTasks((list) => list.filter((t) => t.id !== id));
    });
  }

  return (
    <>
      <DdayCounter />

      <form className="card" onSubmit={addTask}>
        <h2>✅ 할 일 추가</h2>
        <div className="row">
          <input aria-label="제목" placeholder="할 일 (예: 운영체제 과제)" required maxLength={100}
            value={title} onChange={(e) => setTitle(e.target.value)} />
          <input aria-label="과목" placeholder="과목" maxLength={50}
            value={subject} onChange={(e) => setSubject(e.target.value)} />
          <input aria-label="마감일" type="date"
            value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          <input className="minutes" aria-label="예상 시간(분)" type="number" required min={0} max={600}
            value={minutes} onChange={(e) => setMinutes(e.target.value)} />
          <span>분</span>
          <button type="submit" className="primary" disabled={saving}>추가</button>
        </div>
      </form>

      <section className="card">
        <h2>📋 할 일 목록 ({tasks.length})</h2>
        {error && <p className="error" role="alert">{error}</p>}
        {loading && <p>불러오는 중...</p>}
        {!loading && !error && tasks.length === 0 && <p>아직 할 일이 없습니다.</p>}

        <ul className="list">
          {tasks.map((task) => (
            <li key={task.id} className={`item row${task.status === 'DONE' ? ' item--done' : ''}`}>
              <button type="button" className="status" title="눌러서 상태 바꾸기"
                disabled={busyIds.includes(task.id)} onClick={() => toggleStatus(task)}>
                <span className={`badge badge--${task.status.toLowerCase()}`}>
                  {STATUS_LABEL[task.status]}
                </span>
              </button>
              {task.subject && <span className="badge">{task.subject}</span>}
              <span className="item__title">{task.title}</span>
              <span className="item__meta">
                {task.dueDate && <><time dateTime={task.dueDate}>{task.dueDate}</time> · </>}
                {task.estimatedMinutes}분
              </span>
              <button type="button" aria-label={`${task.title} 삭제`}
                disabled={busyIds.includes(task.id)} onClick={() => removeTask(task.id)}>
                삭제
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
