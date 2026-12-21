import { useState } from 'react';
import { csHref, implementationHref, labHref } from '../../routes.js';
import { dynamicArraySteps } from './dynamicArray.js';
import { CircularQueueExercise, CircularQueueTrace } from './CircularQueueLesson.jsx';
import { MergeSortExercise, MergeSortTrace } from './MergeSortLesson.jsx';
import { QuickSortExercise, QuickSortTrace } from './QuickSortLesson.jsx';
import { HeapExercise, HeapTrace } from './HeapLesson.jsx';
import { BstExercise, BstTrace } from './BstLesson.jsx';
import { HashTableExercise, HashTableTrace } from './HashTableLesson.jsx';
import { AdvancedExercise, AdvancedTrace } from './AdvancedLesson.jsx';
import { advancedLessons } from './advancedLessons.js';
import { InsertionSortExercise, InsertionSortTrace } from './InsertionSortLesson.jsx';
import { BinarySearchExercise, BinarySearchTrace } from './BinarySearchLesson.jsx';
import { LinkedListExercise, LinkedListTrace } from './LinkedListLesson.jsx';
import DynamicArrayExercise from './DynamicArrayExercise.jsx';
import './implementation.css';

const resizeCosts = dynamicArraySteps.filter(step => step.copied > 0).map(step => step.copied);

function DynamicArrayTrace() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const step = dynamicArraySteps[index];
  const next = dynamicArraySteps[index + 1];
  const size = step.values.length;
  const predicting = next && size === step.capacity;
  const answer = answers[index];
  const correct = predicting && answer === size;
  const options = size === 2 ? [size, 0, size * 2] : size === 4 ? [size * 2, 0, size] : [0, size, size * 2];

  function reset() {
    setIndex(0);
    setAnswers({});
  }

  return (
    <>
      <div className="implementation-workspace">
        <section className="implementation-card" aria-labelledby="array-cells">
          <h3 id="array-cells">배열의 칸</h3>
          <ol className="implementation-cells">
            {Array.from({ length: step.capacity }, (_, i) => (
              <li key={i} data-state={i < step.copied ? 'copied' : i === size - 1 ? 'added' : undefined}>
                <span>{i}번</span>
                <b>{i < size ? step.values[i] : '빈칸'}</b>
                <small>{i < step.copied ? '복사' : i === size - 1 ? '추가' : '\u00a0'}</small>
              </li>
            ))}
          </ol>
          <p className="implementation-state">
            <span>저장한 값 <b>{size}개</b></span><span>용량 <b>{step.capacity}칸</b></span>
            <span>이번 복사 <b>{step.copied}번</b></span><span>누적 복사 <b>{step.totalCopies}번</b></span>
          </p>
        </section>
        <section className="implementation-card" aria-labelledby="array-action">
          <h3 id="array-action">값을 하나씩 추가하기</h3>
          <p className="mute">빈칸이 있으면 바로 넣어요. 배열이 꽉 차면 두 배 크기의 배열로 기존 값을 복사하고 새 값을 넣어요.</p>
          <p role="status" aria-atomic="true" className="implementation-message">
            {step.copied > 0 && `${step.copied}개를 새 배열에 옮겼어요. `}
            {size > 0 && `추가한 값은 ${step.values.at(-1)}입니다. `}
            {next ? <>다음에 넣을 값은 <b>{next.values.at(-1)}</b>입니다.</> : '모든 값을 넣었어요.'}
          </p>
          <div className="runbar">
            <button type="button" disabled={index === 0} onClick={reset}>처음부터</button>
            <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>이전 단계</button>
            <button type="button" className="go" disabled={!next || (predicting && !correct)}
              onClick={() => setIndex(index + 1)}>값 추가</button>
          </div>
          {predicting && (
            <fieldset className="implementation-quiz">
              <legend>다음 값을 넣을 때 기존 값을 몇 개 복사할까요?</legend>
              <div className="implementation-answers">
                {options.map(option => (
                  <button type="button" key={option} aria-pressed={answer === option} aria-disabled={correct || undefined}
                    onClick={() => { if (!correct) setAnswers({ ...answers, [index]: option }); }}>{option}개</button>
                ))}
              </div>
              <p role="status" className={correct ? 'fb ok' : 'fb no'}>
                {correct ? `새 용량은 ${size * 2}칸으로 늘어나고, 기존 값 ${size}개만 복사해요.`
                  : answer !== undefined ? '현재 배열에 들어 있는 값의 개수를 확인해 보세요.' : ''}
              </p>
            </fieldset>
          )}
        </section>
      </div>
      <div className="implementation-analysis">
        <h3>추가 한 번의 비용을 어떻게 계산할까요?</h3>
        <p>이 실험에서는 <b>기존 값 한 개 복사</b>와 <b>새 값 한 개 쓰기</b>를 각각 한 번으로 셉니다.</p>
        {!next && (
          <p role="status">{size}번 추가하면서 새 값 쓰기 {size}번, 복사 <b>{resizeCosts.join(' + ')} = {step.totalCopies}번</b>으로 총 <b>{size + step.totalCopies}번</b>이 들었어요.
            용량을 두 배씩 늘리면 N번 추가할 때 누적 복사가 2N 미만이에요. 그래서 전체 비용은 <b>Θ(N)</b>, 추가 한 번당 <b>분할 상환 Θ(1)</b>입니다.</p>
        )}
      </div>
    </>
  );
}

