import { useState } from 'react';
import { useSms } from '../components/store';
import { Card, Cites, Link, Page, RoleNote, Status } from '../components/ui';
import { go } from '../lib/nav';
import { nextId, patch, personName, today, upsert } from '../lib/store';
import type { HazardReport, ReportMode, SmsState } from '../lib/types';

export function ReportForm() {
  const { state, apply, me } = useSms();
  const [mode, setMode] = useState<ReportMode>('confidential');
  const [f, setF] = useState({ category: 'Flight ops', location: '', description: '', suggestion: '' });
  const [sent, setSent] = useState<string | null>(null);
  if (sent) {
    return (
      <Page title="Report submitted" cites={['5.71']}>
        <Card>
          <p>Thank you. Report <strong>{sent}</strong> is in the Safety Manager&rsquo;s queue.</p>
          <p>{mode === 'anonymous' ? 'No identity was stored with this report.' : mode === 'confidential' ? 'Your name is visible only to the Safety Manager.' : 'Your name is attached so the Safety Manager can follow up.'}</p>
          <button className="btn" onClick={() => setSent(null)}>Submit another</button>
        </Card>
      </Page>
    );
  }
  return (
    <Page
      title="Report a hazard"
      cites={['5.71', '5.21']}
      intro={<>Every SMS needs a <strong>confidential employee reporting system</strong> where people can report hazards, issues, concerns, occurrences and incidents, and propose solutions, without concern of reprisal (§ 5.71(a)(7)). The safety policy defines reporting expectations (§ 5.21(a)(4)). Leading platforms offer named, confidential and anonymous options; try each and see what the Safety Manager can see.</>}
    >
      <Card>
        <div className="form">
          <label>Reporting option</label>
          <div className="seg">
            {(['named', 'confidential', 'anonymous'] as ReportMode[]).map((m) => (
              <button key={m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>{m}</button>
            ))}
          </div>
          <p className="muted">
            {mode === 'named' && `Filed as ${me.name}. Safety can contact you for details.`}
            {mode === 'confidential' && `Filed as ${me.name}, but your identity is visible only to the Safety Manager.`}
            {mode === 'anonymous' && 'No identity is stored. Safety cannot follow up with you, so include enough detail.'}
          </p>
          <label>Category</label>
          <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
            {['Flight ops', 'Maintenance', 'Ground ops', 'Scheduling', 'Facilities', 'Security', 'Other'].map((c) => <option key={c}>{c}</option>)}
          </select>
          <label>Where?</label>
          <input value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} placeholder="Airport, aircraft, hangar..." />
          <label>What did you see? (the condition, not who to blame)</label>
          <textarea rows={4} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
          <label>Suggested fix (optional)</label>
          <textarea rows={2} value={f.suggestion} onChange={(e) => setF({ ...f, suggestion: e.target.value })} />
          <button
            className="btn primary"
            disabled={f.description.trim().length < 10}
            onClick={() => {
              const id = nextId(state.reports, 'HR-');
              const rep: HazardReport = { id, date: today(), mode, reporterId: mode === 'anonymous' ? undefined : me.id, ...f, status: 'New' };
              apply((s) => upsert(s, 'reports', rep, `Hazard report submitted (${mode})`));
              setSent(id);
              setF({ category: 'Flight ops', location: '', description: '', suggestion: '' });
            }}
          >
            Submit report
          </button>
        </div>
      </Card>
    </Page>
  );
}

function reporterLabel(state: SmsState, r: HazardReport) {
  if (r.mode === 'anonymous') return 'Anonymous';
  if (r.mode === 'confidential' && state.role !== 'safety') return 'Confidential (hidden)';
  return `${personName(state, r.reporterId)}${r.mode === 'confidential' ? ' (confidential)' : ''}`;
}

