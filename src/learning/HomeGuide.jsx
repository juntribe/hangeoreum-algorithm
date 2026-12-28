// 홈 = 학습 길잡이. 처음 오면 수준부터 고르고, 고른 뒤에는 '다음 할 일' 하나와 5칸 지도를 보여 준다.
import { STEP0 } from './step0/problems.js';
import { step0Done } from './step0/progress.js';
import { LESSON_TABS } from './complexity/complexity.js';
import { complexityDone } from './complexity/complexityProgress.js';
import { complexityHref } from '../routes.js';
import { LEVELS, UNLOCK_COUNT, isUnlocked, learnedCount } from './onboarding.js';
import { nextStep, solvedCount } from './nextStep.js';

function LevelChoice({ onLevel }) {
  return (
    <section className="lesson-dialog lesson-page home-start" aria-labelledby="homeTitle">
      <h2 id="homeTitle">어디서 시작할까요?</h2>
      <p className="mute">나중에 위쪽 '내 수준'에서 언제든 바꿀 수 있어요.</p>
      <div className="home-levels">
        {LEVELS.map(item => (
          <button key={item.id} type="button" className="home-level" onClick={() => onLevel(item.id)}>
            <b>{item.label}</b>
            <span>{item.about}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function Stop({ n, title, about, count, ratio, state, note, onOpen }) {
  return (
    <li className={'home-stop ' + state}>
      <button type="button" onClick={onOpen} aria-current={state === 'now' ? 'step' : undefined}>
        <span className="home-stop-head"><span className="n">{n}</span><b>{title}</b>{state === 'locked' && ' 🔒'}</span>
        <span className="home-stop-about">{about}</span>
        <span className="home-bar" aria-hidden="true"><i style={{ width: Math.round(ratio * 100) + '%' }} /></span>
        <span className="home-stop-count">{count}{note && ' · ' + note}</span>
      </button>
    </li>
  );
}

export default function HomeGuide({ level, onLevel, learned, skipLock, step0Solved, complexity, problems, progress, titleOf, recentProblem, onTry, onSelect, onResume, onTools, go }) {
  if (!level) return <LevelChoice onLevel={onLevel} />;
  const next = nextStep({ level, step0Solved, complexity, learned, problems, progress });
  const count = learnedCount(learned);
  const solved = solvedCount(problems, progress);
  const unlocked = isUnlocked(level, learned, skipLock);

  function runNext() {
    if (next.href) go(next.href);
    else if (next.tryId) onTry(next.tryId);
    else if (next.resume) onResume();
    else onSelect(next.problemId);
  }

  const stateOf = (n, done) => (n === next.stop ? 'now' : done ? 'done' : '');
  const map = (
    <ol className="home-map">
      <Stop n={0} title="생각 기초" about="코드 없이 순서·값·흐름을 생각해요."
        count={`${step0Solved.length}/${STEP0.length}`} ratio={step0Solved.length / STEP0.length}
        state={stateOf(0, step0Done(step0Solved))} onOpen={() => go('#/learn/step0')} />
      <Stop n={1} title="시간 복잡도" about="코드가 몇 걸음 일하는지 세고, 통과할지 미리 판단해요."
        count={`${complexity.length}/${LESSON_TABS.length}`} ratio={complexity.length / LESSON_TABS.length}
        state={stateOf(1, complexityDone(complexity))} onOpen={() => go(complexityHref())} />
      <Stop n={2} title="도구 만나기" about="도구 카드를 3D로 체험하고 확인 문제를 풀어요. 왜 필요한지도 여기서 봐요."
        count={`${count}/${UNLOCK_COUNT} 익힘`} ratio={count / UNLOCK_COUNT}
        state={stateOf(2, count >= UNLOCK_COUNT)} onOpen={onTools} />
      <Stop n={3} title="문제 풀기" about="생각하기 → 코드 쓰기 → 풀이 보기 순서로 풀어요."
        count={`${solved}/${problems.length} 통과`} ratio={solved / problems.length}
        state={stateOf(3, false)} note="언제든 시작 가능" onOpen={() => go('#/problems')} />
      <Stop n={4} title="빠른 판단 연습" about="문제만 보고 꺼낼 도구를 빨리 골라요. 웹 실무 상황도 섞여요."
        count={unlocked ? '열림' : `도구 ${UNLOCK_COUNT}개 익히면 열려요`} ratio={unlocked ? 1 : 0}
        state={unlocked ? stateOf(4, false) : 'locked'} onOpen={() => go('#/drill')} />
    </ol>
  );

  return (
    <section className="home" aria-labelledby="homeNextTitle">
      <button type="button" className="home-next" onClick={runNext}>
        <span>
          <small>다음 할 일</small>
          <b id="homeNextTitle">{next.title}{next.problemId && ': ' + titleOf(next.problemId)}</b>
          <span>{next.about}</span>
        </span>
        <span className="home-next-go" aria-hidden="true">시작 ▶</span>
      </button>
      {level === 'familiar' ? (
        <>
          <ul className="home-shortcuts">
            <li><button type="button" disabled={!recentProblem} onClick={onResume}><b>{recentProblem?.label ?? '이어서 풀기'}</b><span>{recentProblem?.title ?? '아직 푼 문제가 없어요'}</span></button></li>
            <li><button type="button" onClick={() => go('#/problems')}><b>주제별 문제</b><span>{solved}/{problems.length} 통과 · 검색과 필터</span></button></li>
            <li><button type="button" onClick={() => go('#/drill')}><b>빠른 판단 연습</b><span>문제만 보고 도구 고르기</span></button></li>
          </ul>
          <details className="home-map-wrap">
            <summary>학습 지도 보기 (생각 기초 → 시간 복잡도 → 도구 → 문제 → 판단 연습)</summary>
            {map}
          </details>
        </>
      ) : map}
    </section>
  );
}
