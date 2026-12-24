// CS 실험실의 단계별 이야기. 한 단계(frame)는 { say, question?, flow?, lanes?, panels?, at? } 꼴이고 StoryLab.jsx가 그린다.
//   lanes·flow: 순서도. flow = [{ from, to, text, state }], from과 to가 같으면 그 자리에서 하는 일이다.
//   panels: { title, note, kind: 'items' | 'table' | 'code' | 'text', ... } 상태판
//   at: 핵심 코드에서 강조할 줄 이름
// state: 'now' 이번에 바뀐 것, 'bad' 문제가 된 것, 'old' 지나간 것
export const ask = (prompt, options, answer, explanation, hint) => ({
  prompt, options: options.map(value => ({ value, label: String(value) })), answer, explanation, hint,
});

export const items = (title, list, note, empty = '비어 있음') => ({ kind: 'items', title, list, note, empty });
export const table = (title, columns, rows, note) => ({ kind: 'table', title, columns, rows, note });
export const code = (title, lines, now, note) => ({ kind: 'code', title, lines, now, note });
export const text = (title, body, note) => ({ kind: 'text', title, body, note });

// 메시지가 쌓이는 순서도 이야기. send를 부를 때마다 한 단계가 늘고, 이번 메시지만 강조된다.
export function sequence(lanes) {
  const frames = [];
  let flow = [];
  const past = () => flow.map(message => ({ ...message, now: false }));
  return {
    frames,
    note(say, extra = {}) { frames.push({ say, lanes, flow: past(), ...extra }); },
    send(from, to, label, say, { state, ...extra } = {}) {
      flow = [...past(), { from, to, text: label, state, now: true }];
      frames.push({ say, lanes, flow, ...extra });
    },
  };
}
