import { useState } from 'react';
import { useSms } from '../components/store';
import { Card, Page, RoleNote, Status } from '../components/ui';
import { nextId, patch, personName, today, upsert } from '../lib/store';
import type { Investigation } from '../lib/types';

export default function Investigations() {
  const { state, apply } = useSms();
  const canEdit = state.role === 'safety';
  const [f, setF] = useState({ title: '', kind: 'Occurrence' as Investigation['kind'], summary: '' });
  return (
    <Page
      title="Investigations"
      cites={['5.71']}
      intro={<>§ 5.71(a) requires investigating incidents and accidents (a)(5), reports of potential non-compliance with regulations or your own risk controls (a)(6), and hazard notifications from outside sources (a)(8). Investigate the system, not the person: what control failed or was missing?</>}
    >
      {!canEdit && <RoleNote>Investigations are led by the Safety Manager in this demo.</RoleNote>}
      {state.investigations.map((i) => (
        <Card key={i.id} title={`${i.id}: ${i.title}`} extra={<Status s={i.status} />}>
          <p className="muted">{i.kind} · {i.date} · lead {personName(state, i.lead)}</p>
          <p>{i.summary}</p>
          <p><strong>Root cause:</strong> {i.rootCause || <em className="muted">not yet determined</em>}</p>
          {i.contributing.length > 0 && <p><strong>Contributing factors:</strong> {i.contributing.join('; ')}</p>}
          {i.links.length > 0 && <p><strong>Linked:</strong> {i.links.join(', ')}</p>}
          {canEdit && i.status !== 'Closed' && (
            <div className="inline-form">
              <input placeholder="Root cause (system-focused)" defaultValue={i.rootCause} onBlur={(e) => e.target.value !== i.rootCause && apply((s) => patch(s, 'investigations', i.id, { rootCause: e.target.value, status: 'Analysis' }, `${i.id}: root cause recorded`))} />
              <button className="btn" onClick={() => {
                const cid = nextId(state.capas, 'CAPA-');
                apply((s) => {
                  let n = upsert(s, 'capas', { id: cid, title: `From ${i.id}: ${i.title}`, kind: 'Corrective', source: i.id, owner: 'p-do', due: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10), rootCause: i.rootCause, action: '', status: 'Open' }, `CAPA raised from ${i.id}`);
                  n = patch(n, 'investigations', i.id, { links: [...i.links, cid] }, `${i.id}: linked ${cid}`);
                  return n;
                });
              }}>Raise CAPA</button>
              <button className="btn" disabled={!i.rootCause} onClick={() => apply((s) => patch(s, 'investigations', i.id, { status: 'Closed' }, `${i.id}: closed`))}>Close</button>
            </div>
          )}
        </Card>
      ))}
      {canEdit && (
        <Card title="Open an investigation">
          <div className="form">
            <input placeholder="Title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
            <select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as Investigation['kind'] })}>
              <option>Occurrence</option><option>Incident</option><option>Non-compliance report</option><option>External hazard notification</option>
            </select>
            <textarea rows={2} placeholder="Summary" value={f.summary} onChange={(e) => setF({ ...f, summary: e.target.value })} />
            <button className="btn primary" disabled={!f.title.trim()} onClick={() => {
              apply((s) => upsert(s, 'investigations', { id: nextId(s.investigations, 'INV-2026-'), ...f, date: today(), lead: 'p-sm', rootCause: '', contributing: [], status: 'Open', links: [] }, `Investigation opened: ${f.title}`));
              setF({ title: '', kind: 'Occurrence', summary: '' });
            }}>Open</button>
          </div>
        </Card>
      )}
    </Page>
  );
}
