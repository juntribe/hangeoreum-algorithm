// 브라우저마다 하루 AI 요청 횟수를 센다. 무료 한도를 한 사람이 다 쓰지 않게 하는 첫 번째 울타리다.
// 브라우저 저장소라 사용자가 지우면 초기화된다. 진짜 막는 일은 App Check와 콘솔의 사용자당 한도가 한다(docs/ai-review.md).

export const DAILY_LIMIT = 5;
const KEY = 'hg-ai-review-quota';

const today = (now = new Date()) => {
  const p = n => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
};

function read(storage, now) {
  try {
    const saved = JSON.parse(storage.getItem(KEY) ?? 'null');
    if (saved && saved.day === today(now) && Number.isInteger(saved.used)) return saved;
  } catch {
    // 저장소를 못 읽으면 오늘 처음 쓰는 것으로 본다.
  }
  return { day: today(now), used: 0 };
}

export function remainingToday(storage = globalThis.localStorage, now = new Date(), limit = DAILY_LIMIT) {
  if (!storage) return limit;
  return Math.max(0, limit - read(storage, now).used);
}

// 한 번 쓴 것으로 기록하고 남은 횟수를 돌려준다.
export function spendOne(storage = globalThis.localStorage, now = new Date(), limit = DAILY_LIMIT) {
  if (!storage) return limit - 1;
  const state = read(storage, now);
  state.used += 1;
  try {
    storage.setItem(KEY, JSON.stringify(state));
  } catch {
    // 저장이 막혀도 이번 요청은 진행한다.
  }
  return Math.max(0, limit - state.used);
}

// 요청이 무료 한도에 걸려 답을 못 받았을 때 쓴 횟수 하나를 돌려준다.
export function refundOne(storage = globalThis.localStorage, now = new Date(), limit = DAILY_LIMIT) {
  if (!storage) return limit;
  const state = read(storage, now);
  state.used = Math.max(0, state.used - 1);
  try {
    storage.setItem(KEY, JSON.stringify(state));
  } catch {
    // 저장이 막히면 그대로 둔다.
  }
  return Math.max(0, limit - state.used);
}
