import { useMemo, useState } from 'react';
import { useSms } from '../components/store';
import { Card, Cites, Page } from '../components/ui';
import { verifyChain, type AuditEntry } from '../lib/auditChain';

const BACKUP_KEY = 'part5-sms-playground:tamper-backup';

export default function Trail() {
  const { state, apply } = useSms();
  const [filter, setFilter] = useState('');
  const chain = state.auditTrail;
  const v = useMemo(() => verifyChain(chain), [chain]);
  const broken = new Set(v.breaks.map((b) => b.index));
  const hasBackup = typeof localStorage !== 'undefined' && !!localStorage.getItem(BACKUP_KEY);
  const rows = [...chain].map((e, i) => ({ e, i })).reverse().filter(({ e }) => !filter || JSON.stringify(e).toLowerCase().includes(filter.toLowerCase()));

  const tamper = (kind: 'edit' | 'delete') => {
    if (chain.length < 6) return;
    if (!localStorage.getItem(BACKUP_KEY)) localStorage.setItem(BACKUP_KEY, JSON.stringify(chain));
    const idx = Math.max(1, Math.floor(chain.length / 2));
    const copy: AuditEntry[] = chain.map((x) => ({ ...x }));
    if (kind === 'edit') copy[idx] = { ...copy[idx], summary: copy[idx].summary + ' (quietly edited)', ts: new Date(new Date(copy[idx].ts).getTime() - 86400000 * 3).toISOString() };
    else copy.splice(idx, 1);
    // Deliberately bypasses the audit helpers, like someone editing the database directly.
    apply((s) => ({ ...s, auditTrail: copy }));
  };

  const restore = () => {
    const raw = localStorage.getItem(BACKUP_KEY);
    if (!raw) return;
    const original = JSON.parse(raw) as AuditEntry[];
    localStorage.removeItem(BACKUP_KEY);
    // keep any honest entries appended after the backup was taken? Simpler: restore and re-verify.
    apply((s) => ({ ...s, auditTrail: original }));
  };

  const download = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), verification: v, entries: chain }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sms-audit-trail.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <Page
      title="Audit trail"
      cites={['5.97']}
      intro={<>Every change in this SMS is written to an <strong>append-only, hash-chained</strong> log. Each entry stores the SHA-256 hash of the previous entry, and its own hash covers its content plus that link. Edit, delete, back-date or reorder any past entry and verification shows exactly where the chain breaks. Part 5 does not require hashing; it requires keeping records (§ 5.97). A tamper-evident trail makes those records something you can defend.</>}
      actions={<button className="btn" onClick={download}>Export JSON</button>}
    >
      <div className={`verify ${v.ok ? 'ok' : 'bad'}`}>
        {v.ok ? `✔ Chain verified: ${v.checked} entries, no breaks.` : `✖ Chain broken: ${v.breaks.length} problem(s) found in ${v.checked} entries.`}
      </div>
      {!v.ok && (
        <Card title="Breaks detected">
          <ul className="tight">{v.breaks.map((b, i) => <li key={i}>Entry #{b.seq} (position {b.index + 1}): <strong>{b.reason}</strong>. {b.detail}</li>)}</ul>
        </Card>
      )}
      <Card title="Try it: tamper with the evidence">
        <p>These buttons change the stored log directly, the way someone with database access might, without going through the app.</p>
        <div className="btn-row">
          <button className="btn danger" onClick={() => tamper('edit')}>Quietly edit and back-date an old entry</button>
          <button className="btn danger" onClick={() => tamper('delete')}>Delete an old entry</button>
          <button className="btn" disabled={!hasBackup} onClick={restore}>Restore original trail</button>
        </div>
        <p className="muted">Restore puts back the log as it was before your first tamper (and drops entries made since then). Reset demo also restores everything.</p>
      </Card>
      <Card title={`Entries (${chain.length})`} extra={<input placeholder="Filter…" value={filter} onChange={(e) => setFilter(e.target.value)} />}>
        <table className="trail">
          <thead><tr><th>#</th><th>When</th><th>Who</th><th>Action</th><th>Record</th><th>Summary</th><th>Hash / prev</th></tr></thead>
          <tbody>
            {rows.slice(0, 300).map(({ e, i }) => (
              <tr key={i} className={broken.has(i) ? 'broken' : ''}>
                <td>{e.seq}</td>
                <td>{new Date(e.ts).toLocaleString()}</td>
                <td>{e.actor}<br /><small className="muted">{e.role}</small></td>
                <td>{e.action}</td>
                <td>{e.entity}/{e.entityId}</td>
                <td>{e.summary}{e.changes && Object.keys(e.changes).length > 0 && <details><summary>changes</summary><pre>{JSON.stringify(e.changes, null, 1)}</pre></details>}</td>
                <td><code>{e.hash.slice(0, 10)}…</code><br /><code className="muted">{e.prevHash.slice(0, 10)}…</code></td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length > 300 && <p className="muted">Showing newest 300.</p>}
        <p className="muted">Hashing: SHA-256 over canonical JSON of the entry (sorted keys) including prevHash. Genesis prevHash is 64 zeros. <Cites ids={['5.97']} /></p>
      </Card>
    </Page>
  );
}
