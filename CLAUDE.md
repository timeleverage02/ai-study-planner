# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 기술 스택
- 백엔드: Java 21, Spring Boot 4, Spring Data JPA, MariaDB 11.8, Gemini API
- 프론트: React 19, TypeScript, Vite

## 명령어
```bash
docker compose up -d                 # DB (저장소 루트)
set -a; source .env; set +a          # Spring은 .env를 읽지 않는다 (루트)
cd backend && ./gradlew bootRun      # 백엔드 :8080
cd backend && ./gradlew compileJava  # 컴파일
cd backend && ./gradlew test         # DB가 떠 있어야 통과
cd frontend && npm run dev           # 프론트 :5173 (/api는 :8080으로 프록시)
cd frontend && npm run build         # 타입 검사 + 빌드
```

## 백엔드 규칙
- 패키지는 기능별로 나누고 Controller → Service → Repository 순서를 지킨다.
- 컨트롤러는 엔티티 대신 record DTO를 반환한다.
- Lombok은 쓰지 않는다. 의존성은 생성자 주입으로 받는다.
- 없는 자료는 `NotFoundException`을 던진다.
- 프롬프트는 `PromptTemplates`에만 둔다.
- 새 라이브러리는 추가하기 전에 먼저 물어본다.

## 프론트 규칙
- API 호출은 `src/api.ts`에만 둔다.
- 타입만 가져올 때는 `import type`을 쓴다.
- 새 스타일을 만들기 전에 `App.css`와 `ui.css`의 기존 클래스를 쓴다 (화면 클래스는 주로 `ui.css`).

## 작업 방식
- 큰 작업은 계획을 먼저 보여 준다.
- `docs/specs/`에 해당 기능 명세가 있으면 먼저 읽고 그대로 만든다.
- 명세와 다르게 해야 하면 먼저 물어보고, 명세부터 고친 뒤 구현한다.
- 새 API를 만들면 `docs/api-spec.md`와 `src/api.ts`도 함께 고친다.
- 작업이 끝나면 바꾼 파일을 표로 알려 준다.
- 비밀 정보(비밀번호, API 키)를 코드, 문서, 출력에 넣지 않는다.

## Git 규칙
- 커밋 메시지는 한글로, 변경 이유를 포함해 작성한다.
- push는 내가 요청했을 때만 한다.
- push 전에 git status와 git diff로 변경 내용을 확인한다.
- .env, 비밀번호, API 키 파일은 커밋하지 않는다.
- force push는 하지 않는다.

## 참고 문서
- 구조와 설계 결정: @docs/architecture.md
- API 목록: docs/api-spec.md
