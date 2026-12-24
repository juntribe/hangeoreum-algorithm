import { TALKS } from './talk.js';

export default function InterviewTalk({ id }) {
  const talk = TALKS[id];
  if (!talk) return null;
  return (
    <section className="cs-talk" aria-labelledby="cs-talk-title">
      <h3 id="cs-talk-title">면접에서 말해 보기</h3>
      <p className="cs-talk-question">{talk.question}</p>
      <label className="mute" htmlFor="cs-talk-mine">소리 내어 말하거나 짧게 적어 본 뒤 예시 답과 비교해 보세요. 적은 글은 저장하지 않아요.</label>
      <textarea id="cs-talk-mine" rows={3} />
      <details><summary>예시 답 보기</summary><p>{talk.answer}</p></details>
      <h4>꼬리 질문</h4>
      {talk.more.map(({ question, answer }) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
    </section>
  );
}
