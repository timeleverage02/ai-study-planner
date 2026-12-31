import { useState } from 'react';
import './App.css';
import './ui.css';
import NotePage from './pages/NotePage';
import TaskPage from './pages/TaskPage';

type Tab = 'tasks' | 'notes';

export default function App() {
  const [tab, setTab] = useState<Tab>('tasks');

  return (
    <div className="app">
      <header className="header">
        <h1>📚 AI 스터디 플래너</h1>
        <nav className="row">
          <button type="button" aria-pressed={tab === 'tasks'} onClick={() => setTab('tasks')}>
            ✅ 할 일
          </button>
          <button type="button" aria-pressed={tab === 'notes'} onClick={() => setTab('notes')}>
            📝 노트
          </button>
        </nav>
      </header>
      {/* 탭을 옮겨도 입력 중인 글과 AI 요약이 남도록 숨기기만 한다 */}
      <div hidden={tab !== 'tasks'}>
        <TaskPage />
      </div>
      <div hidden={tab !== 'notes'}>
        <NotePage />
      </div>
    </div>
  );
}
