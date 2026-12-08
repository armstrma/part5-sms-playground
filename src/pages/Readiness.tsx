import { useSms } from '../components/store';
import { Card, Cite, Link, Page } from '../components/ui';
import { assessReadiness, readinessSummary } from '../lib/readiness';
import { SOURCES } from '../lib/regs';

export default function Readiness() {
  const { state } = useSms();
  const items = assessReadiness(state);
  const sum = readinessSummary(items);
  return (
    <Page
      title="Part 5 declaration readiness"
      cites={['5.9', 'AC']}
      intro={<>Existing Part 135 operators must implement a Part 5 SMS and submit a declaration of compliance by <strong>May 28, 2027</strong> (§ 5.9(a)). AC 120-92D (para 3.2.5.3) says the declaration names the organization and certificate number, gives its physical address, states that it has developed and implemented a Part 5 SMS, and is signed by the AE or another senior manager. This page is a live gap assessment, in the spirit of the <a href={SOURCES.gapTool.url} target="_blank" rel="noreferrer">FAA gap analysis tool</a>: each requirement is checked against the demo&rsquo;s actual records, with links to the evidence. Statuses are this playground&rsquo;s simplified logic, not an FAA determination.</>}
    >
      <div className="grid4">
        <Card title="Overall"><div className="big">{sum.percent}%</div></Card>
        <Card title="Met"><div className="big ok">{sum.met}</div></Card>
        <Card title="Partial"><div className="big warn-t">{sum.partial}</div></Card>
        <Card title="Gaps"><div className="big bad-t">{sum.gap}</div></Card>
      </div>
      <Card>
        <table className="readiness">
          <thead><tr><th>Requirement</th><th>What it asks (paraphrase)</th><th>Status</th><th>Evidence in this SMS</th><th>How to fix</th></tr></thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id} className={`r-${i.status.toLowerCase()}`}>
                <td><Cite id={i.sec} /> <small>{i.section}</small></td>
                <td>{i.requirement}{i.note && <><br /><small className="muted">{i.note}</small></>}</td>
                <td><span className={`badge st-${i.status.toLowerCase()}`}>{i.status}</span></td>
                <td>{i.evidence.map((e, k) => <span key={e.route + k}>{k > 0 && ' · '}<Link to={e.route}>{e.label}</Link></span>)}</td>
                <td><small>{i.status !== 'Met' ? i.fixHint ?? '' : ''}</small></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="muted">Practice the AE conversation in the <Link to="inbox/S6-declaration">declaration scenario</Link>. Single-pilot operators are exempt from some paragraphs (§ 5.9(e)); Sierra Pass is not single-pilot.</p>
      </Card>
    </Page>
  );
}
