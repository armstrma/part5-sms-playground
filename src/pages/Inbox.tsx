import { useState } from 'react';
import { useSms } from '../components/store';
import { Card, Cites, Link, Page } from '../components/ui';
import { go } from '../lib/nav';
import { SCENARIOS } from '../data/scenarios';
import { scoreScenario, scoreStep } from '../lib/scoring';
import { logSystem } from '../lib/store';

export default function Inbox({ id }: { id?: string }) {
  const { state } = useSms();
  if (id) {
    const sc = SCENARIOS.find((s) => s.id === id);
    if (sc) return <Runner key={sc.id} id={sc.id} />;
  }
  return (
    <Page title="Scenario inbox" intro={<>Each item is an event landing in the SMS. Open it, review the evidence, and work it through the SMS like a Safety Manager would. Every decision is scored and the feedback cites the Part 5 section behind it. When you finish, the records you created appear in the real modules (and in the audit trail).</>}>
      <div className="inbox">
        {SCENARIOS.map((s) => {
          const p = state.scenarios[s.id];
          const status = p?.status ?? 'new';
          return (
            <a key={s.id} className={`inbox-item ${status}`} href={`#/inbox/${s.id}`}>
              <div className="inbox-meta">
                <span className={`dot ${status}`} />
                <span>{s.alert.channel}</span>
                <span className="muted">· {s.pillar} · {s.difficulty}</span>
              </div>
              <div className="inbox-subject">{s.alert.subject}</div>
              <div className="inbox-from">From: {s.alert.from}</div>
              <div className="inbox-status">
                {status === 'complete' ? `Score ${p?.score}/${p?.max} (${Math.round(((p?.score ?? 0) / (p?.max || 1)) * 100)}%)` : status === 'in-progress' ? 'In progress' : 'New'}
              </div>
            </a>
          );
        })}
      </div>
    </Page>
  );
}

