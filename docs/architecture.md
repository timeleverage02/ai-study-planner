# 아키텍처

## 전체 구성
브라우저(React, :5173) → `/api` 프록시 → Spring Boot(:8080) → MariaDB(:3306)
AI 요약은 Spring Boot가 Gemini API를 호출한다. API 키는 백엔드에만 둔다.

## 백엔드 패키지 (`com.example.planner`)
| 패키지 | 역할 |
|---|---|
| `task` | 할 일 등록·조회·수정·상태 변경·삭제 |
| `note` | 공부 노트 작성·조회·삭제 |
| `ai` | 노트 요약, 프롬프트, `LlmClient` 인터페이스 |
| `ai.rag` | 노트 질문용 검색과 본문 구간 자르기 |
| `ai.gemini` | `LlmClient`의 Gemini 구현 |
| `common` | 예외 처리, JSON 입력 검증 설정 |

## 프론트 (`frontend/src`)
- `pages/`는 탭 화면, `components/`는 부품, `api.ts`는 서버 호출을 맡는다.

## 중요한 결정과 이유
| 결정 | 이유 |
|---|---|
| `AiService`에 `@Transactional`을 붙이지 않음 | LLM 응답을 기다리는 동안 DB 연결을 잡지 않기 위해 |
| `LlmClient` 인터페이스 | 서비스 코드를 Gemini에서 분리하기 위해 |
| 노트를 `<note>` 태그로 감싸고 태그 문자를 치환 | 프롬프트 인젝션 방어 |
| API 키가 없어도 서버는 시작 | AI 외의 기능은 키 없이 쓸 수 있게 |
| 잘린 LLM 답변은 실패 처리 | 불완전한 요약을 성공으로 보이지 않게 |
| 소수→정수, 숫자→enum 변환 거부 | 잘못된 입력을 조용히 바꾸지 않기 위해 |
| 탭 화면을 `hidden`으로 숨김 | 입력 중인 글과 AI 요약을 남기기 위해 |
| 시험 D-Day는 `localStorage`에 저장 | 백엔드 API 없이 브라우저에서만 관리 |
