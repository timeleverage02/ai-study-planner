# API 명세

| 메서드 | 경로 | 요청 | 성공 응답 |
|---|---|---|---|
| GET | `/api/hello` | - | 200 `{message}` |
| GET | `/api/tasks` | 쿼리 `status`(선택) | 200 `Task[]` (id 오름차순) |
| GET | `/api/tasks/{id}` | - | 200 `Task` |
| POST | `/api/tasks` | `TaskRequest` | 201 `Task` |
| PUT | `/api/tasks/{id}` | `TaskRequest` | 200 `Task` |
| PATCH | `/api/tasks/{id}/status` | `{status}` | 200 `Task` |
| DELETE | `/api/tasks/{id}` | - | 204 |
| GET | `/api/notes` | - | 200 `Note[]` (최신순) |
| GET | `/api/notes/{id}` | - | 200 `Note` |
| POST | `/api/notes` | `NoteRequest` | 201 `Note` |
| DELETE | `/api/notes/{id}` | - | 204 |
| POST | `/api/ai/summary` | `{noteId}` | 200 `{summary}` |
| POST | `/api/ai/ask` | `{question}` | 200 `{answer, sources}` |
| GET | `/actuator/health` | - | 200 `{status}` |

## 타입
- `Task`: `id, title, subject, dueDate, status, estimatedMinutes, createdAt`
- `Note`: `id, title, subject, content, createdAt`
- `TaskRequest`: `title`(필수, 100자), `subject`(50자), `dueDate`(YYYY-MM-DD), `status`, `estimatedMinutes`(필수, 0~600)
  - `status`를 생략하면 등록 시 `TODO`, 수정 시 기존 값 유지
- `NoteRequest`: `title`(필수, 100자), `subject`(50자), `content`(필수, 20000자)
- `status`: `TODO` | `DOING` | `DONE`
- `question`: 필수, 500자
- `sources`: `{id, title, score}[]`. 답변에 인용된 노트만 검색 점수 순

## 오류
- 400: 입력값 오류. 검증 실패는 `detail`에 메시지, `errors`에 필드별 메시지
- 404: 없는 자료 (`detail`에 메시지)
- 500: AI 호출 실패(키 없음, 잘린 답변 등). 별도 처리기가 없어 `detail`이 없다.
