import { useState } from 'react';
import { schedulingExamples, schedulingProblemId, schedulingQuestion, simulateScheduling } from './cpuScheduling.js';
import './cpuScheduling.css';

const defaultQuantum = 2;
const averageResponse = jobs => jobs.reduce((total, job) => total + job.firstStart - job.arrival, 0) / jobs.length;
const formatTime = value => Number.isInteger(value) ? String(value) : value.toFixed(1);

function Timeline({ title, result, time }) {
  const { running, ready, message } = result.frames[time];
  return (
    <section className="cs-panel cpu-policy" aria-label={title}>
      <h3>{title}</h3>
      <ol className="cpu-timeline" aria-label={`${title} 실행 순서`} style={{ '--slots': result.intervals.length }}>
        {result.intervals.map((job, start) => (
          <li key={start} data-job={start < time ? job : undefined}>
            <span aria-hidden="true">{start}</span>
            <b aria-label={`시각 ${start}~${start + 1}, ${start >= time ? '진행 전' : job ? '작업 ' + job : '유휴'}`}>
              {start >= time ? '·' : job ?? '–'}
            </b>
          </li>
        ))}
      </ol>
      <div className="cpu-policy-state">
        <p><b>CPU</b>{' '}{running ? `작업 ${running} 계속 실행` : ready.length ? '다음 작업 선택' : '빈 상태'}</p>
        <p><b>준비 큐 (남은 시간)</b>{' '}{ready.length ? ready.map(job => `${job.id} (${job.remaining})`).join(' → ') : '비어 있음'}</p>
        <p className="mute">{message}</p>
      </div>
    </section>
  );
}

function SchedulingResults({ time, fcfs, roundRobin }) {
  function shown(value, boundary) {
    return boundary <= time ? value : '—';
  }

  return (
    <div className="cpu-results">
      <table>
        <caption>작업별 응답 시간과 완료 시각</caption>
        <thead>
          <tr><th rowSpan="2" scope="col">작업</th><th colSpan="2" scope="colgroup">FCFS</th><th colSpan="2" scope="colgroup">라운드 로빈</th></tr>
          <tr><th scope="col">응답 시간</th><th scope="col">완료 시각</th><th scope="col">응답 시간</th><th scope="col">완료 시각</th></tr>
        </thead>
        <tbody>
          {fcfs.processes.map((job, index) => {
            const rr = roundRobin.processes[index];
            return (
              <tr key={job.id}>
                <th scope="row">{job.id}</th>
                <td>{shown(job.firstStart - job.arrival, job.firstStart + 1)}</td><td>{shown(job.finish, job.finish)}</td>
                <td>{shown(rr.firstStart - rr.arrival, rr.firstStart + 1)}</td><td>{shown(rr.finish, rr.finish)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mute">응답 시간 = 도착부터 첫 실행까지 기다린 시간</p>
    </div>
  );
}

export default function CpuSchedulingLab() {
  const [scenario, setScenario] = useState(0);
  const [quantum, setQuantum] = useState(defaultQuantum);
  const [time, setTime] = useState(0);
  const [answer, setAnswer] = useState(null);
  const example = schedulingExamples[scenario];
  const fcfs = simulateScheduling(example.jobs);
  const roundRobin = simulateScheduling(example.jobs, quantum);
  const question = schedulingQuestion(roundRobin);
  const asking = question?.time === time;
  const correct = answer !== null && answer === question?.answer;
  const endTime = fcfs.intervals.length;
  const done = time === endTime;

  function reset() {
    setTime(0);
    setAnswer(null);
  }

  return (
    <>
      <div className="cpu-input">
        <label>예제 <select value={scenario} onChange={event => { setScenario(Number(event.target.value)); reset(); }}>
          {schedulingExamples.map((item, index) => <option key={item.id} value={index}>{item.title}</option>)}
        </select></label>
        <label>라운드 로빈 실행 시간 <select value={quantum} onChange={event => { setQuantum(Number(event.target.value)); reset(); }}>
          {[1, 2, 3, 4].map(value => <option key={value} value={value}>{value}칸</option>)}
        </select></label>
      </div>
      <ul className="cpu-jobs" aria-label="작업별 도착 시각과 필요한 실행 시간">
        {example.jobs.map(job => (
          <li key={job.id}><b>{job.id}</b> 시각 {job.arrival} 도착 · {job.duration}칸 실행</li>
        ))}
      </ul>
      <div className="cs-workspace cpu-workspace">
        <Timeline title="도착 순서 (FCFS)" result={fcfs} time={time} />
        <Timeline title="시간 나누기 (라운드 로빈)" result={roundRobin} time={time} />
      </div>
      <div className="cs-controls">
        <button type="button" disabled={time === 0 && answer === null} onClick={reset}>처음부터</button>
        <button type="button" disabled={time === 0} onClick={() => setTime(time - 1)}>이전 단계</button>
        <button type="button" className="go" disabled={done || (asking && !correct)} onClick={() => setTime(time + 1)}>다음 단계</button>
        <span className="mute" role="status">시각 {time} / {endTime}</span>
      </div>
      {asking && (
        <fieldset className="cs-question">
          <legend>라운드 로빈에서 다음에 실행할 작업은 무엇일까요?</legend>
          <div className="cs-answers">
            {question.options.map(id => (
              <button type="button" key={id} aria-pressed={answer === id} aria-disabled={correct || undefined}
                onClick={() => { if (!correct) setAnswer(id); }}>작업 {id}</button>
            ))}
          </div>
          <p role="status" className={correct ? 'fb ok' : 'fb no'}>
            {correct ? `준비 큐 맨 앞의 작업 ${answer}부터 실행해요.` : answer !== null ? '라운드 로빈의 준비 큐에서 맨 앞을 확인해 보세요.' : ''}
          </p>
        </fieldset>
      )}
      <p className="cpu-rules mute">FCFS는 한 작업을 끝까지 실행해요. 라운드 로빈은 {quantum}칸을 쓰고도 남은 작업을 큐 뒤에 다시 넣어요. 같은 시각에 도착한 새 작업부터 큐에 넣어요. CPU 한 개를 쓰고 작업 전환 시간은 0으로 가정해요.</p>
      <SchedulingResults time={time} fcfs={fcfs} roundRobin={roundRobin} />
      {done && (
        <p className="cs-step" role="status">
          <b>평균 응답 시간</b> FCFS {formatTime(averageResponse(fcfs.processes))}칸 · 라운드 로빈 {formatTime(averageResponse(roundRobin.processes))}칸.
          실행 시간을 바꾼 뒤 처음 실행하는 시각과 완료 시각이 어떻게 달라지는지 비교해 보세요.
        </p>
      )}
      <a className="pn-link cs-problem" href={'#' + schedulingProblemId}>놀이기구 대기줄 문제로 가기</a>
    </>
  );
}
