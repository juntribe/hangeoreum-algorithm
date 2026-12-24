// 배우기: 왼쪽 목록(0단계 · 도구 도감 · 경주 모음)과 오른쪽 내용. 새 학습 기능은 여기 한 칸으로 들어온다.
import BeginnerPath, { ToolCard } from './BeginnerPath.jsx';
import ImplementationCourse from './implementation/ImplementationCourse.jsx';
import ComplexityLesson from './complexity/ComplexityLesson.jsx';
import { LESSON_TABS } from './complexity/complexity.js';
import ThinkingBasics from './step0/ThinkingBasics.jsx';
import ListRace from './race/ListRace.jsx';
import { RACES, racesFor } from './race/races.js';
import CsLab from './cs/CsLab.jsx';
import DataLab from './lab/DataLab.jsx';
import { LABS, labFor } from './lab/labs.js';
import { STEP0 } from './step0/problems.js';
import { CARD_TOOLS, STARTER_TOOLS, UNLOCK_COUNT, learnedCount } from './onboarding.js';
import { toolLabel } from './judgments.js';
import { go, complexityHref, csHref, implementationHref, labHref, raceHref, toolHref } from '../routes.js';

function LearnNav({ route, learned, step0Solved }) {
  const here = (sub, id = null) => (route.sub === sub && (id === null || route.id === id) ? 'page' : undefined);
  return (
    <nav className="learn-nav" aria-label="배우기">
      <a href="#/learn/step0" aria-current={here('step0')}><span>0. 생각 기초</span><small>{step0Solved.length}/{STEP0.length}</small></a>
      <a href={complexityHref()} aria-current={here('complexity')}><span>1. 시간 복잡도</span><small>{LESSON_TABS.length}</small></a>
      <a href={toolHref()} aria-current={route.sub === 'tools' && !route.id ? 'page' : undefined}>
        <span>2. 도구 도감</span><small>{learnedCount(learned)}/{UNLOCK_COUNT}</small>
      </a>
      {route.sub === 'tools' && (
        <ul className="learn-sub">
          {CARD_TOOLS.map(item => (
            <li key={item.tool}>
              <a href={toolHref(item.tool)} aria-current={here('tools', item.tool)}>
                {toolLabel(item.tool)}{learned.includes(item.tool) ? ' ✓' : ''}
              </a>
            </li>
          ))}
        </ul>
      )}
      <a href="#/learn/race" aria-current={here('race')}><span>list로만 풀면? 경주 모음</span><small>{RACES.length}</small></a>
      <a href={labHref()} aria-current={here('lab')}><span>자료구조 실험실</span><small>{LABS.length}</small></a>
      <a href={implementationHref()} aria-current={here('implementation')}>알고리즘 구현 과정</a>
      <a href={csHref()} aria-current={here('cs')}>CS 실험실</a>
    </nav>
  );
}

// 도구 하나를 크게: 카드 + 그 도구의 list 경주 + 앞뒤 도구로 이동.
function ToolPage({ item, learned, onLearn, resets, onTry, onPractice }) {
  const races = racesFor(item.tool);
  const lab = labFor(item.tool);
  const index = CARD_TOOLS.indexOf(item);
  const prev = CARD_TOOLS[index - 1];
  const next = CARD_TOOLS[index + 1];
  const starter = STARTER_TOOLS.includes(item);
  return (
    <div className="tool-page">
      <p className="mute">{starter ? `체험 도구 ${index + 1}/${UNLOCK_COUNT}` : '자료구조 더 만나기 (잠금 조건에 세지 않아요)'}</p>
      <ul className="tool-cards one">
        <ToolCard key={item.tool + ':' + resets} item={item} learned={learned} onLearn={onLearn} onTry={onTry} onPractice={onPractice}
          onRace={id => document.getElementById('race-' + id)?.scrollIntoView({ behavior: 'smooth' })} />
      </ul>
      {lab && (
        <p className="lab-link"><a className="pn-link" href={labHref(lab.id)}>자료구조 실험실에서 {lab.title} 직접 해 보기 ▶</a></p>
      )}
      {races.map(race => (
        <div key={race.id} id={'race-' + race.id}>
          <ListRace initial={race.id} pool={[race]} title={`list로만 풀면? · ${race.title}`} />
        </div>
      ))}
      <div className="runbar tool-steps">
        {prev && <a className="pn-link" href={toolHref(prev.tool)}>◀ {toolLabel(prev.tool)}</a>}
        <a className="pn-link" href={toolHref()}>도구 도감 전체</a>
        {next && <a className="pn-link" href={toolHref(next.tool)}>{toolLabel(next.tool)} ▶</a>}
      </div>
    </div>
  );
}

export default function LearnPage({ route, level, learned, onLearn, resets, step0Solved, onSolved, onTry, onPractice }) {
  const tool = route.sub === 'tools' && CARD_TOOLS.find(item => item.tool === route.id);
  let body;
  if (route.sub === 'complexity') {
    body = <ComplexityLesson tabId={route.id} />;
  } else if (route.sub === 'implementation') {
    body = <ImplementationCourse pageId={route.id} view={route.view} />;
  } else if (route.sub === 'race') {
    body = <ListRace initial={route.id} onChoose={id => go(raceHref(id))} />;
  } else if (route.sub === 'lab') {
    body = <DataLab initial={route.id} onChoose={id => go(labHref(id))} />;
  } else if (route.sub === 'cs') {
    body = <CsLab exampleId={route.id} />;
  } else if (tool) {
    body = <ToolPage item={tool} learned={learned} onLearn={onLearn} resets={resets} onTry={onTry} onPractice={onPractice} />;
  } else if (route.sub === 'tools') {
    body = <BeginnerPath level={level} learned={learned} hrefOf={toolHref} />;
  } else {
    body = <ThinkingBasics level={level} solved={step0Solved} onSolved={onSolved} onFinish={() => go(complexityHref())} onTry={onTry} />;
  }
  return (
    <div className="learn-layout">
      <LearnNav route={route} learned={learned} step0Solved={step0Solved} />
      <div className="learn-body">{body}</div>
    </div>
  );
}
