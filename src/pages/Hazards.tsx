import { useState } from 'react';
import { useSms } from '../components/store';
import MatrixGrid from '../components/MatrixGrid';
import { Card, Cites, Link, Page, RatingBadge, RiskBadge, RoleNote, Status } from '../components/ui';
import { go } from '../lib/nav';
import { ACCEPTANCE_POLICY, canAcceptRisk, riskLevel, riskIndex } from '../lib/risk';
import { patch, personName, ROLE_LABELS, today } from '../lib/store';
import type { Control, Hazard } from '../lib/types';

const CONTROL_TYPES: Control['type'][] = ['Eliminate', 'Substitute', 'Engineering', 'Administrative', 'Training', 'PPE'];

export default function Hazards({ id }: { id?: string }) {
  const { state } = useSms();
  const sel = state.hazards.find((h) => h.id === id);
  if (sel) return <HazardDetail key={sel.id} h={sel} />;
  const sorted = [...state.hazards].sort((a, b) => {
    const ra = a.residual ?? a.initial;
    const rb = b.residual ?? b.initial;
    return (rb ? riskIndex(rb.likelihood, rb.severity) : 0) - (ra ? riskIndex(ra.likelihood, ra.severity) : 0);
  });
  return (
    <Page
      title="Hazard register"
      cites={['5.53', '5.55', '5.97']}
      intro={<>The hazard register (some tools call it a hazard log or company risk profile) answers two questions: <em>what are our key risk exposures, and what are we doing about them?</em> Each hazard carries its initial risk, controls, residual risk and who accepted it. SRM records are kept as long as the control stays relevant (§ 5.97(a)).</>}
    >
      <Card title="Company risk profile">
        <MatrixGrid matrix={state.matrix} compact marks={sorted.filter((h) => h.status !== 'Closed' && (h.residual ?? h.initial)).map((h) => ({ rating: (h.residual ?? h.initial)!, label: h.id }))} />
        <p className="muted">Open hazards plotted at their current (residual if assessed, otherwise initial) risk.</p>
      </Card>
      <Card title="All hazards">
        <table>
          <thead><tr><th>ID</th><th>Hazard</th><th>System</th><th>Source</th><th>Initial</th><th>Residual</th><th>Accepted by</th><th>Status</th></tr></thead>
          <tbody>
            {sorted.map((h) => (
              <tr key={h.id} onClick={() => go(`hazards/${h.id}`)}>
                <td><Link to={`hazards/${h.id}`}>{h.id}</Link></td>
                <td>{h.title}</td>
                <td>{h.system}</td>
                <td>{h.source}{h.sourceRef ? ` (${h.sourceRef})` : ''}</td>
                <td><RatingBadge rating={h.initial} matrix={state.matrix} /></td>
                <td><RatingBadge rating={h.residual} matrix={state.matrix} /></td>
                <td>{h.acceptance ? `${h.acceptance.by}` : '—'}</td>
                <td><Status s={h.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </Page>
  );
}

function HazardDetail({ h }: { h: Hazard }) {
  const { state, apply, me } = useSms();
  const canEdit = ['safety', 'director', 'ae'].includes(state.role);
  const [ctl, setCtl] = useState<{ text: string; type: Control['type']; owner: string }>({ text: '', type: 'Administrative', owner: 'p-do' });
  const [party, setParty] = useState('');
  const [note, setNote] = useState('');
  const [desc, setDesc] = useState({ consequences: h.consequences, description: h.description });
  const initLvl = h.initial ? riskLevel(h.initial.likelihood, h.initial.severity, state.matrix) : undefined;
  const resLvl = h.residual ? riskLevel(h.residual.likelihood, h.residual.severity, state.matrix) : undefined;
  const pol = resLvl ? ACCEPTANCE_POLICY[resLvl] : undefined;
  const canAccept = resLvl ? canAcceptRisk(state.role, resLvl) : false;
  const set = (changes: Partial<Hazard>, summary: string) => apply((s) => patch(s, 'hazards', h.id, changes, `${h.id}: ${summary}`));

  return (
    <Page title={`${h.id}: ${h.title}`} cites={['5.53', '5.55', '5.57']} actions={<button className="btn ghost" onClick={() => go('hazards')}>← Register</button>}>
      <div className="srm-steps">
        {['1 Describe', '2 Initial risk', '3 Controls', '4 Residual risk', '5 Accept', '6 Monitor'].map((s, i) => {
          const done = [true, !!h.initial, h.controls.length > 0 || initLvl === 'Low', !!h.residual, !!h.acceptance, h.status === 'Monitoring' || h.status === 'Closed'][i];
          return <span key={s} className={`srm-step ${done ? 'done' : ''}`}>{s}</span>;
        })}
      </div>
      {!canEdit && <RoleNote>Read-only for {ROLE_LABELS[state.role]}. Switch to Safety Manager, Director of Ops or AE to work the SRM steps.</RoleNote>}
      <div className="grid2">
        <Card title={<>1. System &amp; hazard description <Cites ids={['5.53']} /></>}>
          <p><strong>System:</strong> {h.system} · <strong>Source:</strong> {h.source} {h.sourceRef && <>(<Link to={h.sourceRef.startsWith('HR') ? `reports/${h.sourceRef}` : h.sourceRef.startsWith('INV') ? 'investigations' : 'hazards'}>{h.sourceRef}</Link>)</>}</p>
          {canEdit ? (
            <div className="form">
              <label>Hazard (condition that could cause or contribute to an incident/accident)</label>
              <textarea rows={2} value={desc.description} onChange={(e) => setDesc({ ...desc, description: e.target.value })} />
              <label>Potential consequences (credible outcomes)</label>
              <textarea rows={2} value={desc.consequences} onChange={(e) => setDesc({ ...desc, consequences: e.target.value })} />
              <button className="btn" onClick={() => set(desc, 'description updated')}>Save description</button>
            </div>
          ) : (
            <><p>{h.description}</p><p><em>Consequences:</em> {h.consequences || '—'}</p></>
          )}
        </Card>
        <Card title={<>2. Initial risk <Cites ids={['5.55']} /></>} extra={<RatingBadge rating={h.initial} matrix={state.matrix} />}>
          <MatrixGrid matrix={state.matrix} compact value={h.initial} onPick={canEdit && !h.acceptance ? (r) => set({ initial: r, status: h.status === 'Open' ? 'Assessed' : h.status }, `initial risk rated ${riskLevel(r.likelihood, r.severity, state.matrix)}`) : undefined} />
          <p className="muted">Rate the credible outcome, not the worst imaginable one (AC 120-92D para 3.4.4.3.6). Click a cell.</p>
        </Card>
      </div>

      <Card title={<>3. Risk controls <Cites ids={['5.55']} /></>}>
        <table>
          <thead><tr><th>Control</th><th>Type</th><th>Owner</th><th>Status</th></tr></thead>
          <tbody>
            {h.controls.map((c) => (
              <tr key={c.id}>
                <td>{c.text}</td>
                <td>{c.type}</td>
                <td>{personName(state, c.owner)}</td>
                <td>
                  {canEdit ? (
                    <select value={c.status} onChange={(e) => set({ controls: h.controls.map((x) => (x.id === c.id ? { ...x, status: e.target.value as Control['status'] } : x)) }, `control ${c.id} -> ${e.target.value}`)}>
                      {['Proposed', 'Implemented', 'Verified effective', 'Ineffective'].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  ) : <Status s={c.status} />}
                </td>
              </tr>
            ))}
            {h.controls.length === 0 && <tr><td colSpan={4} className="muted">No controls yet.</td></tr>}
          </tbody>
        </table>
        {canEdit && !h.acceptance && (
          <div className="inline-form">
            <input placeholder="New control (change the condition, not just a reminder)" value={ctl.text} onChange={(e) => setCtl({ ...ctl, text: e.target.value })} />
            <select value={ctl.type} onChange={(e) => setCtl({ ...ctl, type: e.target.value as Control['type'] })}>{CONTROL_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
            <select value={ctl.owner} onChange={(e) => setCtl({ ...ctl, owner: e.target.value })}>{state.people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
            <button className="btn" disabled={!ctl.text.trim()} onClick={() => { set({ controls: [...h.controls, { id: `C${h.controls.length + 1}`, ...ctl, status: 'Proposed' }] }, 'control added'); setCtl({ ...ctl, text: '' }); }}>Add</button>
          </div>
        )}
        <p className="muted">Control types are listed strongest to weakest: eliminate the hazard, substitute, engineer it out, then procedures, training and PPE.</p>
      </Card>

      <div className="grid2">
        <Card title={<>4. Residual risk (with controls) <Cites ids={['5.55']} /></>} extra={<RatingBadge rating={h.residual} matrix={state.matrix} />}>
          <MatrixGrid matrix={state.matrix} compact value={h.residual} marks={h.initial ? [{ rating: h.initial, label: 'initial' }] : []} onPick={canEdit && !h.acceptance && h.initial ? (r) => set({ residual: r }, `residual risk rated ${riskLevel(r.likelihood, r.severity, state.matrix)}`) : undefined} />
          <p className="muted">§ 5.55(d): judge whether risk will be acceptable <em>with</em> the controls before implementing them.</p>
        </Card>
        <Card title={<>5. Risk acceptance <Cites ids={['5.23', '5.55']} /></>}>
          {h.acceptance ? (
            <p>Accepted <RiskBadge level={h.acceptance.level} /> by <strong>{h.acceptance.by}</strong> ({ROLE_LABELS[h.acceptance.role]}) on {h.acceptance.date}. {h.acceptance.note}</p>
          ) : resLvl ? (
            <>
              <p>Residual risk <RiskBadge level={resLvl} />: {pol?.text}</p>
              {initLvl && resLvl && initLvl === resLvl && h.controls.length > 0 && <p className="muted">Note: controls did not lower the risk level. Check they are strong enough.</p>}
              {canAccept ? (
                <div className="form">
                  <input placeholder="Acceptance note (conditions, monitoring)" value={note} onChange={(e) => setNote(e.target.value)} />
                  <button className="btn primary" onClick={() => set({ acceptance: { by: me.name, role: state.role, date: today(), level: resLvl, note }, status: 'Accepted' }, `residual ${resLvl} risk accepted by ${me.name}`)}>Accept residual risk as {me.name}</button>
                </div>
              ) : (
                <RoleNote>{pol?.acceptable ? `${ROLE_LABELS[state.role]} cannot accept ${resLvl} risk. Required: ${pol.roles.map((r) => ROLE_LABELS[r]).join(' or ')}.` : 'High residual risk cannot be accepted. Add stronger controls and re-rate.'}</RoleNote>
              )}
            </>
          ) : (
            <p className="muted">Rate residual risk first.</p>
          )}
        </Card>
      </div>

      <div className="grid2">
        <Card title={<>6. Monitor &amp; close <Cites ids={['5.73']} /></>}>
          <p>Status: <Status s={h.status} /></p>
          {canEdit && h.acceptance && (
            <div className="btn-row">
              <button className="btn" disabled={h.status === 'Monitoring'} onClick={() => set({ status: 'Monitoring' }, 'moved to monitoring')}>Move to monitoring</button>
              <button className="btn" disabled={h.status === 'Closed' || !h.controls.every((c) => c.status === 'Verified effective')} onClick={() => set({ status: 'Closed' }, 'closed: controls verified effective')}>Close (all controls verified)</button>
            </div>
          )}
          <p className="muted">Close only when controls are verified effective. If a control proves ineffective, § 5.73(b) sends you back into SRM.</p>
        </Card>
        <Card title={<>Notify interfacing persons <Cites ids={['5.57']} /></>}>
          <ul className="tight">{h.interfaceNotifications.map((n, i) => <li key={i}>{n.date}: {n.party} – {n.note}</li>)}{h.interfaceNotifications.length === 0 && <li className="muted">None recorded.</li>}</ul>
          {canEdit && (
            <div className="inline-form">
              <input placeholder="e.g. FBO, airport ops, contract maintenance" value={party} onChange={(e) => setParty(e.target.value)} />
              <button className="btn" disabled={!party.trim()} onClick={() => { set({ interfaceNotifications: [...h.interfaceNotifications, { party, date: today(), note: 'Notified of hazard (§ 5.57).' }] }, `interfacing person notified: ${party}`); setParty(''); }}>Record notification</button>
            </div>
          )}
        </Card>
      </div>
    </Page>
  );
}
