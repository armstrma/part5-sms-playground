import { useState } from 'react';
import { useSms } from '../components/store';
import { Card, Page, RoleNote } from '../components/ui';
import { nextId, personName, today, updatePolicy, upsert } from '../lib/store';
import { spiStatus } from '../lib/spi';
import { MGMT_REVIEW_DAYS } from '../lib/readiness';

export default function Review() {
  const { state, apply } = useSms();
  const isAE = state.role === 'ae';
  const [decisions, setDecisions] = useState('');
  const [policyReviewed, setPolicyReviewed] = useState(true);
  const offSpis = state.spis.filter((s) => spiStatus(s) !== 'On target');
  const openCapas = state.capas.filter((c) => c.status !== 'Closed');
  const pendingAccept = state.hazards.filter((h) => h.residual && !h.acceptance && h.status !== 'Closed');

  return (
    <Page
      title="Management review"
      cites={['5.25', '5.73', '5.21']}
      intro={<>The accountable executive must regularly review safety performance and direct action on substandard performance (§ 5.25(b)(5)); assessments under § 5.73(a) include AE reviews; and the AE regularly reviews the safety policy (§ 5.21(d)). Sierra Pass&rsquo;s own (fictional) interval is every {MGMT_REVIEW_DAYS} days.</>}
    >
      <Card title="Review pack (auto-generated inputs)">
        <ul>
          <li>SPIs off target: {offSpis.length ? offSpis.map((s) => `${s.id} (${spiStatus(s)})`).join(', ') : 'none'}</li>
          <li>Open CAPAs: {openCapas.length} ({openCapas.filter((c) => c.due < today()).length} overdue)</li>
          <li>Hazards awaiting risk acceptance: {pendingAccept.map((h) => h.id).join(', ') || 'none'}</li>
          <li>Hazard reports this period: {state.reports.length}</li>
          <li>Safety policy last reviewed: {state.policy.lastReviewed}</li>
        </ul>
      </Card>
      {isAE ? (
        <Card title="Conduct a management review">
          <div className="form">
            <label>Decisions and directed actions (one per line)</label>
            <textarea rows={4} value={decisions} onChange={(e) => setDecisions(e.target.value)} placeholder={'e.g. Fund airport qualification training for new crews\nDirect SRM review of Crestline night ops'} />
            <label><input type="checkbox" checked={policyReviewed} onChange={(e) => setPolicyReviewed(e.target.checked)} /> Safety policy reviewed and still appropriate</label>
            <button className="btn primary" disabled={!decisions.trim()} onClick={() => {
              apply((s) => {
                let n = upsert(s, 'reviews', { id: nextId(s.reviews, `MR-${new Date().getFullYear()}-`), date: today(), chair: 'p-ae', attendees: ['p-ae', 'p-sm', 'p-do', 'p-dom'], inputs: ['SPI dashboard', 'Open CAPAs', 'Pending risk acceptance', 'Hazard reports'], decisions: decisions.split('\n').filter(Boolean), policyReviewed }, 'Management review held by AE');
                if (policyReviewed) n = updatePolicy(n, { lastReviewed: today() }, 'Safety policy reviewed in management review');
                return n;
              });
              setDecisions('');
            }}>Record review</button>
          </div>
        </Card>
      ) : <RoleNote>Only the Accountable Executive can hold the management review.</RoleNote>}
      {[...state.reviews].sort((a, b) => b.date.localeCompare(a.date)).map((r) => (
        <Card key={r.id} title={`${r.id} · ${r.date}`}>
          <p className="muted">Chair {personName(state, r.chair)} · attendees {r.attendees.map((a) => personName(state, a)).join(', ')}</p>
          <p><strong>Inputs:</strong> {r.inputs.join(', ')}</p>
          <p><strong>Decisions:</strong></p>
          <ul className="tight">{r.decisions.map((d) => <li key={d}>{d}</li>)}</ul>
          <p>Policy reviewed: {r.policyReviewed ? 'yes' : 'no'}</p>
        </Card>
      ))}
    </Page>
  );
}
