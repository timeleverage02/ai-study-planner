export type TaskStatus = 'TODO' | 'DOING' | 'DONE';

export type Task = {
  id: number;
  title: string;
  subject: string | null;
  dueDate: string | null; // YYYY-MM-DD
  status: TaskStatus;
  estimatedMinutes: number;
  createdAt: string;
};

export type TaskInput = {
  title: string;
  subject: string | null;
  dueDate: string | null;
  status?: TaskStatus;
  estimatedMinutes: number;
};

export type Note = {
  id: number;
  title: string;
  subject: string | null;
  content: string;
  createdAt: string;
};

export type NoteInput = {
  title: string;
  subject: string | null;
  content: string;
};

export type Answer = {
  answer: string;
  sources: { id: number; title: string; score: number }[];
};

async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error('백엔드에 연결할 수 없습니다. bootRun을 확인하세요.');
  }
  if (!res.ok) {
    // 오류 응답에 detail이 없거나 JSON이 아닐 수도 있다
    const problem = (await res.json().catch(() => null)) as { detail?: string } | null;
    throw new Error(problem?.detail || `요청에 실패했습니다. (${res.status})`);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export const taskApi = {
  list: () => request<Task[]>('GET', '/api/tasks'),
  create: (input: TaskInput) => request<Task>('POST', '/api/tasks', input),
  changeStatus: (id: number, status: TaskStatus) =>
    request<Task>('PATCH', `/api/tasks/${id}/status`, { status }),
  remove: (id: number) => request<void>('DELETE', `/api/tasks/${id}`),
};

export const noteApi = {
  list: () => request<Note[]>('GET', '/api/notes'),
  create: (input: NoteInput) => request<Note>('POST', '/api/notes', input),
  remove: (id: number) => request<void>('DELETE', `/api/notes/${id}`),
};

export const aiApi = {
  summarize: (noteId: number) =>
    request<{ summary: string }>('POST', '/api/ai/summary', { noteId }),
  ask: (question: string) => request<Answer>('POST', '/api/ai/ask', { question }),
};
