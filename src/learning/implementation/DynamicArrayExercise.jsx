import JavaExercise from './JavaExercise.jsx';
import { dynamicArrayCases, dynamicArraySolution, dynamicArraySource, dynamicArrayStarter } from './dynamicArray.js';

export default function DynamicArrayExercise() {
  return (
    <JavaExercise draftKey="hg-dynamic-array-java-v1" starter={dynamicArrayStarter} sourceOf={dynamicArraySource}
      cases={dynamicArrayCases} solution={dynamicArraySolution} title="Java로 add와 get 구현하기" instruction="data와 size를 사용해 두 메서드의 빈 부분을 채워 보세요.">
      <ul className="implementation-rules">
        <li>처음에는 용량이 2인 배열과 <code>size = 0</code>으로 시작해요.</li>
        <li><code>add</code>는 빈칸이 없을 때만 용량을 두 배로 늘려요. 값을 순서대로 복사한 뒤 새 값을 맨 뒤에 넣어요.</li>
        <li><code>get</code>은 0부터 세는 인덱스의 값을 돌려줘요. 채점에는 저장된 값의 범위 안에 있는 인덱스만 들어와요.</li>
      </ul>
      <details className="hint">
        <summary>배열을 늘리는 힌트</summary>
        <p><code>size == data.length</code>일 때 새 배열을 만드세요. <code>0</code>부터 <code>size - 1</code>까지 복사한 다음 <code>data</code>를 새 배열로 바꾸면 돼요.</p>
      </details>
      <p className="mute implementation-methods">채점기는 두 메서드를 여러 번 호출하고 값, 저장 개수, 배열 길이를 검사해요.</p>
    </JavaExercise>
  );
}
