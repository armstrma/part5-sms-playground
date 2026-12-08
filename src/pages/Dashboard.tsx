import { useState } from 'react';
import { useSms } from '../components/store';
import { Card, Cites, Link, Page, RiskBadge } from '../components/ui';
import { SCENARIOS } from '../data/scenarios';
import { OPERATOR } from '../data/seed';
import { assessReadiness, readinessSummary } from '../lib/readiness';
import { DECLARATION_DEADLINE, SOURCES } from '../lib/regs';
import { riskLevel } from '../lib/risk';
import { ROLE_LABELS, today } from '../lib/store';
import { SpiSpark } from './Spis';

const ROLE_TIPS: Record<string, string> = {
  pilot: 'As a pilot you report hazards, read and acknowledge bulletins, keep your SMS training current, and follow risk controls. You cannot see who filed confidential reports.',
  mechanic: 'As a mechanic you report hazards (including anonymously), follow maintenance risk controls and acknowledge bulletins.',
  safety: 'As Safety Manager you run the SMS day to day: triage reports, facilitate SRM, track SPIs, audits and CAPAs, and report to the AE. You facilitate risk decisions but do not accept operational risk.',
  director: 'As Director of Operations you own the risk in your area: you run SRM on changes, implement controls, and accept Low residual risk.',
  ae: 'As Accountable Executive you sign and review the safety policy, accept Medium residual risk, review safety performance in management reviews, and sign the Part 5 declaration.',
};

export default function Dashboard() {
  const { state, me } = useSms();
  const [now] = useState(() => Date.now());
  const days = Math.ceil((new Date(DECLARATION_DEADLINE + 'T00:00:00').getTime() - now) / 86400000);
  const ready = readinessSummary(assessReadiness(state));
  const openHz = state.hazards.filter((h) => h.status !== 'Closed');
  const t = today();
  const overdue = state.capas.filter((c) => c.status !== 'Closed' && c.due < t);
  const newReports = state.reports.filter((r) => r.status === 'New');
  const done = SCENARIOS.filter((s) => state.scenarios[s.id]?.status === 'complete');
  const avg = done.length ? Math.round(done.reduce((a, s) => a + ((state.scenarios[s.id].score ?? 0) / (state.scenarios[s.id].max || 1)) * 100, 0) / done.length) : null;
  const unacked = state.bulletins.filter((b) => !b.acknowledgedBy.includes(me.id));

  return (
    <Page title="Dashboard" intro={<><strong>Welcome.</strong> This is a hands-on sandbox for learning how a 14 CFR Part 5 SMS works day to day, using a fictional Part 135 operator. Start with the <Link to="inbox">scenario inbox</Link>, or explore the four pillars in the menu. Switch roles at the top to see how the SMS looks to each person. <em>{ROLE_TIPS[state.role]}</em></>}>
      <div className="grid4">
        <Card title="Declaration deadline">
          <div className="big">{days > 0 ? `${days} days` : 'Passed'}</div>
          <p>Existing Part 135 operators must implement and declare by <strong>May 28, 2027</strong>. <Cites ids={['5.9']} /></p>
        </Card>
        <Card title="Readiness (demo operator)">
          <div className="big">{ready.percent}%</div>
          <p>{ready.met} met · {ready.partial} partial · {ready.gap} gaps. <Link to="readiness">Open gap assessment</Link></p>
        </Card>
        <Card title="Scenarios">
          <div className="big">{done.length}/{SCENARIOS.length}</div>
          <p>{avg === null ? 'No scenarios completed yet.' : `Average score ${avg}%.`} <Link to="inbox">Go to inbox</Link></p>
        </Card>
        <Card title={`Your to-dos (${ROLE_LABELS[state.role]})`}>
          <ul className="tight">
            {unacked.length > 0 && <li><Link to="promotion">{unacked.length} bulletin(s) to acknowledge</Link></li>}
            {state.role === 'safety' && newReports.length > 0 && <li><Link to="reports">{newReports.length} new hazard report(s) to triage</Link></li>}
            {(state.role === 'safety' || state.role === 'director') && overdue.length > 0 && <li><Link to="capa">{overdue.length} overdue CAPA(s)</Link></li>}
            {state.role === 'ae' && <li><Link to="hazards">Review hazards awaiting your acceptance</Link></li>}
            <li><Link to="report">Report a hazard</Link></li>
          </ul>
        </Card>
      </div>

      <div className="grid2">
        <Card title="Open hazards" extra={<Link to="hazards">Register →</Link>}>
          <table>
            <thead><tr><th>ID</th><th>Hazard</th><th>Current risk</th><th>Status</th></tr></thead>
            <tbody>
              {openHz.map((h) => {
                const r = h.residual ?? h.initial;
                return (
                  <tr key={h.id}>
                    <td><Link to={`hazards/${h.id}`}>{h.id}</Link></td>
                    <td>{h.title}</td>
                    <td><RiskBadge level={r ? riskLevel(r.likelihood, r.severity, state.matrix) : undefined} /></td>
                    <td>{h.status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
        <Card title="Safety performance" extra={<Link to="spis">All SPIs →</Link>}>
          {state.spis.map((s) => <SpiSpark key={s.id} spi={s} />)}
        </Card>
      </div>

      <Card title={`About ${OPERATOR.name}`}>
        <p>{OPERATOR.description} Based at {OPERATOR.base}. Everything here is invented for learning.</p>
        <p className="muted">Sources: <a href={SOURCES.part5.url} target="_blank" rel="noreferrer">{SOURCES.part5.label}</a> · <a href={SOURCES.ac.url} target="_blank" rel="noreferrer">AC 120-92D</a> · <a href={SOURCES.finalRule.url} target="_blank" rel="noreferrer">Final rule (89 FR 33068)</a></p>
      </Card>
    </Page>
  );
}
