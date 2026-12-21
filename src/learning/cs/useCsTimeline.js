import { useState } from 'react';

export function useCsTimeline(last) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  return {
    index, last, answer: answers[index],
    choose: value => setAnswers(previous => ({ ...previous, [index]: value })),
    go: setIndex,
    reset() {
      setIndex(0);
      setAnswers({});
    },
  };
}
