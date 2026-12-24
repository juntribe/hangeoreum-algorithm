// 배우기: 왼쪽 목록(기초 0~2 → 자료구조 → 알고리즘 구현 → CS)과 오른쪽 내용. 묶음은 learnMenu.js가 정한다.
import BeginnerPath, { ToolCard } from './BeginnerPath.jsx';
import ImplementationCourse from './implementation/ImplementationCourse.jsx';
import ComplexityLesson from './complexity/ComplexityLesson.jsx';
import { LESSON_TABS } from './complexity/complexity.js';
import ThinkingBasics from './step0/ThinkingBasics.jsx';
import WhyPage from './why/WhyPage.jsx';
import CsLab from './cs/CsLab.jsx';
import DataLab from './lab/DataLab.jsx';
import { STRUCTURES } from './structures.js';
import { ALGORITHMS, STRUCTURE_STEPS, structureMenu, structurePlace, toolLessons } from './learnMenu.js';
import { STEP0 } from './step0/problems.js';
import { CARD_TOOLS, STARTER_TOOLS, UNLOCK_COUNT, learnedCount } from './onboarding.js';
import { toolLabel } from './judgments.js';
import { go, complexityHref, csHref, implementationHref, toolHref, whyHref } from '../routes.js';

function LearnNav({ route, learned, step0Solved, complexity }) {
  const here = (sub, id = null) => (route.sub === sub && (id === null || route.id === id) ? 'page' : undefined);
  const place = structurePlace(route);
  const inAlgorithms = route.sub === 'implementation' && !place;
  return (
    <nav className="learn-nav" aria-label="배우기">
      <p className="learn-group">기초 <small>차례대로</small></p>
      <a href="#/learn/step0" aria-current={here('step0')}><span>0. 생각 기초</span><small>{step0Solved.length}/{STEP0.length}</small></a>
      <a href={complexityHref()} aria-current={here('complexity')}><span>1. 시간 복잡도</span><small>{complexity.length}/{LESSON_TABS.length}</small></a>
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
      <p className="learn-group">더 깊이 <small>보고 싶은 것부터</small></p>
      <a href={whyHref()} className={place ? 'open' : undefined}><span>자료구조</span><small>{STRUCTURES.length}</small></a>
      {place && (
        <ul className="learn-sub">
          {structureMenu(place.step).map(item => (
            <li key={item.id}><a href={item.href} aria-current={item.id === place.id ? 'page' : undefined}>{item.name}</a></li>
          ))}
        </ul>
      )}
      <a href={implementationHref(ALGORITHMS[0].id)} className={inAlgorithms ? 'open' : undefined}><span>알고리즘 구현</span><small>{ALGORITHMS.length}</small></a>
      {inAlgorithms && (
        <ul className="learn-sub">
          {ALGORITHMS.map(item => (
            <li key={item.id}><a href={implementationHref(item.id)} aria-current={here('implementation', item.id)}>{item.name}</a></li>
          ))}
        </ul>
      )}
      <a href={csHref()} aria-current={here('cs')}>CS 실험실</a>
    </nav>
  );
}

// 자료구조 화면 위의 세 걸음. 지금 어디인지와 다음에 볼 화면을 보여 준다.
function StructureSteps({ place }) {
  const structure = STRUCTURES.find(item => item.id === place.id);
  if (!structure) return null;
  return (
    <nav className="structure-steps" aria-label={structure.name + ' 배우는 순서'}>
      {STRUCTURE_STEPS.map((step, index) => (
        <a key={step.id} href={step.href(structure)} aria-current={step.id === place.step ? 'step' : undefined}><span>{index + 1}</span>{step.label}</a>
      ))}
    </nav>
  );
}

// 도구 하나를 크게: 카드 + 더 배울 화면 + 앞뒤 도구로 이동.
function ToolPage({ item, learned, onLearn, resets, onTry, onPractice }) {
  const lessons = toolLessons(item.tool);
  const index = CARD_TOOLS.indexOf(item);
  const prev = CARD_TOOLS[index - 1];
  const next = CARD_TOOLS[index + 1];
  const starter = STARTER_TOOLS.includes(item);
  return (
    <div className="tool-page">
      <p className="mute">{starter ? `체험 도구 ${index + 1}/${UNLOCK_COUNT}` : '자료구조 더 만나기 (잠금 조건에 세지 않아요)'}</p>
      <ul className="tool-cards one">
        <ToolCard key={item.tool + ':' + resets} item={item} learned={learned} onLearn={onLearn} onTry={onTry} onPractice={onPractice} />
      </ul>
      {lessons.length > 0 && (
        <nav className="structure-links" aria-label={toolLabel(item.tool) + ' 더 깊이 보기'}>
          <b>더 깊이 보기</b>
          {lessons.map(({ href, label }) => <a className="pn-link" key={href} href={href}>{label}</a>)}
        </nav>
      )}
      <div className="runbar tool-steps">
        {prev && <a className="pn-link" href={toolHref(prev.tool)}>◀ {toolLabel(prev.tool)}</a>}
        <a className="pn-link" href={toolHref()}>도구 도감 전체</a>
        {next && <a className="pn-link" href={toolHref(next.tool)}>{toolLabel(next.tool)} ▶</a>}
      </div>
    </div>
  );
}

export default function LearnPage({ route, level, learned, onLearn, resets, step0Solved, onSolved, complexity, onComplexity, onTry, onPractice }) {
  const tool = route.sub === 'tools' && CARD_TOOLS.find(item => item.tool === route.id);
  const place = structurePlace(route);
  let body;
  if (route.sub === 'complexity') {
    body = <ComplexityLesson tabId={route.id} onDone={onComplexity} />;
  } else if (route.sub === 'implementation') {
    body = <ImplementationCourse pageId={route.id} view={route.view} />;
  } else if (route.sub === 'why') {
    body = <WhyPage id={route.id} />;
  } else if (route.sub === 'lab') {
    body = <DataLab initial={route.id} />;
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
      <LearnNav route={route} learned={learned} step0Solved={step0Solved} complexity={complexity} />
      <div className="learn-body">{place && <StructureSteps place={place} />}{body}</div>
    </div>
  );
}
