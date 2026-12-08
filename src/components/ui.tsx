import type { ReactNode } from 'react';
import { REGS, SOURCES } from '../lib/regs';
import { riskLevel, type MatrixConfig, type RiskLevel } from '../lib/risk';
import type { RiskRating } from '../lib/types';

export function Cite({ id }: { id: string }) {
  if (id === 'AC') {
    return (
      <a className="cite" href={SOURCES.acPdf.url} target="_blank" rel="noreferrer" title={SOURCES.ac.label}>
        AC 120-92D
      </a>
    );
  }
  const r = REGS[id];
  if (!r) return <span className="cite">§ {id}</span>;
  return (
    <a className="cite" href={r.url} target="_blank" rel="noreferrer" title={`${r.title}: ${r.summary}`}>
      § {r.id}
    </a>
  );
}

export function Cites({ ids }: { ids: string[] }) {
  return (
    <span className="cites">
      {ids.map((i) => (
        <Cite key={i} id={i} />
      ))}
    </span>
  );
}

export function RiskBadge({ level }: { level?: RiskLevel }) {
  if (!level) return <span className="badge muted">Not rated</span>;
  return <span className={`badge risk-${level.toLowerCase()}`}>{level}</span>;
}

export function RatingBadge({ rating, matrix }: { rating?: RiskRating; matrix: MatrixConfig }) {
  if (!rating) return <RiskBadge />;
  const lvl = riskLevel(rating.likelihood, rating.severity, matrix);
  const l = matrix.likelihood.find((x) => x.value === rating.likelihood)?.name;
  const s = matrix.severity.find((x) => x.value === rating.severity)?.name;
  return (
    <span title={`${l} \u00d7 ${s}`}>
      <RiskBadge level={lvl} /> <small className="muted">{l} \u00d7 {s}</small>
    </span>
  );
}

export function Status({ s }: { s: string }) {
  return <span className={`status status-${s.toLowerCase().replace(/[^a-z]+/g, '-')}`}>{s}</span>;
}

export function Page({ title, cites, intro, children, actions }: { title: string; cites?: string[]; intro?: ReactNode; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="page">
      <header className="page-head">
        <div>
          <h1>{title}</h1>
          {cites && <Cites ids={cites} />}
        </div>
        {actions && <div className="page-actions">{actions}</div>}
      </header>
      {intro && <div className="learn-box">{intro}</div>}
      {children}
    </section>
  );
}

export function Card({ title, children, extra }: { title?: ReactNode; children: ReactNode; extra?: ReactNode }) {
  return (
    <div className="card">
      {(title || extra) && (
        <div className="card-head">
          {title && <h3>{title}</h3>}
          {extra}
        </div>
      )}
      {children}
    </div>
  );
}

export function RoleNote({ children }: { children: ReactNode }) {
  return <div className="role-note">{children}</div>;
}

export function Link({ to, children }: { to: string; children: ReactNode }) {
  return <a href={`#/${to}`}>{children}</a>;
}
