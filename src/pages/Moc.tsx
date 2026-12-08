import { useState } from 'react';
import { useSms } from '../components/store';
import { Card, Cites, Link, Page, RatingBadge, RoleNote, Status } from '../components/ui';
import { go } from '../lib/nav';
import { nextId, patch, personName, today, upsert } from '../lib/store';
import type { ChangeRecord } from '../lib/types';

const FIELDS: { key: keyof ChangeRecord['systemAnalysis']; label: string; ref: string }[] = [
  { key: 'function', label: 'Function and purpose', ref: '§ 5.53(b)(1)' },
  { key: 'environment', label: 'Operating environment', ref: '§ 5.53(b)(2)' },
  { key: 'processes', label: 'Processes and procedures', ref: '§ 5.53(b)(3)' },
  { key: 'resources', label: 'Personnel, equipment, facilities', ref: '§ 5.53(b)(4)' },
  { key: 'interfaces', label: 'Interfaces', ref: '§ 5.53(b)(5)' },
];

export default function Moc({ id }: { id?: string }) {
  const { state, apply, me } = useSms();
  const canEdit = ['safety', 'director', 'ae'].includes(state.role);
  const [form, setForm] = useState({ title: '', type: 'Revision of existing system' as ChangeRecord['type'], description: '' });
  const sel = state.changes.find((c) => c.id === id);

  return (
    <Page
      title="Management of change"
      cites={['5.51', '5.53', '5.55']}
      intro={<>Any new system, change to an existing system, or new operational procedure triggers SRM (§ 5.51(a)-(c)). The workflow here enforces the key rule: a change cannot be marked <em>Implemented</em> until each hazard it introduces has been assessed and its residual risk accepted (§ 5.55(d)).</>}
    >
      <div className="grid2">
        <Card title="Changes">
          <table>
            <thead><tr><th>ID</th><th>Change</th><th>Type</th><th>Status</th></tr></thead>
            <tbody>
              {state.changes.map((c) => (
                <tr key={c.id} className={c.id === id ? 'sel' : ''} onClick={() => go(`moc/${c.id}`)}>
                  <td><Link to={`moc/${c.id}`}>{c.id}</Link></td><td>{c.title}</td><td>{c.type}</td><td><Status s={c.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {canEdit ? (
            <div className="form">
              <h4>Propose a change</h4>
              <input placeholder="e.g. New FBO at a destination, new scheduling software" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as ChangeRecord['type'] })}>
                <option>New system</option><option>Revision of existing system</option><option>New operational procedure</option>
              </select>
              <textarea rows={2} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <button className="btn primary" disabled={!form.title.trim()} onClick={() => {
                const cid = nextId(state.changes, 'MOC-');
                apply((s) => upsert(s, 'changes', { id: cid, ...form, requestedBy: me.id, systemAnalysis: { function: '', environment: '', processes: '', resources: '', interfaces: '' }, hazardIds: [], status: 'Proposed', createdAt: today() }, `Change proposed: ${form.title} (SRM triggered per § 5.51)`));
                setForm({ title: '', type: 'Revision of existing system', description: '' });
                go(`moc/${cid}`);
              }}>Propose (triggers SRM)</button>
            </div>
          ) : <RoleNote>Managers propose changes. Switch to Director of Ops, Safety Manager or AE.</RoleNote>}
        </Card>
        {sel ? <ChangeDetail key={sel.id} c={sel} canEdit={canEdit} /> : <Card><p className="muted">Select a change.</p></Card>}
      </div>
    </Page>
  );
}

function ChangeDetail({ c, canEdit }: { c: ChangeRecord; canEdit: boolean }) {
  const { state, apply } = useSms();
  const [sa, setSa] = useState(c.systemAnalysis);
  const [hz, setHz] = useState('');
  const hazards = state.hazards.filter((h) => c.hazardIds.includes(h.id));
  const saDone = Object.values(c.systemAnalysis).every((v) => v.trim());
  const allAccepted = hazards.length > 0 && hazards.every((h) => h.acceptance);
  const set = (changes: Partial<ChangeRecord>, summary: string) => apply((s) => patch(s, 'changes', c.id, changes, `${c.id}: ${summary}`));

  return (
    <Card title={`${c.id}: ${c.title}`} extra={<Status s={c.status} />}>
      <p>{c.description}</p>
      <p className="muted">Requested by {personName(state, c.requestedBy)} on {c.createdAt}</p>
      <h4>System analysis <Cites ids={['5.53']} /></h4>
      <div className="form">
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label>{f.label} <small className="muted">{f.ref}</small></label>
            {canEdit ? <input value={sa[f.key]} onChange={(e) => setSa({ ...sa, [f.key]: e.target.value })} /> : <p>{c.systemAnalysis[f.key] || '—'}</p>}
          </div>
        ))}
        {canEdit && <button className="btn" onClick={() => set({ systemAnalysis: sa, status: c.status === 'Proposed' ? 'SRM in progress' : c.status }, 'system analysis saved')}>Save system analysis</button>}
      </div>
      <h4>Hazards identified <Cites ids={['5.53', '5.55']} /></h4>
      <ul className="tight">
        {hazards.map((h) => <li key={h.id}><Link to={`hazards/${h.id}`}>{h.id}</Link> {h.title} · initial <RatingBadge rating={h.initial} matrix={state.matrix} /> · residual <RatingBadge rating={h.residual} matrix={state.matrix} /> · {h.acceptance ? `accepted by ${h.acceptance.by}` : 'not accepted'}</li>)}
        {hazards.length === 0 && <li className="muted">None yet.</li>}
      </ul>
      {canEdit && (
        <div className="inline-form">
          <input placeholder="Hazard introduced by this change" value={hz} onChange={(e) => setHz(e.target.value)} disabled={!saDone} />
          <button className="btn" disabled={!saDone || !hz.trim()} onClick={() => {
            const hid = nextId(state.hazards, 'HZ-');
            apply((s) => {
              let n = upsert(s, 'hazards', { id: hid, title: hz, system: c.title, description: hz, consequences: '', source: 'Change management', sourceRef: c.id, controls: [], status: 'Open', interfaceNotifications: [], createdAt: today() }, `Hazard identified for ${c.id}`);
              n = patch(n, 'changes', c.id, { hazardIds: [...c.hazardIds, hid], status: 'SRM in progress' }, `${c.id}: hazard ${hid} linked`);
              return n;
            });
            setHz('');
          }}>Add hazard</button>
        </div>
      )}
      {canEdit && !saDone && <p className="muted">Complete the system analysis before identifying hazards (§ 5.53(a)).</p>}
      {canEdit && (
        <div className="btn-row">
          <button className="btn" disabled={!allAccepted || c.status === 'Approved' || c.status === 'Implemented'} onClick={() => set({ status: 'Approved' }, 'approved: all hazards assessed and accepted')}>Approve change</button>
          <button className="btn primary" disabled={c.status !== 'Approved'} onClick={() => set({ status: 'Implemented' }, 'implemented')}>Mark implemented</button>
          <button className="btn ghost" disabled={c.status === 'Implemented'} onClick={() => set({ status: 'Rejected' }, 'rejected')}>Reject</button>
        </div>
      )}
      {!allAccepted && <p className="muted">Approval is locked until at least one hazard is identified and every hazard&rsquo;s residual risk is accepted.</p>}
    </Card>
  );
}
