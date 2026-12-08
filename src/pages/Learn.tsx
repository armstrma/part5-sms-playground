import { useState } from 'react';
import { useSms } from '../components/store';
import { Card, Cites, Link, Page } from '../components/ui';
import { GLOSSARY } from '../data/glossary';
import { PLATFORMS } from '../data/platforms';
import { REGS, SOURCES } from '../lib/regs';

const MAP: { module: string; route: string; secs: string[] }[] = [
  { module: 'Policy & objectives (incl. ERP)', route: 'policy', secs: ['5.21', '5.27', '5.95'] },
  { module: 'Organization & accountability', route: 'org', secs: ['5.23', '5.25'] },
  { module: 'Report a hazard / Hazard reports', route: 'reports', secs: ['5.71', '5.21'] },
  { module: 'Hazard register & SRM workflow', route: 'hazards', secs: ['5.53', '5.55', '5.57', '5.97'] },
  { module: 'Risk matrix & acceptance authority', route: 'matrix', secs: ['5.55', '5.23'] },
  { module: 'Management of change', route: 'moc', secs: ['5.51', '5.53', '5.55'] },
  { module: 'Safety performance (SPIs)', route: 'spis', secs: ['5.71', '5.73'] },
  { module: 'Audits & evaluations', route: 'audits', secs: ['5.71'] },
  { module: 'Investigations', route: 'investigations', secs: ['5.71'] },
  { module: 'Corrective actions (CAPA)', route: 'capa', secs: ['5.75', '5.97'] },
  { module: 'Management review', route: 'review', secs: ['5.25', '5.73', '5.21'] },
  { module: 'Training & communications', route: 'promotion', secs: ['5.91', '5.93', '5.97'] },
  { module: 'Declaration readiness', route: 'readiness', secs: ['5.9'] },
  { module: 'Audit trail', route: 'trail', secs: ['5.97'] },
];

export default function Learn() {
  const { reset } = useSms();
  const [q, setQ] = useState('');
  const terms = GLOSSARY.filter((t) => !q || (t.term + t.plain).toLowerCase().includes(q.toLowerCase()));
  return (
    <Page title="Glossary, regulation map & sources" intro={<>Plain-language explanations with links to the actual rule text. Summaries are paraphrases, not the regulation. When in doubt, read the linked eCFR section and <a href={SOURCES.acPdf.url} target="_blank" rel="noreferrer">AC 120-92D</a>.</>}>
      <Card title="Glossary" extra={<input placeholder="Search terms…" value={q} onChange={(e) => setQ(e.target.value)} />}>
        <dl className="glossary">
          {terms.map((t) => (
            <div key={t.term}>
              <dt>{t.term} <Cites ids={t.cite} /></dt>
              <dd>{t.plain} {t.where && <Link to={t.where}>See it in the app →</Link>}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <Card title="Part 5 at a glance">
        <table>
          <thead><tr><th>Section</th><th>Title</th><th>In plain language</th></tr></thead>
          <tbody>
            {Object.values(REGS).map((r) => (
              <tr key={r.id}><td><a href={r.url} target="_blank" rel="noreferrer">§ {r.id}</a></td><td>{r.title}</td><td>{r.summary}</td></tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Card title="Module → Part 5 map">
        <table>
          <thead><tr><th>Module</th><th>Part 5</th></tr></thead>
          <tbody>{MAP.map((m) => <tr key={m.module}><td><Link to={m.route}>{m.module}</Link></td><td><Cites ids={m.secs} /></td></tr>)}</tbody>
        </table>
      </Card>
      <Card title="Real platforms this playground is modeled on">
        <p className="muted">Structure and terms mirrored from public product pages; no branding or content copied. Inclusion is not an endorsement.</p>
        <ul>{PLATFORMS.map((p) => <li key={p.name}><a href={p.url} target="_blank" rel="noreferrer">{p.name}</a>: {p.took}</li>)}</ul>
      </Card>
      <Card title="Sources">
        <ul>{Object.values(SOURCES).map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a></li>)}</ul>
      </Card>
      <Card title="Reset">
        <p>Wipe all changes, scores and the audit trail and reload the seed data.</p>
        <button className="btn danger" onClick={() => confirm('Reset the demo?') && reset()}>Reset demo</button>
      </Card>
    </Page>
  );
}