const lessons = [
  {
    id: null,
    name: '동적 배열',
    title: '동적 배열 만들기',
    traceLabel: '확장과 복사 실험',
    Trace: DynamicArrayTrace,
    Exercise: DynamicArrayExercise,
    practice: 'add와 get 구현하러 가기',
    next: { href: implementationHref('circular-queue'), label: '원형 큐에서 배열 칸 다시 쓰기' },
    reference: '배열 리스트 구현과 분할 상환 분석을 참고해 이 실습을 구성했습니다.',
  },
  {
    id: 'circular-queue',
    name: '원형 큐',
    title: '원형 큐 만들기',
    traceLabel: '배열 큐와 비교',
    Trace: CircularQueueTrace,
    Exercise: CircularQueueExercise,
    practice: 'enqueue와 dequeue 구현하러 가기',
    next: { href: '#sushi-rail', label: '회전 초밥 레일 문제로 가기' },
    reference: '배열로 큐를 구현하고 원형으로 인덱스를 움직이는 단원을 참고했습니다.',
  },
  {
    id: 'linked-list',
    name: '연결 리스트',
    title: '연결 리스트 만들기',
    traceLabel: '배열과 연결 비교',
    Trace: LinkedListTrace,
    Exercise: LinkedListExercise,
    practice: 'insertAfter와 removeAfter 구현하러 가기',
    next: { href: '#circle-out', label: '원탁에서 차례로 빠지기 문제로 가기' },
    reference: '연결 리스트의 삽입과 삭제를 구현하는 단원을 참고했습니다.',
  },
  {
    id: 'binary-search',
    name: '이분 탐색',
    title: '이분 탐색 경계 찾기',
    traceLabel: '비교 범위 줄이기',
    Trace: BinarySearchTrace,
    Exercise: BinarySearchExercise,
    practice: 'lowerBound와 upperBound 구현하러 가기',
    next: { href: '#locker-search', label: '사물함 번호 찾기 문제로 가기' },
    reference: '반복문으로 경계를 좁히는 이분 탐색과 lower bound, upper bound 단원을 참고했습니다.',
  },
  {
    id: 'insertion-sort',
    name: '삽입 정렬',
    title: '삽입 정렬로 카드 정리하기',
    traceLabel: '카드를 한 장씩 끼워 넣기',
    Trace: InsertionSortTrace,
    Exercise: InsertionSortExercise,
    practice: 'insertionSort 구현하러 가기',
    next: { href: '#insertion-cards', label: '손에 든 카드 정리 문제로 가기' },
    related: { href: implementationHref('merge-sort'), label: '같은 카드로 병합 정렬 해 보기' },
    reference: '기초 정렬의 삽입 정렬 단원과 정렬 구간이 유지되는 성질을 참고했습니다.',
  },
  {
    id: 'merge-sort',
    name: '병합 정렬',
    title: '병합 정렬로 두 구간 합치기',
    traceLabel: '나누고 합치는 과정',
    Trace: MergeSortTrace,
    Exercise: MergeSortExercise,
    practice: 'mergeSort 구현하러 가기',
    next: { href: implementationHref('quick-sort'), label: '퀵 정렬에서 피벗으로 나눠 보기' },
    previous: { href: implementationHref('insertion-sort'), label: '같은 카드로 삽입 정렬 해 보기' },
    related: { href: csHref('return-address'), label: '재귀 호출과 반환 살펴보기' },
    reference: '병합 정렬의 구현과 분할 정복의 실행 시간 분석을 참고했습니다.',
  },
  {
    id: 'quick-sort',
    name: '퀵 정렬',
    title: '퀵 정렬에서 피벗으로 나누기',
    traceLabel: '피벗 고르고 두 구간 나누기',
    Trace: QuickSortTrace,
    Exercise: QuickSortExercise,
    practice: 'partition과 quickSort 구현하러 가기',
    next: { href: implementationHref('heap'), label: '배열로 최소 힙 만들어 보기' },
    previous: { href: implementationHref('merge-sort'), label: '병합 정렬의 분할 기준과 비교하기' },
    related: { href: csHref('return-address'), label: '재귀 호출과 반환 살펴보기' },
    reference: '로무토 분할을 사용한 퀵 정렬과 피벗 선택에 따른 실행 시간 분석을 참고했습니다.',
  },
  {
    id: 'heap',
    name: '힙',
    title: '배열로 최소 힙 만들기',
    traceLabel: '힙에 넣고 최솟값 꺼내기',
    Trace: HeapTrace,
    Exercise: HeapExercise,
    practice: 'offer와 removeMin 구현하러 가기',
    next: { href: implementationHref('bst'), label: '이진 탐색 트리로 키 찾아보기' },
    problem: { href: '#er-heap', label: '응급실 진료 순서 문제로 가기' },
    related: { href: labHref('heap'), label: '3D 실험실에서 힙 조작하기' },
    reference: '이진 힙의 배열 표현과 우선순위 큐의 삽입 및 최솟값 삭제를 참고했습니다.',
  },
  {
    id: 'bst',
    name: '이진 탐색 트리',
    title: '이진 탐색 트리 만들기',
    traceLabel: '키를 찾고 노드 연결하기',
    Trace: BstTrace,
    Exercise: BstExercise,
    practice: 'contains, insert, remove 구현하러 가기',
    next: { href: implementationHref('hash-table'), label: '해시 테이블에서 키의 자리 계산하기' },
    lab: { href: labHref('bst'), label: '3D 실험실에서 이진 탐색 트리 조작하기' },
    related: { href: csHref('return-address'), label: '재귀 호출과 반환 살펴보기' },
    reference: '이진 탐색 트리의 탐색, 삽입, 삭제와 중위 순회를 참고했습니다.',
  },
  {
    id: 'hash-table',
    name: '해시 테이블',
    title: '연결 리스트로 해시 테이블 만들기',
    traceLabel: '버킷을 고르고 키 연결하기',
    Trace: HashTableTrace,
    Exercise: HashTableExercise,
    practice: 'contains, add, remove 구현하러 가기',
    next: { href: implementationHref('union-find'), label: '유니온 파인드로 집합 합치기' },
    problem: { href: '#attendance', label: '출석부 중복 찾기 문제로 가기' },
    previous: { href: implementationHref('linked-list'), label: '연결 리스트에서 노드 연결 복습하기' },
    related: { href: labHref('hash'), label: '3D 실험실에서 해시 조작하기' },
    reference: '해시 테이블의 분리 연결법과 연결 리스트를 이용한 집합 연산을 참고했습니다.',
  },
  ...advancedLessons,
];