export default function Reports({ id }: { id?: string }) {
  const { state, apply } = useSms();
  const sel = state.reports.find((r) => r.id === id);
  const isSM = state.role === 'safety';
  const [notes, setNotes] = useState('');
  const [feedback, setFeedback] = useState('');

  return (
    <Page
      title="Hazard reports"
      cites={['5.71', '5.53']}
      intro={<>Reports are raw safety data. The Safety Manager triages each one: is it a hazard that needs SRM, an event that needs investigation, or something to fix and close? Closing the loop with the reporter is what keeps people reporting. This mirrors the &ldquo;report → triage → risk assessment&rdquo; workflow in the leading SMS tools.</>}
    >
      {!isSM && <RoleNote>Only the Safety Manager sees the names behind confidential reports. Triage actions need the Safety Manager role.</RoleNote>}
      <div className="grid2">
        <Card title="Queue">
          <table>
            <thead><tr><th>ID</th><th>Date</th><th>Reporter</th><th>Category</th><th>Status</th></tr></thead>
            <tbody>
              {state.reports.map((r) => (
                <tr key={r.id} className={r.id === id ? 'sel' : ''} onClick={() => go(`reports/${r.id}`)}>
                  <td><Link to={`reports/${r.id}`}>{r.id}</Link></td>
                  <td>{r.date}</td>
                  <td>{reporterLabel(state, r)}</td>
                  <td>{r.category}</td>
                  <td><Status s={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        {sel ? (
          <Card title={`${sel.id}: ${sel.category} · ${sel.location}`}>
            <p><strong>Reporter:</strong> {reporterLabel(state, sel)} · <strong>Status:</strong> <Status s={sel.status} /></p>
            <p>{sel.description}</p>
            {sel.suggestion && <p><em>Suggestion:</em> {sel.suggestion}</p>}
            {sel.triageNotes && <p><strong>Triage notes:</strong> {sel.triageNotes}</p>}
            {sel.hazardId && <p>Linked hazard: <Link to={`hazards/${sel.hazardId}`}>{sel.hazardId}</Link></p>}
            {sel.feedbackToReporter && <p><strong>Feedback to reporter:</strong> {sel.feedbackToReporter}</p>}
            {isSM && sel.status !== 'Closed' && (
              <div className="form">
                <label>Triage notes</label>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What is the hazard? Does it need SRM or investigation?" />
                <div className="btn-row">
                  <button className="btn" disabled={!notes.trim()} onClick={() => { apply((s) => patch(s, 'reports', sel.id, { triageNotes: notes, status: sel.status === 'New' ? 'Triaged' : sel.status }, 'Report triaged')); setNotes(''); }}>Save triage</button>
                  {!sel.hazardId && (
                    <button
                      className="btn primary"
                      onClick={() => {
                        const hid = nextId(state.hazards, 'HZ-');
                        apply((s) => {
                          let n = upsert(s, 'hazards', { id: hid, title: sel.description.slice(0, 70), system: sel.category, description: sel.description, consequences: '', source: 'Hazard report', sourceRef: sel.id, controls: [], status: 'Open', interfaceNotifications: [], createdAt: today() }, `Hazard created from report ${sel.id}`);
                          n = patch(n, 'reports', sel.id, { hazardId: hid, status: 'In SRM' }, 'Report moved into SRM');
                          return n;
                        });
                        go(`hazards/${hid}`);
                      }}
                    >
                      Promote to hazard register (start SRM)
                    </button>
                  )}
                </div>
                <label>Feedback to reporter &amp; close</label>
                <textarea rows={2} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder={sel.mode === 'anonymous' ? 'Anonymous: publish feedback via a bulletin instead' : 'What happened as a result of the report?'} />
                <button className="btn" disabled={!feedback.trim()} onClick={() => { apply((s) => patch(s, 'reports', sel.id, { feedbackToReporter: feedback, status: 'Closed' }, 'Report closed with feedback to reporter')); setFeedback(''); }}>Close with feedback</button>
                <p className="muted">Feedback explains why safety actions were taken (<Cites ids={['5.93']} />).</p>
              </div>
            )}
          </Card>
        ) : (
          <Card><p className="muted">Select a report to triage it.</p></Card>
        )}
      </div>
    </Page>
  );
}
