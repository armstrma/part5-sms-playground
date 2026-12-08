import { useSms } from '../components/store';
import { Card, Cites, Link, Page, RoleNote, Status } from '../components/ui';
import { go } from '../lib/nav';
import { nextId, patch, personName, today, upsert } from '../lib/store';
import type { Audit, AuditItem } from '../lib/types';

export default function Audits({ id }: { id?: string }) {
  const { state } = useSms();
  const sel = state.audits.find((a) => a.id === id);
  return (
    <Page
      title="Audits & evaluations"
      cites={['5.71', '5.73']}
      intro={<>Part 5 requires <strong>auditing</strong> operational processes and systems (§ 5.71(a)(3)) and <strong>evaluating</strong> the SMS and operational processes (§ 5.71(a)(4)). Leading tools ship checklist-driven internal evaluation programs: answer each question, record findings or observations, and raise a corrective action from any finding.</>}
    >
      <div className="grid2">
        <Card title="Audit program">
          <table>
            <thead><tr><th>ID</th><th>Title</th><th>Type</th><th>Date</th><th>Status</th></tr></thead>
            <tbody>
              {state.audits.map((a) => (
                <tr key={a.id} className={a.id === id ? 'sel' : ''} onClick={() => go(`audits/${a.id}`)}>
                  <td><Link to={`audits/${a.id}`}>{a.id}</Link></td><td>{a.title}</td><td>{a.type}</td><td>{a.date}</td><td><Status s={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        {sel ? <AuditDetail key={sel.id} a={sel} /> : <Card><p className="muted">Select an audit to work its checklist.</p></Card>}
      </div>
    </Page>
  );
}

function AuditDetail({ a }: { a: Audit }) {
  const { state, apply } = useSms();
  const canEdit = state.role === 'safety';
  const setItem = (itemId: string, changes: Partial<AuditItem>) =>
    apply((s) => patch(s, 'audits', a.id, { items: a.items.map((i) => (i.id === itemId ? { ...i, ...changes } : i)), status: a.status === 'Planned' ? 'In progress' : a.status }, `${a.id} ${itemId}: ${changes.result ?? 'note'} recorded`));
  const findings = a.items.filter((i) => i.result === 'Finding');
  const linkedCapas = state.capas.filter((c) => c.source === a.id);

  return (
    <Card title={`${a.id}: ${a.title}`} extra={<Status s={a.status} />}>
      <p className="muted">{a.type} · {a.area} · auditor {personName(state, a.auditor)} · {a.date}</p>
      {!canEdit && <RoleNote>Switch to Safety Manager to perform the audit.</RoleNote>}
      <table>
        <thead><tr><th>Question</th><th>Reference</th><th>Result</th><th>Note</th></tr></thead>
        <tbody>
          {a.items.map((i) => (
            <tr key={i.id}>
              <td>{i.question}</td>
              <td>{i.reference}</td>
              <td>
                {canEdit && a.status !== 'Closed' ? (
                  <select value={i.result} onChange={(e) => setItem(i.id, { result: e.target.value as AuditItem['result'] })}>
                    {['Not assessed', 'Conforms', 'Observation', 'Finding'].map((r) => <option key={r}>{r}</option>)}
                  </select>
                ) : <Status s={i.result} />}
              </td>
              <td>{canEdit && a.status !== 'Closed' ? <input defaultValue={i.note} onBlur={(e) => e.target.value !== i.note && setItem(i.id, { note: e.target.value })} /> : i.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">A <strong>finding</strong> is a nonconformance that needs a corrective action. An <strong>observation</strong> is noted but not managed as a nonconformance.</p>
      <h4>Corrective actions from this audit <Cites ids={['5.75']} /></h4>
      <ul className="tight">
        {linkedCapas.map((c) => <li key={c.id}><Link to="capa">{c.id}</Link> {c.title} · <Status s={c.status} /></li>)}
        {linkedCapas.length === 0 && <li className="muted">None.</li>}
      </ul>
      {canEdit && (
        <div className="btn-row">
          {findings.map((f) => (
            <button key={f.id} className="btn" onClick={() => {
              const cid = nextId(state.capas, 'CAPA-');
              apply((s) => upsert(s, 'capas', { id: cid, title: `${a.id} ${f.id}: ${f.question.slice(0, 50)}`, kind: 'Corrective', source: a.id, owner: 'p-do', due: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10), rootCause: '', action: '', status: 'Open' }, `CAPA raised from ${a.id} finding ${f.id}`));
            }}>Raise CAPA for {f.id}</button>
          ))}
          {a.status !== 'Closed' && (
            <button className="btn primary" disabled={a.items.some((i) => i.result === 'Not assessed')} onClick={() => apply((s) => patch(s, 'audits', a.id, { status: 'Closed', date: a.date > today() ? today() : a.date }, `${a.id} closed`))}>Close audit</button>
          )}
        </div>
      )}
    </Card>
  );
}