export default function ImplementationCourse({ pageId, view }) {
  const lesson = lessons.find(item => item.id === pageId) ?? lessons[0];
  const { id, Trace = AdvancedTrace, Exercise = AdvancedExercise } = lesson;
  const coding = id ? view === 'java' : pageId === 'java';
  const traceHref = implementationHref(id);
  const codeHref = id ? implementationHref(id, 'java') : implementationHref('java');

  return (
    <section className="lesson-dialog lesson-page implementation-course" aria-labelledby="implementation-title">
      <div className="dialog-heading">
        <div>
          <p className="implementation-course-label">알고리즘 구현 과정</p>
          <h2 id="implementation-title">{lesson.title}</h2>
        </div>
      </div>
      <nav className="implementation-nav" aria-label="알고리즘 구현 단원">
        {lessons.map(item => (
          <a key={item.name} href={implementationHref(item.id)} aria-current={item === lesson ? 'page' : undefined}>{item.name}</a>
        ))}
      </nav>
      <nav className="implementation-lesson-nav" aria-label="실습 단계">
        <a href={traceHref} aria-current={!coding ? 'page' : undefined}>{lesson.traceLabel}</a>
        <a href={codeHref} aria-current={coding ? 'page' : undefined}>Java로 직접 구현</a>
      </nav>
      <div key={lesson.name}>
        <div hidden={coding}><Trace lesson={lesson} /></div>
        <div hidden={!coding}><Exercise lesson={lesson} /></div>
      </div>
      <div className="implementation-links">
        {!coding && <a className="pn-link" href={codeHref}>{lesson.practice}</a>}
        <a className="pn-link" href={lesson.next.href}>{lesson.next.label}</a>
        {lesson.previous && <a className="pn-link" href={lesson.previous.href}>{lesson.previous.label}</a>}
        {lesson.problem && <a className="pn-link" href={lesson.problem.href}>{lesson.problem.label}</a>}
        {lesson.lab && <a className="pn-link" href={lesson.lab.href}>{lesson.lab.label}</a>}
        {lesson.related && <a className="pn-link" href={lesson.related.href}>{lesson.related.label}</a>}
        {!id || id === 'circular-queue' ? (
          <a className="pn-link" href={labHref('queue')}>큐·덱에서 배열 앞 원소를 빼 보기</a>
        ) : null}
      </div>
      <details className="hint implementation-sources">
        <summary>참고한 강의와 교재</summary>
        <p>{lesson.reference}</p>
        <ul>
          <li><a href="https://www.inflearn.com/course/algorithms-from-scra?cid=340462" target="_blank" rel="noreferrer">밑바닥부터 시작하는 알고리즘 Java편</a></li>
          <li><a href="https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/" target="_blank" rel="noreferrer">Introduction to Algorithms 4판</a></li>
        </ul>
      </details>
    </section>
  );
}
