import type { SmsState } from './types';

export type ReadinessStatus = 'Met' | 'Partial' | 'Gap';

export interface Evidence {
  label: string;
  route: string; // hash route inside the app
}

export interface ReadinessItem {
  id: string;
  section: string; // e.g. "5.21(a)(4)"
  sec: string; // base section for linking, e.g. "5.21"
  requirement: string; // paraphrase
  status: ReadinessStatus;
  note: string;
  evidence: Evidence[];
  fixHint?: string;
}

const DAY = 86400000;
const daysSince = (iso: string | undefined, now: Date) => (iso ? (now.getTime() - new Date(iso).getTime()) / DAY : Infinity);

/** Sierra Pass's own (fictional) review intervals. Part 5 says "regularly"; each operator defines it. */
export const POLICY_REVIEW_DAYS = 365;
export const MGMT_REVIEW_DAYS = 120; // quarterly-ish

export function trainingStatus(state: SmsState, now: Date = new Date()) {
  const rows: { personId: string; courseId: string; status: 'Current' | 'Expired' | 'Missing'; completed?: string; due?: string }[] = [];
  for (const c of state.courses) {
    for (const pid of c.requiredFor) {
      const recs = state.training.filter((t) => t.personId === pid && t.courseId === c.id).sort((a, b) => b.completed.localeCompare(a.completed));
      const last = recs[0];
      if (!last) {
        rows.push({ personId: pid, courseId: c.id, status: 'Missing' });
        continue;
      }
      const due = new Date(last.completed);
      due.setMonth(due.getMonth() + c.intervalMonths);
      rows.push({ personId: pid, courseId: c.id, status: due >= now ? 'Current' : 'Expired', completed: last.completed, due: due.toISOString().slice(0, 10) });
    }
  }
  return rows;
}

