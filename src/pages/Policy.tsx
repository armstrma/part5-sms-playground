import { useState } from 'react';
import { useSms } from '../components/store';
import { Card, Cites, Page, RoleNote } from '../components/ui';
import { today, updatePolicy, upsert, nextId } from '../lib/store';

export default function PolicyPage() {
  const { state, apply, me } = useSms();
  const p = state.policy;
  const isAE = state.role === 'ae';
  const canErp = isAE || state.role === 'safety';
  const [party, setParty] = useState('Sierra Pass Regional airport operations (fictional)');

  return (
    <Page
      title="Safety policy & objectives"
      cites={['5.21', '5.23', '5.27']}
      intro={<>The safety policy is the top of the SMS. § 5.21(a) lists what it must contain: objectives, commitment, resources, a reporting policy, a policy on unacceptable behavior, an emergency response plan and a code of ethics. The accountable executive signs it, it is communicated to everyone, and the AE reviews it regularly (§ 5.21(b)-(d)).</>}
      actions={
        isAE ? (
          <>
            <button className="btn" onClick={() => apply((s) => updatePolicy(s, { signedBy: me.name, signedDate: today(), lastReviewed: today() }, 'Safety policy re-signed by AE'))}>Sign policy</button>
            <button className="btn" onClick={() => apply((s) => updatePolicy(s, { lastReviewed: today() }, 'Safety policy reviewed by AE; no changes'))}>Mark reviewed</button>
          </>
        ) : undefined
      }
    >
      {!isAE && <RoleNote>Only the Accountable Executive can sign or review the policy. Switch roles to try it.</RoleNote>}
      <Card title="Safety policy statement" extra={<span className="muted">Signed by {p.signedBy ?? '—'} on {p.signedDate ?? '—'} · last reviewed {p.lastReviewed ?? '—'}</span>}>
        <blockquote>{p.statement}</blockquote>
        <p><strong>Resources:</strong> {p.resources} <Cites ids={['5.21']} /></p>
      </Card>
      <div className="grid2">
        <Card title="Safety objectives (§ 5.21(a)(1))">
          <ul>{p.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
          <p className="muted">Each objective has an SPI on the Safety Performance page.</p>
        </Card>
        <Card title="Reporting policy (§ 5.21(a)(4))">
          <p>{p.reporting}</p>
          <h4>Unacceptable behavior (§ 5.21(a)(5))</h4>
          <p>{p.unacceptableBehavior}</p>
          <h4>Code of ethics (§ 5.21(a)(7))</h4>
          <p>{p.codeOfEthics}</p>
        </Card>
      </div>
      <Card title={<>Emergency response plan <Cites ids={['5.27']} /></>}>
        <p>{p.erp.summary}</p>
        <dl>
          <div><dt>Delegation of emergency authority (§ 5.27(a))</dt><dd>{p.erp.delegation}</dd></div>
          <div><dt>Employee responsibilities (§ 5.27(b))</dt><dd>{p.erp.responsibilities}</dd></div>
          <div>
            <dt>Coordination with other organizations&rsquo; plans (§ 5.27(c))</dt>
            <dd>
              {p.erp.coordinatedWith.length === 0 ? <span className="gap-text">None recorded. This is a gap.</span> : (
                <ul className="tight">{p.erp.coordinatedWith.map((c) => <li key={c.party}>{c.party} ({c.date})</li>)}</ul>
              )}
            </dd>
          </div>
        </dl>
        {canErp ? (
          <div className="inline-form">
            <select value={party} onChange={(e) => setParty(e.target.value)}>
              <option>Sierra Pass Regional airport operations (fictional)</option>
              <option>FBO at Sierra Pass Regional (fictional)</option>
              <option>County fire / ARFF (fictional)</option>
            </select>
            <button
              className="btn"
              disabled={p.erp.coordinatedWith.some((c) => c.party === party)}
              onClick={() =>
                apply((s) => {
                  let n = updatePolicy(s, { erp: { ...s.policy.erp, coordinatedWith: [...s.policy.erp.coordinatedWith, { party, date: today() }] } }, `ERP coordinated with ${party}`);
                  n = upsert(n, 'bulletins', { id: nextId(n.bulletins, `SB-${new Date().getFullYear()}-`), date: today(), title: `ERP coordinated with ${party}`, kind: 'Policy change', body: `Our emergency response plan is now coordinated with ${party}. Updated contact list is in the ERP binder.`, why: '§ 5.27(c) requires coordinating our ERP with organizations we interface with.', acknowledgedBy: [] }, 'Bulletin published: ERP coordination');
                  return n;
                })
              }
            >
              Record coordination
            </button>
          </div>
        ) : (
          <RoleNote>The AE or Safety Manager records ERP coordination.</RoleNote>
        )}
      </Card>
    </Page>
  );
}
