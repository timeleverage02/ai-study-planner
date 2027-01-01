import { ask } from './gemini.mjs';

// 노트를 주지 않고 질문만 보낸다 (RAG가 없을 때의 모습)
console.log(await ask(process.argv[2] ?? '내 노트에서 팬텀 리드는 어디서 막힌다고 했지?'));