export function assessReadiness(state: SmsState, now: Date = new Date()): ReadinessItem[] {
  const p = state.policy;
  const items: ReadinessItem[] = [];
  const add = (i: ReadinessItem) => items.push(i);
  const policyEv = [{ label: 'Safety policy', route: 'policy' }];
  const has = (s: string | undefined) => !!s && s.trim().length > 20;

  add({ id: 'p-obj', section: '5.21(a)(1)-(3)', sec: '5.21', requirement: 'Policy includes safety objectives, commitment to meet them, and a statement on resources.', status: p.objectives.length > 0 && has(p.statement) && has(p.resources) ? 'Met' : 'Gap', note: `${p.objectives.length} objectives defined.`, evidence: policyEv });
  add({ id: 'p-rep', section: '5.21(a)(4)', sec: '5.21', requirement: 'Safety reporting policy defining employee reporting requirements.', status: has(p.reporting) ? 'Met' : 'Gap', note: '', evidence: policyEv });
  add({ id: 'p-una', section: '5.21(a)(5)', sec: '5.21', requirement: 'Policy defining unacceptable behavior and conditions for discipline.', status: has(p.unacceptableBehavior) ? 'Met' : 'Gap', note: '', evidence: policyEv });
  add({ id: 'p-erp', section: '5.21(a)(6), 5.27(a)-(b)', sec: '5.27', requirement: 'Emergency response plan with delegation of authority and employee responsibilities.', status: has(p.erp.delegation) && has(p.erp.responsibilities) ? 'Met' : 'Gap', note: '', evidence: policyEv });
  add({
    id: 'p-erpc', section: '5.27(c)', sec: '5.27', requirement: 'ERP coordinated with the plans of organizations you interface with.',
    status: p.erp.coordinatedWith.length >= 2 ? 'Met' : p.erp.coordinatedWith.length === 1 ? 'Partial' : 'Gap',
    note: p.erp.coordinatedWith.length ? `Coordinated with: ${p.erp.coordinatedWith.map((c) => c.party).join(', ')}` : 'No coordination recorded.',
    evidence: policyEv, fixHint: 'On the Safety Policy page, record ERP coordination with the airport and FBO (AE or Safety Manager).',
  });
  add({ id: 'p-eth', section: '5.21(a)(7)', sec: '5.21', requirement: 'Code of ethics making safety the highest priority.', status: has(p.codeOfEthics) ? 'Met' : 'Gap', note: '', evidence: policyEv });
  add({ id: 'p-sig', section: '5.21(b)', sec: '5.21', requirement: 'Safety policy signed by the accountable executive.', status: p.signedBy && p.signedDate ? 'Met' : 'Gap', note: p.signedBy ? `Signed by ${p.signedBy} on ${p.signedDate}` : 'Not signed', evidence: policyEv, fixHint: 'Switch to the Accountable Executive role and sign the policy.' });
  const acks = state.bulletins.filter((b) => b.kind === 'Policy change' || b.kind === 'Safety bulletin' || b.kind === 'Hazard alert').length;
  add({ id: 'p-com', section: '5.21(c)', sec: '5.21', requirement: 'Safety policy documented and communicated throughout the organization.', status: acks > 0 ? 'Met' : 'Partial', note: 'Policy published in the app; bulletins with read-and-acknowledge in use.', evidence: [...policyEv, { label: 'Communications', route: 'promotion' }] });
  const pr = daysSince(p.lastReviewed, now);
  add({ id: 'p-rev', section: '5.21(d)', sec: '5.21', requirement: 'Safety policy regularly reviewed by the accountable executive.', status: pr <= POLICY_REVIEW_DAYS ? 'Met' : 'Gap', note: p.lastReviewed ? `Last reviewed ${p.lastReviewed} (company interval: ${POLICY_REVIEW_DAYS} days).` : 'Never reviewed', evidence: policyEv, fixHint: 'AE role: mark the policy reviewed (Safety Policy page) or tick it in a management review.' });

  add({ id: 'acc', section: '5.23(a)', sec: '5.23', requirement: 'Safety accountabilities defined for the AE, managers and employees.', status: p.accountabilities.length >= 3 ? 'Met' : 'Gap', note: `${p.accountabilities.length} accountability statements.`, evidence: [...policyEv, { label: 'Organization', route: 'org' }] });
  add({ id: 'acc-b', section: '5.23(b)', sec: '5.23', requirement: 'Management levels with authority to accept safety risk identified.', status: 'Met', note: 'Risk acceptance policy: Low = process owner, Medium = AE, High = unacceptable.', evidence: [{ label: 'Risk matrix & acceptance policy', route: 'matrix' }] });
  const ae = state.people.find((x) => x.role === 'ae');
  const sm = state.people.find((x) => x.role === 'safety');
  add({ id: 'ae', section: '5.25(a)-(b)', sec: '5.25', requirement: 'Accountable executive identified with the required authority and responsibilities.', status: ae ? 'Met' : 'Gap', note: ae ? `${ae.name}, ${ae.title}` : '', evidence: [{ label: 'Organization', route: 'org' }] });
  add({ id: 'mgmt', section: '5.25(c)', sec: '5.25', requirement: 'Management personnel designated to run the SMS on behalf of the AE.', status: sm ? 'Met' : 'Gap', note: sm ? `${sm.name}, ${sm.title}` : '', evidence: [{ label: 'Organization', route: 'org' }] });

  add({ id: 'srm-app', section: '5.51', sec: '5.51', requirement: 'SRM applied to new/revised systems, new procedures, and assurance findings.', status: state.changes.length > 0 ? 'Met' : 'Partial', note: `${state.changes.length} change records; ${state.hazards.filter((h) => h.source === 'Audit' || h.source === 'Investigation' || h.source === 'SPI trend').length} hazards from assurance.`, evidence: [{ label: 'Management of change', route: 'moc' }] });
  const analyzed = state.changes.filter((c) => Object.values(c.systemAnalysis).every((v) => v.trim()));
  add({ id: 'srm-sa', section: '5.53', sec: '5.53', requirement: 'System analysis and hazard identification process.', status: analyzed.length > 0 && state.hazards.length > 0 ? 'Met' : 'Partial', note: `${analyzed.length} change(s) with complete system analysis; ${state.hazards.length} hazards in register.`, evidence: [{ label: 'Hazard register', route: 'hazards' }, { label: 'Management of change', route: 'moc' }] });
  const assessed = state.hazards.filter((h) => h.initial);
  const unacceptedMedium = state.hazards.filter((h) => h.residual && h.status !== 'Closed' && !h.acceptance);
  add({ id: 'srm-ra', section: '5.55(a)-(c)', sec: '5.55', requirement: 'Risk analysis, a defined risk assessment method, and risk controls.', status: assessed.length > 0 ? 'Met' : 'Gap', note: `${assessed.length} hazards assessed with the 5\u00d75 matrix.`, evidence: [{ label: 'Risk matrix', route: 'matrix' }, { label: 'Hazard register', route: 'hazards' }] });
  add({ id: 'srm-d', section: '5.55(d)', sec: '5.55', requirement: 'Risk evaluated as acceptable with controls before implementation.', status: unacceptedMedium.length === 0 ? 'Met' : 'Partial', note: unacceptedMedium.length ? `${unacceptedMedium.length} assessed hazard(s) awaiting risk acceptance: ${unacceptedMedium.map((h) => h.id).join(', ')}` : 'All assessed hazards accepted.', evidence: [{ label: 'Hazard register', route: 'hazards' }], fixHint: 'Accept residual risk at the correct level (Director role for Low, AE for Medium).' });
  const notif = state.hazards.flatMap((h) => h.interfaceNotifications);
  add({ id: 'srm-57', section: '5.57', sec: '5.57', requirement: 'Hazards notified to interfacing persons who can address them.', status: notif.length > 0 ? 'Met' : 'Partial', note: `${notif.length} interface notification(s) recorded.`, evidence: [{ label: 'Hazard register', route: 'hazards' }] });

  add({ id: 'sa-mon', section: '5.71(a)(1)-(2)', sec: '5.71', requirement: 'Monitoring of operational processes and the operating environment.', status: state.spis.length > 0 ? 'Met' : 'Gap', note: `${state.spis.length} SPIs tracked monthly.`, evidence: [{ label: 'Safety performance', route: 'spis' }] });
  add({ id: 'sa-aud', section: '5.71(a)(3)-(4)', sec: '5.71', requirement: 'Audits of operational processes and evaluations of the SMS.', status: state.audits.some((a) => a.status === 'Closed') ? (state.audits.some((a) => a.type === 'Internal evaluation (SMS)' && a.status === 'Closed') ? 'Met' : 'Partial') : 'Gap', note: 'Operational audit closed; SMS evaluation status shown on Audits page.', evidence: [{ label: 'Audits & evaluations', route: 'audits' }], fixHint: 'Complete the planned SMS internal evaluation (Audits page).' });
  add({ id: 'sa-inv', section: '5.71(a)(5)-(6), (a)(8)', sec: '5.71', requirement: 'Investigations of incidents, non-compliance reports and external hazard notifications.', status: state.investigations.length > 0 ? 'Met' : 'Partial', note: `${state.investigations.length} investigation(s).`, evidence: [{ label: 'Investigations', route: 'investigations' }] });
  add({ id: 'sa-conf', section: '5.71(a)(7)', sec: '5.71', requirement: 'Confidential employee reporting system without concern of reprisal.', status: state.reports.length > 0 ? 'Met' : 'Gap', note: `${state.reports.length} reports (${state.reports.filter((r) => r.mode !== 'named').length} confidential/anonymous).`, evidence: [{ label: 'Hazard reports', route: 'reports' }] });
  add({ id: 'sa-ana', section: '5.71(b)', sec: '5.71', requirement: 'Processes to analyze the data collected.', status: 'Met', note: 'SPI charts with targets and alert levels; hazard and report trend views.', evidence: [{ label: 'Safety performance', route: 'spis' }] });
  const lastReview = [...state.reviews].sort((a, b) => b.date.localeCompare(a.date))[0];
  const rd = daysSince(lastReview?.date, now);
  add({ id: 'sa-73', section: '5.73(a)', sec: '5.73', requirement: 'Safety performance assessed against objectives, including AE reviews.', status: rd <= MGMT_REVIEW_DAYS ? 'Met' : lastReview ? 'Partial' : 'Gap', note: lastReview ? `Last management review ${lastReview.date} (company interval: ${MGMT_REVIEW_DAYS} days).` : 'No management review recorded.', evidence: [{ label: 'Management review', route: 'review' }], fixHint: 'Switch to the AE role and conduct a management review.' });
  const overdue = state.capas.filter((c) => c.status !== 'Closed' && c.due < now.toISOString().slice(0, 10));
  add({ id: 'sa-75', section: '5.75', sec: '5.75', requirement: 'Processes to correct safety performance deficiencies.', status: overdue.length === 0 ? 'Met' : 'Partial', note: overdue.length ? `${overdue.length} overdue CAPA(s): ${overdue.map((c) => c.id).join(', ')}` : 'No overdue CAPAs.', evidence: [{ label: 'CAPA', route: 'capa' }], fixHint: 'Progress overdue CAPAs to closure with an effectiveness check.' });

  const tr = trainingStatus(state, now);
  const notCurrent = tr.filter((t) => t.status !== 'Current');
  add({ id: 'sp-91', section: '5.91', sec: '5.91', requirement: 'Training so people in § 5.23 roles attain and maintain SMS competencies.', status: notCurrent.length === 0 ? 'Met' : 'Partial', note: notCurrent.length ? `${notCurrent.length} required course(s) expired or missing.` : 'All required SMS training current.', evidence: [{ label: 'Training records', route: 'promotion' }], fixHint: 'Record the missing/expired training on the Safety Promotion page.' });
  add({ id: 'sp-93', section: '5.93', sec: '5.93', requirement: 'Safety communication: SMS awareness, hazard info, why actions/changes were made.', status: state.bulletins.length > 0 ? 'Met' : 'Gap', note: `${state.bulletins.length} bulletins on file.`, evidence: [{ label: 'Communications', route: 'promotion' }] });

  add({ id: 'doc-95', section: '5.95', sec: '5.95', requirement: 'SMS documentation: safety policy and SMS processes/procedures.', status: 'Met', note: 'Policy and process descriptions maintained in this app (Learn page maps each process).', evidence: [...policyEv, { label: 'Learn', route: 'learn' }] });
  add({ id: 'doc-97', section: '5.97', sec: '5.97', requirement: 'Records retained: SRM, assurance (5 yrs), training (while employed), communications (24 months).', status: 'Met', note: 'Every change is kept in the hash-chained audit trail.', evidence: [{ label: 'Audit trail', route: 'trail' }] });

  return items;
}

export function readinessSummary(items: ReadinessItem[]) {
  const met = items.filter((i) => i.status === 'Met').length;
  const partial = items.filter((i) => i.status === 'Partial').length;
  const gap = items.filter((i) => i.status === 'Gap').length;
  return { met, partial, gap, total: items.length, percent: Math.round(((met + partial * 0.5) / items.length) * 100) };
}
