import { useSms } from '../components/store';
import { Card, Cites, Page } from '../components/ui';
import { OPERATOR } from '../data/seed';
import type { Person } from '../lib/types';
import { ROLE_LABELS } from '../lib/store';

function Node({ p, all }: { p: Person; all: Person[] }) {
  const kids = all.filter((x) => x.reportsTo === p.id);
  return (
    <li>
      <div className={`org-node dept-${p.department.split(' ')[0].toLowerCase()}`}>
        <strong>{p.name}</strong>
        <span>{p.title}</span>
        {p.role && <em>Playable role: {ROLE_LABELS[p.role]}</em>}
      </div>
      {kids.length > 0 && <ul>{kids.map((k) => <Node key={k.id} p={k} all={all} />)}</ul>}
    </li>
  );
}

export default function Org() {
  const { state } = useSms();
  const root = state.people.find((p) => !p.reportsTo)!;
  return (
    <Page
      title="Organization & accountability"
      cites={['5.23', '5.25']}
      intro={<>Part 5 requires one <strong>accountable executive</strong> with final authority over operations and control of money and people (§ 5.25(a)), plus designated managers who run the SMS on the AE&rsquo;s behalf (§ 5.25(c)). The policy must also spell out who is accountable for what (§ 5.23(a)) and who may accept risk (§ 5.23(b)). In a small operator one person often wears several hats; that is fine as long as the accountabilities are clear.</>}
    >
      <Card title="Org chart">
        <ul className="org">
          <Node p={root} all={state.people} />
        </ul>
      </Card>
      <div className="grid2">
        <Card title="Accountabilities (from the safety policy)">
          <dl>
            {state.policy.accountabilities.map((a) => (
              <div key={a.who}><dt>{a.who}</dt><dd>{a.text}</dd></div>
            ))}
          </dl>
        </Card>
        <Card title="Organizational system description">
          <p className="muted">Part 5 (§ 5.17) defines what a system description covers. Even where it is not filed, it is the starting point for system analysis (<Cites ids={['5.53']} />).</p>
          <dl>
            <div><dt>Purpose</dt><dd>{OPERATOR.systemDescription.purpose}</dd></div>
            <div><dt>Processes</dt><dd>{OPERATOR.systemDescription.processes}</dd></div>
            <div><dt>Operating environment</dt><dd>{OPERATOR.systemDescription.environment}</dd></div>
            <div><dt>People, equipment, facilities</dt><dd>{OPERATOR.systemDescription.resources}</dd></div>
          </dl>
          <h4>Fleet (fictional)</h4>
          <ul className="tight">{state.aircraft.map((a) => <li key={a.id}>{a.callsign}: {a.type}</li>)}</ul>
        </Card>
      </div>
    </Page>
  );
}
