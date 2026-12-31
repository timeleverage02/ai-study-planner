import { ask, line } from './gemini.mjs';

// 질문은 세 번 모두 똑같다. 함께 보여 주는 자료만 바꾼다.
const QUESTION = 'DB 시험은 언제이고, 서술형으로 나오는 주제는 뭐야? 두 문장 이내로 답해.';

const RIGHT_NOTE = `[노트: DB 시험 안내]
시험은 2월 5일 금요일 오전 10시. 범위는 트랜잭션까지.
서술형은 "격리 수준"에서 한 문제 나온다고 하셨다.`;

const WRONG_NOTE = `[노트: 네트워크 정리]
TCP는 연결을 맺고 데이터를 보낸다. UDP는 연결 없이 빠르게 보낸다.`;

line('① 질문만 보내기');
console.log(await ask(QUESTION));

line('② 맞는 노트를 붙여 보내기');
console.log(await ask(`${RIGHT_NOTE}\n\n질문: ${QUESTION}`));

line('③ 엉뚱한 노트를 붙여 보내기');
console.log(await ask(`${WRONG_NOTE}\n\n질문: ${QUESTION}`));