function Runner({ id }: { id: string }) {
  const sc = SCENARIOS.find((s) => s.id === id)!;
  const { state, apply } = useSms();
  const progress = state.scenarios[id];
  const [answers, setAnswers] = useState<Record<string, string[]>>(progress?.status === 'complete' ? progress.answers : {});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>(() =>
    progress?.status === 'complete' ? Object.fromEntries(sc.steps.map((s) => [s.id, true])) : {},
  );
  const [stepIdx, setStepIdx] = useState(progress?.status === 'complete' ? sc.steps.length : 0);
  const complete = progress?.status === 'complete';

  const save = (status: 'in-progress' | 'complete', a: Record<string, string[]>) => {
    apply((s) => {
      const result = scoreScenario(sc.steps, a);
      let next = { ...s, scenarios: { ...s.scenarios, [id]: { status, answers: a, score: result.earned, max: result.max, completedAt: status === 'complete' ? new Date().toISOString() : s.scenarios[id]?.completedAt } } };
      if (status === 'complete') {
        next = logSystem(next, 'scenarios', id, `Scenario completed: ${result.earned}/${result.max} (${result.percent}%)`, { score: result.earned, max: result.max });
        if (sc.apply && !s.scenarios[id]?.completedAt) next = sc.apply(next, a);
      }
      return next;
    });
  };

  const toggle = (stepId: string, optId: string, multi: boolean) => {
    if (submitted[stepId]) return;
    setAnswers((a) => {
      const cur = a[stepId] ?? [];
      const next = multi ? (cur.includes(optId) ? cur.filter((x) => x !== optId) : [...cur, optId]) : [optId];
      return { ...a, [stepId]: next };
    });
  };

  const total = scoreScenario(sc.steps, answers);
  const step = sc.steps[stepIdx];

  return (
    <Page title={sc.title} actions={<button className="btn ghost" onClick={() => go('inbox')}>← Inbox</button>}>
      <div className="grid2 runner">
        <div>
          <Card title="Alert">
            <div className="alert-box">
              <div className="muted">{sc.alert.channel} · from {sc.alert.from}</div>
              <h3>{sc.alert.subject}</h3>
              <p>{sc.alert.body}</p>
            </div>
          </Card>
          <Card title="Evidence">
            {sc.evidence.map((e) => (
              <div key={e.label} className="evidence">
                <strong>{e.label}</strong>
                <p>{e.content}</p>
              </div>
            ))}
          </Card>
          <Card title="Learning goals">
            <ul className="tight">{sc.learningGoals.map((g) => <li key={g}>{g}</li>)}</ul>
          </Card>
        </div>
        <div>
          <div className="steps-nav">
            {sc.steps.map((s, i) => {
              const v = submitted[s.id] ? scoreStep(s, answers[s.id]).verdict : undefined;
              return (
                <button key={s.id} className={`step-dot ${i === stepIdx ? 'current' : ''} ${v ?? ''}`} onClick={() => (submitted[s.id] || i <= Object.keys(submitted).length) && setStepIdx(i)}>
                  {i + 1}
                </button>
              );
            })}
            <button className={`step-dot ${stepIdx === sc.steps.length ? 'current' : ''}`} disabled={Object.keys(submitted).length < sc.steps.length} onClick={() => setStepIdx(sc.steps.length)}>✓</button>
          </div>

          {step ? (
            <Card title={`Step ${stepIdx + 1} of ${sc.steps.length}`}>
              <p className="prompt">{step.prompt}</p>
              {step.type === 'multi' && <p className="muted">Select all that apply.</p>}
              <div className="options">
                {step.options.map((o) => {
                  const sel = (answers[step.id] ?? []).includes(o.id);
                  const done = submitted[step.id];
                  const good = step.type === 'multi' ? o.correct : (o.points ?? 0) === Math.max(...step.options.map((x) => x.points ?? 0));
                  return (
                    <button key={o.id} className={`option ${sel ? 'selected' : ''} ${done ? (good ? 'good' : sel ? 'bad' : '') : ''}`} onClick={() => toggle(step.id, o.id, step.type === 'multi')}>
                      <span className="opt-box">{step.type === 'multi' ? (sel ? '☑' : '☐') : sel ? '◉' : '○'}</span>
                      <span>
                        {o.text}
                        {done && (sel || good) && o.feedback && <span className="opt-fb">{o.feedback}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
              {!submitted[step.id] ? (
                <button
                  className="btn primary"
                  disabled={!(answers[step.id]?.length)}
                  onClick={() => {
                    const ns = { ...submitted, [step.id]: true };
                    setSubmitted(ns);
                    if (!complete) save('in-progress', answers);
                  }}
                >
                  Submit decision
                </button>
              ) : (
                <>
                  <div className={`feedback ${scoreStep(step, answers[step.id]).verdict}`}>
                    <strong>
                      {scoreStep(step, answers[step.id]).verdict.toUpperCase()} · {scoreStep(step, answers[step.id]).earned}/{scoreStep(step, answers[step.id]).max} pts
                    </strong>
                    <p>{step.explain}</p>
                    <div>Read: <Cites ids={step.cite} /></div>
                  </div>
                  <button
                    className="btn primary"
                    onClick={() => {
                      const ni = stepIdx + 1;
                      if (ni === sc.steps.length && !complete) save('complete', answers);
                      setStepIdx(ni);
                    }}
                  >
                    {stepIdx + 1 === sc.steps.length ? 'Finish and see score' : 'Next step →'}
                  </button>
                </>
              )}
            </Card>
          ) : (
            <Card title="Debrief">
              <div className="big">{total.percent}%</div>
              <p><strong>{total.grade}</strong> · {total.earned}/{total.max} points</p>
              <table>
                <thead><tr><th>Step</th><th>Result</th><th>Points</th><th>Rule</th></tr></thead>
                <tbody>
                  {sc.steps.map((s, i) => {
                    const r = total.steps[i];
                    return (
                      <tr key={s.id}>
                        <td><button className="linkish" onClick={() => setStepIdx(i)}>{i + 1}. {s.prompt.slice(0, 60)}{s.prompt.length > 60 ? '…' : ''}</button></td>
                        <td className={`verdict ${r.verdict}`}>{r.verdict}</td>
                        <td>{r.earned}/{r.max}</td>
                        <td><Cites ids={s.cite} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {sc.apply && <p>The outcome of this scenario has been written into the SMS. See: {sc.followUp.map((f, i) => <span key={f.route}>{i > 0 && ' · '}<Link to={f.route}>{f.label}</Link></span>)}</p>}
              {!sc.apply && <p>Continue in: {sc.followUp.map((f, i) => <span key={f.route}>{i > 0 && ' · '}<Link to={f.route}>{f.label}</Link></span>)}</p>}
              <button
                className="btn"
                onClick={() => {
                  setAnswers({});
                  setSubmitted({});
                  setStepIdx(0);
                  apply((s) => ({ ...s, scenarios: { ...s.scenarios, [id]: { status: 'in-progress', answers: {}, completedAt: s.scenarios[id]?.completedAt } } }));
                }}
              >
                Retry scenario
              </button>
              <p className="muted">Retries re-score you but do not create duplicate records.</p>
            </Card>
          )}
        </div>
      </div>
    </Page>
  );
}
