import { useMemo, useState } from 'react';
import { csHref } from '../../../routes.js';
import CoreCode from '../../implementation/CoreCode.jsx';
import { CsPlayback } from '../CsPlayback.jsx';
import { useCsTimeline } from '../useCsTimeline.js';
import InterviewTalk from './InterviewTalk.jsx';
import './stories.css';

function Flow({ lanes, flow }) {
  const place = ({ from, to }) => ({ gridColumn: from === to ? `${from * 2 + 1} / span 2` : `${Math.min(from, to) * 2 + 2} / ${Math.max(from, to) * 2 + 2}` });
  return (
    <div className="story-flow" style={{ '--lanes': lanes.length }}>
      <div className="story-lanes">{lanes.map(name => <b key={name}>{name}</b>)}</div>
      <ol aria-label="주고받은 순서">
        {flow.map((message, i) => (
          <li key={i} style={place(message)} data-dir={message.from === message.to ? 'self' : message.from < message.to ? 'right' : 'left'}
            data-state={message.state} aria-current={message.now ? 'step' : undefined}>
            <span className="sr">{lanes[message.from]}{message.from === message.to ? '에서' : `에서 ${lanes[message.to]}로`}: </span>{message.text}
          </li>
        ))}
      </ol>
    </div>
  );
}

function PanelBody({ panel }) {
  if (panel.kind === 'items') return panel.list.length
    ? <ul className="story-items">{panel.list.map((item, i) => <li key={i} data-state={item.state}>{item.text}</li>)}</ul>
    : <p className="mute">{panel.empty}</p>;
  if (panel.kind === 'text') return <pre className="story-message">{panel.body}</pre>;
  if (panel.kind === 'code') return (
    <pre className="cs-code"><code>{panel.lines.map((line, i) => (
      <span key={i} className="story-sql" aria-current={i === panel.now ? 'step' : undefined}>{line}</span>
    ))}</code></pre>
  );
  return (
    <div className="cs-lab-table-scroll">
      <table className="cs-cache-table">
        <thead><tr>{panel.columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{panel.rows.map((row, i) => <tr key={i} data-state={row.state}>{row.cells.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

const Panel = ({ panel }) => (
  <section className={'cs-panel story-' + panel.kind} aria-label={panel.title}>
    <h3>{panel.title} {panel.note && <small>{panel.note}</small>}</h3>
    <div className={panel.kind === 'code' ? undefined : 'cs-lab-panel-body'}><PanelBody panel={panel} /></div>
  </section>
);

function Track({ title, list, index }) {
  return (
    <ol className="lru-requests" aria-label={title}>
      {list.map((name, i) => <li key={i} data-past={i < index || undefined} aria-current={i === index ? 'step' : undefined}>{name}</li>)}
    </ol>
  );
}

function StoryRun({ frames, core }) {
  const timeline = useCsTimeline(frames.length - 1);
  const frame = frames[timeline.index];
  return (
    <>
      {frame.track && <Track {...frame.track} />}
      <div className={frame.lanes ? 'story-stage story-with-flow' : 'story-stage'}>
        {frame.lanes && <Flow lanes={frame.lanes} flow={frame.flow} />}
        <div className="story-panels">{frame.panels.map(panel => <Panel key={panel.title} panel={panel} />)}</div>
      </div>
      <p className="cs-step" role="status">{frame.say}</p>
      <CsPlayback timeline={timeline} question={frame.question} />
      {frame.result && <p className="cs-step story-result" role="status">{frame.result}</p>}
      {core && <CoreCode code={core} title={core.title} now={frame.at} />}
    </>
  );
}

export function StoryLinks({ links }) {
  return (
    <div className="cs-links">
      {links.map(({ cs, href, label }) => cs
        ? <a key={label} className="pn-link" href={csHref(cs)}>{label}</a>
        : <a key={label} href={href} target="_blank" rel="noreferrer">{label}</a>)}
    </div>
  );
}

export default function StoryLab({ story }) {
  const [selected, setSelected] = useState(story.examples[0].id);
  const [variants, setVariants] = useState({});
  const example = story.examples.find(item => item.id === selected);
  const variant = variants[selected] ?? example.variants?.[0].id;
  const frames = useMemo(() => example.build(variant), [example, variant]);
  return (
    <>
      <p className="cs-situation">{story.situation}</p>
      <div className="cs-lab-input story-pick">
        <label>{story.pick} <select value={selected} onChange={event => setSelected(event.target.value)}>
          {story.examples.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select></label>
        {example.variants && (
          <div className="cs-answers" role="group" aria-label={example.variantLabel}>
            <span>{example.variantLabel}</span>
            {example.variants.map(item => (
              <button type="button" key={item.id} aria-pressed={item.id === variant} onClick={() => setVariants({ ...variants, [selected]: item.id })}>{item.label}</button>
            ))}
          </div>
        )}
      </div>
      <StoryRun key={`${selected}/${variant}`} frames={frames} core={story.core} />
      {story.notes.map(note => <p key={note} className="mute cs-lab-note">{note}</p>)}
      <InterviewTalk id={story.id} />
      <StoryLinks links={story.links} />
    </>
  );
}
