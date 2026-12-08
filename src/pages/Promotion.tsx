import { useState } from 'react';
import { useSms } from '../components/store';
import { Card, Cites, Page, RoleNote } from '../components/ui';
import { trainingStatus } from '../lib/readiness';
import { nextId, patch, personName, today, upsert } from '../lib/store';
import type { Bulletin } from '../lib/types';

export default function Promotion() {
  const { state, apply, me } = useSms();
  const isSM = state.role === 'safety';
  const rows = trainingStatus(state);
  const [b, setB] = useState({ title: '', kind: 'Safety bulletin' as Bulletin['kind'], body: '', why: '' });
  const visible = isSM ? rows : rows.filter((r) => r.personId === me.id);

  return (
    <Page
      title="Safety promotion: training & communications"
      cites={['5.91', '5.93', '5.97']}
      intro={<>Safety promotion is training plus communication. § 5.91 requires training people with SMS duties so they attain and keep the needed competencies. § 5.93 requires communicating SMS processes, hazard information, and <em>why</em> safety actions were taken and procedures changed. Records: training kept while the person is employed; communications at least 24 consecutive calendar months (§ 5.97(c)-(d)). Read-and-acknowledge bulletins are a standard feature of SMS platforms.</>}
    >
      <Card title={isSM ? 'Training matrix' : 'My SMS training'} extra={<Cites ids={['5.91']} />}>
        <table>
          <thead><tr><th>Person</th><th>Course</th><th>Completed</th><th>Due</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.personId + r.courseId} className={r.status !== 'Current' ? 'overdue' : ''}>
                <td>{personName(state, r.personId)}</td>
                <td>{state.courses.find((c) => c.id === r.courseId)?.name}</td>
                <td>{r.completed ?? '—'}</td>
                <td>{r.due ?? '—'}</td>
                <td><span className={`badge ${r.status === 'Current' ? 'risk-low' : 'risk-high'}`}>{r.status}</span></td>
                <td>{(isSM || r.personId === me.id) && r.status !== 'Current' && (
                  <button className="btn" onClick={() => apply((s) => upsert(s, 'training', { id: nextId(s.training, 'TR-'), personId: r.personId, courseId: r.courseId, completed: today() }, `Training recorded: ${personName(s, r.personId)} completed ${r.courseId}`))}>Record completion</button>
                )}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card title="Safety communications" extra={<Cites ids={['5.93']} />}>
        {state.bulletins.map((x) => {
          const acked = x.acknowledgedBy.includes(me.id);
          return (
            <div key={x.id} className="bulletin">
              <div className="bulletin-head"><strong>{x.id} · {x.title}</strong><span className="muted">{x.kind} · {x.date}</span></div>
              <p>{x.body}</p>
              <p className="muted"><strong>Why:</strong> {x.why}</p>
              <div className="bulletin-foot">
                <small>Acknowledged by {x.acknowledgedBy.length}/{state.people.length}: {x.acknowledgedBy.map((p) => personName(state, p)).join(', ') || 'nobody yet'}</small>
                {!acked ? <button className="btn" onClick={() => apply((s) => patch(s, 'bulletins', x.id, { acknowledgedBy: [...x.acknowledgedBy, me.id] }, `${x.id} read and acknowledged by ${me.name}`))}>Read &amp; acknowledge</button> : <span className="badge risk-low">Acknowledged</span>}
              </div>
            </div>
          );
        })}
      </Card>
      {isSM ? (
        <Card title="Publish a bulletin">
          <div className="form">
            <input placeholder="Title" value={b.title} onChange={(e) => setB({ ...b, title: e.target.value })} />
            <select value={b.kind} onChange={(e) => setB({ ...b, kind: e.target.value as Bulletin['kind'] })}>
              <option>Safety bulletin</option><option>Lessons learned</option><option>Policy change</option><option>Hazard alert</option>
            </select>
            <textarea rows={3} placeholder="What people need to know or do" value={b.body} onChange={(e) => setB({ ...b, body: e.target.value })} />
            <textarea rows={2} placeholder="Why (§ 5.93(c)-(d): explain why the action was taken or the procedure changed)" value={b.why} onChange={(e) => setB({ ...b, why: e.target.value })} />
            <button className="btn primary" disabled={!b.title.trim() || !b.why.trim()} onClick={() => {
              apply((s) => upsert(s, 'bulletins', { id: nextId(s.bulletins, `SB-${new Date().getFullYear()}-`), date: today(), ...b, acknowledgedBy: [] }, `Bulletin published: ${b.title}`));
              setB({ title: '', kind: 'Safety bulletin', body: '', why: '' });
            }}>Publish</button>
          </div>
        </Card>
      ) : <RoleNote>The Safety Manager publishes bulletins. Everyone can read and acknowledge.</RoleNote>}
    </Page>
  );
}
