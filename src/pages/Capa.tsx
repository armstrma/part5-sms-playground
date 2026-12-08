import { useSms } from '../components/store';
import { Card, Page, RoleNote, Status } from '../components/ui';
import { patch, personName, today } from '../lib/store';
import type { Capa } from '../lib/types';

const FLOW: Capa['status'][] = ['Open', 'Implemented', 'Effectiveness check', 'Closed'];

export default function CapaPage() {
  const { state, apply } = useSms();
  const canEdit = ['safety', 'director', 'ae'].includes(state.role);
  const t = today();
  return (
    <Page
      title="Corrective & preventive actions"
      cites={['5.75', '5.73', '5.97']}
      intro={<>§ 5.75 requires processes to correct safety performance deficiencies found in assessments. A CAPA moves Open → Implemented → Effectiveness check → Closed, and cannot close without recording how you verified it worked. These are safety assurance outputs, kept at least 5 years (§ 5.97(b)).</>}
    >
      {!canEdit && <RoleNote>Managers update CAPAs. Switch to Safety Manager, Director of Ops or AE.</RoleNote>}
      <Card>
        <table>
          <thead><tr><th>ID</th><th>Title</th><th>Source</th><th>Owner</th><th>Due</th><th>Status</th><th>Root cause / action / effectiveness</th><th></th></tr></thead>
          <tbody>
            {state.capas.map((c) => {
              const overdue = c.status !== 'Closed' && c.due < t;
              const idx = FLOW.indexOf(c.status);
              const nextS = FLOW[idx + 1];
              return (
                <tr key={c.id} className={overdue ? 'overdue' : ''}>
                  <td>{c.id}</td>
                  <td>{c.title}<br /><small className="muted">{c.kind}</small></td>
                  <td>{c.source}</td>
                  <td>{personName(state, c.owner)}</td>
                  <td>{c.due}{overdue && <><br /><span className="badge risk-high">Overdue</span></>}</td>
                  <td><Status s={c.status} /></td>
                  <td>
                    {canEdit && c.status !== 'Closed' ? (
                      <div className="form compact">
                        <input placeholder="Root cause" defaultValue={c.rootCause} onBlur={(e) => e.target.value !== c.rootCause && apply((s) => patch(s, 'capas', c.id, { rootCause: e.target.value }, `${c.id}: root cause updated`))} />
                        <input placeholder="Action" defaultValue={c.action} onBlur={(e) => e.target.value !== c.action && apply((s) => patch(s, 'capas', c.id, { action: e.target.value }, `${c.id}: action updated`))} />
                        {c.status === 'Effectiveness check' && <input placeholder="How was effectiveness verified?" defaultValue={c.effectivenessCheck} onBlur={(e) => e.target.value !== (c.effectivenessCheck ?? '') && apply((s) => patch(s, 'capas', c.id, { effectivenessCheck: e.target.value }, `${c.id}: effectiveness evidence recorded`))} />}
                      </div>
                    ) : (
                      <small>{c.rootCause}<br />{c.action}<br /><em>{c.effectivenessCheck}</em></small>
                    )}
                  </td>
                  <td>
                    {canEdit && nextS && (
                      <button
                        className="btn"
                        disabled={(nextS === 'Implemented' && !c.action) || (nextS === 'Closed' && !c.effectivenessCheck)}
                        title={nextS === 'Closed' && !c.effectivenessCheck ? 'Record effectiveness evidence first' : ''}
                        onClick={() => apply((s) => patch(s, 'capas', c.id, { status: nextS }, `${c.id}: ${c.status} → ${nextS}`))}
                      >
                        → {nextS}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </Page>
  );
}
