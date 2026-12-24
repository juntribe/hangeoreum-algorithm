import { implementationHref, labHref, whyHref } from '../routes.js';
import { labById } from './lab/labs.js';
import { COST_HELP, structureOf } from './structures.js';
import { whyFor } from './why/why.js';

export function CostTable({ costs, note }) {
  return (
    <>
      <table className="race-table why-costs">
        <thead><tr><th scope="col">하는 일</th><th scope="col">비용</th><th scope="col">왜 그럴까</th></tr></thead>
        <tbody>
          {costs.map(({ op, cost, why }) => <tr key={op}><th scope="row">{op}</th><td><b>{cost}</b></td><td>{why}</td></tr>)}
        </tbody>
      </table>
      <p className="mute">{COST_HELP}{note && ' ' + note}</p>
    </>
  );
}

// 같은 자료구조를 다루는 다른 두 화면으로 가는 길. here: 지금 화면('why' | 'lab' | 'course')
export function StructureLinks({ id, here }) {
  const { name, course } = structureOf(id);
  const links = [
    { page: 'why', href: whyFor(id) && whyHref(id), label: `${name}, 왜 쓸까?` },
    { page: 'lab', href: labById(id) && labHref(id), label: `실험실에서 ${name} 직접 해 보기` },
    { page: 'course', href: implementationHref(course), label: `${name}의 속을 코드로 만들기` },
  ].filter(link => link.page !== here && link.href);
  return (
    <nav className="structure-links" aria-label={name + ' 더 보기'}>
      {links.map(({ page, href, label }) => <a className="pn-link" key={page} href={href}>{label}</a>)}
    </nav>
  );
}

// 실험실과 구현 과정에 함께 보이는 연산 비용. '왜'는 자기 순서대로 CostTable을 따로 쓴다.
export function StructureCosts({ id }) {
  const { name, costs, note } = structureOf(id);
  return (
    <section className="structure-costs" aria-label={name + ' 연산 비용'}>
      <h3>{name}, 연산마다 얼마나 걸릴까요?</h3>
      <CostTable costs={costs} note={note} />
    </section>
  );
}
