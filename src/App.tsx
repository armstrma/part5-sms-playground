import { useEffect, useState } from 'react';
import { StoreProvider, useSms } from './components/store';
import { ROLE_LABELS } from './lib/store';
import type { RoleId } from './lib/types';
import { SCENARIOS } from './data/scenarios';
import { OPERATOR } from './data/seed';
import Dashboard from './pages/Dashboard';
import Inbox from './pages/Inbox';
import Org from './pages/Org';
import PolicyPage from './pages/Policy';
import Reports, { ReportForm } from './pages/Reports';
import Hazards from './pages/Hazards';
import MatrixPage from './pages/Matrix';
import Moc from './pages/Moc';
import Spis from './pages/Spis';
import Audits from './pages/Audits';
import Investigations from './pages/Investigations';
import CapaPage from './pages/Capa';
import Review from './pages/Review';
import Promotion from './pages/Promotion';
import Trail from './pages/Trail';
import Readiness from './pages/Readiness';
import Learn from './pages/Learn';

function useRoute(): string[] {
  const read = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [r, setR] = useState(read);
  useEffect(() => {
    const on = () => {
      setR(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return r;
}

const NAV: { group: string; items: { route: string; label: string; roles?: RoleId[] }[] }[] = [
  { group: 'Start', items: [{ route: '', label: 'Dashboard' }, { route: 'inbox', label: 'Scenario inbox' }, { route: 'report', label: 'Report a hazard' }] },
  { group: 'Safety Policy', items: [{ route: 'policy', label: 'Policy & objectives' }, { route: 'org', label: 'Organization & accountability' }] },
  {
    group: 'Safety Risk Management',
    items: [
      { route: 'reports', label: 'Hazard reports', roles: ['safety', 'director', 'ae'] },
      { route: 'hazards', label: 'Hazard register' },
      { route: 'matrix', label: 'Risk matrix' },
      { route: 'moc', label: 'Management of change' },
    ],
  },
  {
    group: 'Safety Assurance',
    items: [
      { route: 'spis', label: 'Safety performance (SPIs)' },
      { route: 'audits', label: 'Audits & evaluations' },
      { route: 'investigations', label: 'Investigations', roles: ['safety', 'director', 'ae'] },
      { route: 'capa', label: 'Corrective actions (CAPA)' },
      { route: 'review', label: 'Management review' },
    ],
  },
  { group: 'Safety Promotion', items: [{ route: 'promotion', label: 'Training & communications' }] },
  { group: 'Evidence', items: [{ route: 'readiness', label: 'Declaration readiness' }, { route: 'trail', label: 'Audit trail' }] },
  { group: 'Learn', items: [{ route: 'learn', label: 'Glossary & sources' }] },
];

function Shell() {
  const route = useRoute();
  const { state, setRole, reset, me } = useSms();
  const [menuOpen, setMenuOpen] = useState(false);
  const page = route[0] ?? '';
  const newCount = SCENARIOS.filter((s) => (state.scenarios[s.id]?.status ?? 'new') !== 'complete').length;

  let content;
  switch (page) {
    case '': content = <Dashboard />; break;
    case 'inbox': content = <Inbox id={route[1]} />; break;
    case 'org': content = <Org />; break;
    case 'policy': content = <PolicyPage />; break;
    case 'report': content = <ReportForm />; break;
    case 'reports': content = <Reports id={route[1]} />; break;
    case 'hazards': content = <Hazards id={route[1]} />; break;
    case 'matrix': content = <MatrixPage />; break;
    case 'moc': content = <Moc id={route[1]} />; break;
    case 'spis': content = <Spis />; break;
    case 'audits': content = <Audits id={route[1]} />; break;
    case 'investigations': content = <Investigations />; break;
    case 'capa': content = <CapaPage />; break;
    case 'review': content = <Review />; break;
    case 'promotion': content = <Promotion />; break;
    case 'trail': content = <Trail />; break;
    case 'readiness': content = <Readiness />; break;
    case 'learn': content = <Learn />; break;
    default: content = <p>Page not found. <a href="#/">Go to dashboard</a></p>;
  }

  return (
    <div className="app">
      <div className="banner" role="note">
        Learning playground &ndash; fictional data &ndash; not for operational use. Not legal or regulatory advice; always read the linked regulations.
      </div>
      <header className="topbar">
        <button className="menu-btn" onClick={() => setMenuOpen((o) => !o)} aria-label="Toggle menu">☰</button>
        <a className="brand" href="#/">
          <strong>Part 5 SMS Playground</strong>
          <span>{OPERATOR.name} (fictional)</span>
        </a>
        <div className="role-switch">
          <label htmlFor="role">Viewing as</label>
          <select id="role" value={state.role} onChange={(e) => setRole(e.target.value as RoleId)}>
            {(Object.keys(ROLE_LABELS) as RoleId[]).map((r) => (
              <option key={r} value={r}>{ROLE_LABELS[r]}</option>
            ))}
          </select>
          <span className="me">{me.name}</span>
        </div>
        <button
          className="btn ghost"
          onClick={() => {
            if (confirm('Reset the demo? All your changes, scenario scores and the audit trail will be replaced with fresh seed data.')) reset();
          }}
        >
          Reset demo
        </button>
      </header>
      <div className="body">
        <nav className={`sidebar ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(false)}>
          {NAV.map((g) => (
            <div key={g.group} className="nav-group">
              <div className="nav-title">{g.group}</div>
              {g.items
                .filter((i) => !i.roles || i.roles.includes(state.role))
                .map((i) => (
                  <a key={i.route} href={`#/${i.route}`} className={page === i.route ? 'active' : ''}>
                    {i.label}
                    {i.route === 'inbox' && newCount > 0 && <span className="pill">{newCount}</span>}
                  </a>
                ))}
            </div>
          ))}
        </nav>
        <main className="main">{content}</main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
