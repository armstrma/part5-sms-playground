import type { SmsState, Spi } from '../lib/types';
import { defaultMatrix } from '../lib/risk';

// All people, aircraft, places and events are FICTIONAL. Dates are generated relative to
// the moment the demo is reset so the data never goes stale.

export const OPERATOR = {
  name: 'Sierra Pass Air Charter',
  certificate: 'Part 135 on-demand (fictional certificate SPXA-DEMO)',
  base: 'Sierra Pass Regional Airport (fictional)',
  description:
    'A small on-demand Part 135 charter operator flying passengers to mountain and desert destinations with two King Air 350 turboprops and one Bell 407 helicopter. About 15 employees.',
  systemDescription: {
    processes: 'Charter sales and flight release, crew scheduling, flight operations (fixed wing and rotorcraft), maintenance under a CAMP-style program, ground handling and fueling via the airport FBO.',
    purpose: 'Safe, on-demand passenger transport under 14 CFR Part 135.',
    environment: 'High-elevation and mountain airports, winter icing, summer density altitude, wildfire smoke, wildlife near the base runway.',
    resources: '3 aircraft, 6 pilots, 3 mechanics, 1 hangar at base, contract fuel from the FBO, web-based scheduling.',
  },
};

const DAY = 86400000;

export function createSeed(now: Date = new Date()): Omit<SmsState, 'auditTrail'> {
  const d = (offsetDays: number) => new Date(now.getTime() + offsetDays * DAY).toISOString().slice(0, 10);
  const months: string[] = [];
  for (let i = 12; i >= 1; i--) {
    const m = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}`);
  }
  const series = (vals: number[]) => vals.map((value, i) => ({ month: months[i], value }));

  const spis: Spi[] = [
    {
      id: 'SPI-01', name: 'Unstabilized approaches per 100 sectors', objective: 'OBJ-1', unit: 'per 100 sectors', direction: 'lower',
      target: 1.0, alert: 1.5, owner: 'p-cp',
      data: series([0.6, 0.8, 0.5, 0.7, 0.9, 0.6, 0.8, 0.7, 0.9, 1.3, 1.6, 1.8]),
    },
    {
      id: 'SPI-02', name: 'Hazard reports submitted', objective: 'OBJ-2', unit: 'reports / month', direction: 'higher',
      target: 4, alert: 2, owner: 'p-sm',
      data: series([3, 4, 5, 4, 6, 5, 4, 5, 3, 4, 5, 6]),
    },
    {
      id: 'SPI-03', name: 'Repeat maintenance discrepancies', objective: 'OBJ-3', unit: 'per month', direction: 'lower',
      target: 2, alert: 3, owner: 'p-dom',
      data: series([1, 2, 1, 0, 2, 1, 3, 2, 1, 1, 2, 1]),
    },
    {
      id: 'SPI-04', name: 'CAPAs closed by due date', objective: 'OBJ-4', unit: '%', direction: 'higher',
      target: 90, alert: 75, owner: 'p-sm',
      data: series([100, 92, 95, 88, 90, 100, 93, 85, 91, 90, 80, 86]),
    },
  ];

  return {
    version: 1,
    seededAt: now.toISOString(),
    role: 'safety',
    matrix: defaultMatrix(),
    people: [
      { id: 'p-ae', name: 'Dana Whitfield', title: 'President & Accountable Executive', department: 'Executive', role: 'ae' },
      { id: 'p-sm', name: 'Jordan Kim', title: 'Safety Manager', reportsTo: 'p-ae', department: 'Safety', role: 'safety' },
      { id: 'p-do', name: 'Marcus Lee', title: 'Director of Operations', reportsTo: 'p-ae', department: 'Flight Operations', role: 'director' },
      { id: 'p-cp', name: 'Priya Raman', title: 'Chief Pilot', reportsTo: 'p-do', department: 'Flight Operations' },
      { id: 'p-dom', name: 'Ray Ortega', title: 'Director of Maintenance', reportsTo: 'p-ae', department: 'Maintenance' },
      { id: 'p-pil1', name: 'Alex Moreno', title: 'Captain, King Air 350', reportsTo: 'p-cp', department: 'Flight Operations', role: 'pilot' },
      { id: 'p-pil2', name: 'Sam Patel', title: 'First Officer, King Air 350', reportsTo: 'p-cp', department: 'Flight Operations' },
      { id: 'p-pil3', name: 'Chris Dunn', title: 'Pilot, Bell 407', reportsTo: 'p-cp', department: 'Flight Operations' },
      { id: 'p-mx1', name: 'Taylor Brooks', title: 'Mechanic (A&P/IA)', reportsTo: 'p-dom', department: 'Maintenance', role: 'mechanic' },
      { id: 'p-mx2', name: 'Jamie Fox', title: 'Mechanic (A&P)', reportsTo: 'p-dom', department: 'Maintenance' },
    ],
    aircraft: [
      { id: 'ac-21', type: 'Beechcraft King Air 350', callsign: 'Ship 21', notes: 'Fictional fleet number; no real registration used.' },
      { id: 'ac-22', type: 'Beechcraft King Air 350', callsign: 'Ship 22', notes: 'Fictional fleet number; no real registration used.' },
      { id: 'ac-31', type: 'Bell 407', callsign: 'Ship 31', notes: 'Fictional fleet number; no real registration used.' },
    ],
    policy: {
      statement:
        'Safety is the highest priority at Sierra Pass Air Charter. Management will provide the people, time and money needed to run our Safety Management System, and every employee is expected to identify and report hazards so we can manage risk before it causes harm.',
      objectives: [
        'OBJ-1: Keep unstabilized approaches at or below 1.0 per 100 sectors.',
        'OBJ-2: Maintain an active reporting culture of at least 4 hazard reports per month.',
        'OBJ-3: Keep repeat maintenance discrepancies at or below 2 per month.',
        'OBJ-4: Close at least 90% of corrective/preventive actions by their due date.',
      ],
      resources: 'The Accountable Executive commits budget for a part-time Safety Manager, SMS training for all staff, and time on the schedule for safety meetings and audits.',
      reporting:
        'All employees are expected to report hazards, errors, incidents and concerns. Reports may be named, confidential (identity known only to the Safety Manager) or anonymous. We will not take disciplinary action for honest reporting of errors or hazards.',
      unacceptableBehavior:
        'Discipline may follow for illegal acts, substance abuse, deliberate or reckless disregard of safety rules, or intentional falsification of records. Honest mistakes reported in good faith are not grounds for discipline.',
      codeOfEthics: 'Safety is our highest priority. All employees, managers and officers act with honesty, report hazards, and never pressure anyone to operate unsafely.',
      accountabilities: [
        { who: 'Accountable Executive', text: 'Final authority over operations; controls financial and human resources; signs and reviews the safety policy; reviews safety performance and directs corrective action.' },
        { who: 'Safety Manager', text: 'Coordinates the SMS, facilitates hazard identification and risk analysis, monitors control effectiveness, runs safety promotion, and reports SMS performance to the AE.' },
        { who: 'Director of Operations / Director of Maintenance', text: 'Own the SRM process for their areas, accept Low residual risk, implement controls, and assure their effectiveness.' },
        { who: 'All employees', text: 'Follow procedures and risk controls, report hazards, complete SMS training.' },
      ],
      signedBy: 'Dana Whitfield',
      signedDate: d(-300),
      lastReviewed: d(-300),
      erp: {
        summary: 'Emergency Response Plan covering overdue aircraft, accident/incident on and off airport, and media/family assistance.',
        delegation: 'AE is emergency director; DO is alternate; duty pilot initiates the overdue aircraft checklist.',
        responsibilities: 'Each manager has a role card in the ERP binder (notifications, records preservation, family liaison).',
        coordinatedWith: [],
      },
    },
    reports: [
      {
        id: 'HR-0141', date: d(-40), mode: 'named', reporterId: 'p-mx2', category: 'Ground ops', location: 'Base hangar',
        description: 'Tow bar shear pin on the King Air tug was replaced with a standard bolt.', suggestion: 'Stock correct shear pins; add to tug daily check.',
        status: 'Closed', hazardId: 'HZ-012', feedbackToReporter: 'Thanks. Correct pins stocked, tug checklist updated.',
      },
      {
        id: 'HR-0142', date: d(-25), mode: 'confidential', reporterId: 'p-pil3', category: 'Flight ops', location: 'Base, Rwy 27 approach',
        description: 'Flock of birds repeatedly near the approach end of Runway 27 at dusk.', suggestion: 'Ask airport to step up wildlife patrols; brief pilots.',
        status: 'In SRM', hazardId: 'HZ-014',
      },
      {
        id: 'HR-0143', date: d(-6), mode: 'anonymous', category: 'Maintenance', location: 'Base hangar',
        description: 'Torque wrench used on the 407 tail rotor job looked past its calibration sticker date.', suggestion: 'Audit calibrated tools.',
        status: 'New',
      },
    ],
    hazards: [
      {
        id: 'HZ-012', title: 'Incorrect shear pin on tow bar', system: 'Ground ops', description: 'Non-standard bolt installed in place of the tow bar shear pin.',
        consequences: 'Nose gear steering damage during towing.', source: 'Hazard report', sourceRef: 'HR-0141',
        initial: { likelihood: 3, severity: 3 },
        controls: [{ id: 'C1', text: 'Stock OEM shear pins; add pin check to tug daily inspection.', type: 'Administrative', owner: 'p-dom', status: 'Verified effective' }],
        residual: { likelihood: 2, severity: 2 },
        acceptance: { by: 'Ray Ortega', role: 'director', date: d(-30), level: 'Low', note: 'Accepted by DOM as process owner.' },
        status: 'Closed', interfaceNotifications: [], createdAt: d(-39),
      },
      {
        id: 'HZ-014', title: 'Bird activity on Runway 27 approach at dusk', system: 'Flight ops - all aircraft', description: 'Recurring bird flocks near approach end of Rwy 27.',
        consequences: 'Bird strike on approach; engine damage or windshield penetration.', source: 'Hazard report', sourceRef: 'HR-0142',
        initial: { likelihood: 4, severity: 4 },
        controls: [
          { id: 'C1', text: 'Notify airport operations; request increased wildlife patrols at dusk.', type: 'Engineering', owner: 'p-sm', status: 'Implemented' },
          { id: 'C2', text: 'Pilot briefing item and landing-light use on dusk arrivals.', type: 'Administrative', owner: 'p-cp', status: 'Implemented' },
        ],
        residual: { likelihood: 3, severity: 3 },
        status: 'Assessed',
        interfaceNotifications: [{ party: 'Sierra Pass Regional airport operations (fictional)', date: d(-20), note: 'Reported recurring bird activity per § 5.57.' }],
        createdAt: d(-24),
      },
      {
        id: 'HZ-009', title: 'Density altitude at high mountain destinations', system: 'Flight ops - Bell 407', description: 'Summer density altitude reduces hover performance at mountain landing sites.',
        consequences: 'Loss of tail rotor effectiveness or settling with power during approach/departure.', source: 'System analysis',
        initial: { likelihood: 4, severity: 5 },
        controls: [
          { id: 'C1', text: 'Mandatory hover performance calculation in flight release for sites above 6,000 ft DA.', type: 'Administrative', owner: 'p-do', status: 'Verified effective' },
          { id: 'C2', text: 'Seasonal weight limits for passenger loads.', type: 'Substitute', owner: 'p-do', status: 'Verified effective' },
        ],
        residual: { likelihood: 2, severity: 4 },
        acceptance: { by: 'Dana Whitfield', role: 'ae', date: d(-120), level: 'Medium', note: 'Accepted with SPI monitoring.' },
        status: 'Monitoring', interfaceNotifications: [], createdAt: d(-200),
      },
    ],
    changes: [
      {
        id: 'MOC-007', title: 'Add Bell 407 night operations', type: 'Revision of existing system', description: 'Extend helicopter ops to night VFR for medical transfers.',
        requestedBy: 'p-do',
        systemAnalysis: { function: 'Night passenger transfer flights', environment: 'Dark mountain terrain, limited lighting at landing sites', processes: 'Night currency, NVG not used', resources: 'Ship 31, 2 pilots', interfaces: 'Hospital helipad operators' },
        hazardIds: [], status: 'Proposed', createdAt: d(-10),
      },
    ],
    spis,
    audits: [
      {
        id: 'AUD-2026-03', title: 'Flight operations records audit', type: 'Internal audit', area: 'Flight operations', auditor: 'p-sm', date: d(-45), status: 'Closed',
        items: [
          { id: 'Q1', question: 'Are pilot training records complete and current?', reference: '§ 5.91; company training manual', result: 'Conforms', note: '' },
          { id: 'Q2', question: 'Are flight releases retained with the weight & balance?', reference: 'Company GOM', result: 'Observation', note: 'Two releases filed late but present.' },
          { id: 'Q3', question: 'Are FRATs completed before each flight?', reference: 'Company FRAT procedure', result: 'Finding', note: '3 of 40 sampled flights had no FRAT on file.' },
        ],
      },
      {
        id: 'EVAL-2026-01', title: 'Annual SMS internal evaluation', type: 'Internal evaluation (SMS)', area: 'Whole SMS', auditor: 'p-sm', date: d(30), status: 'Planned',
        items: [
          { id: 'Q1', question: 'Is the safety policy signed, communicated and reviewed?', reference: '§ 5.21(b)-(d)', result: 'Not assessed', note: '' },
          { id: 'Q2', question: 'Is the ERP coordinated with interfacing organizations?', reference: '§ 5.27(c)', result: 'Not assessed', note: '' },
          { id: 'Q3', question: 'Are SPIs reviewed by the AE against objectives?', reference: '§ 5.73(a)', result: 'Not assessed', note: '' },
        ],
      },
    ],
    investigations: [
      {
        id: 'INV-2026-02', title: 'Hard landing, Ship 22', kind: 'Incident', date: d(-70), lead: 'p-sm',
        summary: 'Firm landing in gusty crosswind; no damage found on inspection.', rootCause: 'Gust factor not added to approach speed.',
        contributing: ['Late ATIS update', 'FO pilot flying with limited gusty-crosswind experience'], status: 'Closed', links: ['CAPA-031'],
      },
    ],
    capas: [
      {
        id: 'CAPA-031', title: 'Gust-factor approach speed training', kind: 'Corrective', source: 'INV-2026-02', owner: 'p-cp', due: d(-40),
        rootCause: 'Gust factor not added to approach speed.', action: 'Add gusty crosswind module to recurrent training.', status: 'Closed',
        effectivenessCheck: 'No repeat events in 60 days; SPI-01 reviewed.',
      },
      {
        id: 'CAPA-032', title: 'Missing FRATs', kind: 'Corrective', source: 'AUD-2026-03', owner: 'p-do', due: d(-5),
        rootCause: 'FRAT is a paper form and not enforced at release.', action: 'Make FRAT a required field in the flight release.', status: 'Open',
      },
    ],
    reviews: [
      {
        id: 'MR-2026-Q1', date: d(-200), chair: 'p-ae', attendees: ['p-ae', 'p-sm', 'p-do', 'p-dom'],
        inputs: ['SPI dashboard', 'Open hazards', 'Audit results', 'CAPA status'], decisions: ['Fund calibrated tool tracking software', 'Keep Medium residual on HZ-009 with monitoring'],
        policyReviewed: false,
      },
    ],
    courses: [
      { id: 'CRS-SMS-ALL', name: 'SMS awareness (all employees)', intervalMonths: 24, requiredFor: ['p-ae', 'p-sm', 'p-do', 'p-cp', 'p-dom', 'p-pil1', 'p-pil2', 'p-pil3', 'p-mx1', 'p-mx2'] },
      { id: 'CRS-SMS-MGR', name: 'SMS for managers & AE', intervalMonths: 24, requiredFor: ['p-ae', 'p-sm', 'p-do', 'p-cp', 'p-dom'] },
      { id: 'CRS-SRM', name: 'Hazard ID & risk assessment workshop', intervalMonths: 24, requiredFor: ['p-sm', 'p-do', 'p-cp', 'p-dom'] },
    ],
    training: [
      ...['p-ae', 'p-sm', 'p-do', 'p-cp', 'p-dom', 'p-pil1', 'p-pil2', 'p-pil3', 'p-mx1'].map((p, i) => ({ id: `TR-${100 + i}`, personId: p, courseId: 'CRS-SMS-ALL', completed: d(-100 - i * 20) })),
      { id: 'TR-120', personId: 'p-ae', courseId: 'CRS-SMS-MGR', completed: d(-150) },
      { id: 'TR-121', personId: 'p-sm', courseId: 'CRS-SMS-MGR', completed: d(-150) },
      { id: 'TR-122', personId: 'p-do', courseId: 'CRS-SMS-MGR', completed: d(-150) },
      { id: 'TR-123', personId: 'p-cp', courseId: 'CRS-SMS-MGR', completed: d(-150) },
      { id: 'TR-124', personId: 'p-dom', courseId: 'CRS-SMS-MGR', completed: d(-800) },
      { id: 'TR-130', personId: 'p-sm', courseId: 'CRS-SRM', completed: d(-90) },
      { id: 'TR-131', personId: 'p-do', courseId: 'CRS-SRM', completed: d(-90) },
      { id: 'TR-132', personId: 'p-cp', courseId: 'CRS-SRM', completed: d(-90) },
      { id: 'TR-133', personId: 'p-dom', courseId: 'CRS-SRM', completed: d(-90) },
    ],
    bulletins: [
      {
        id: 'SB-2026-07', date: d(-20), title: 'Bird activity on Runway 27 at dusk', kind: 'Hazard alert',
        body: 'Recurring bird flocks have been reported near the approach end of Runway 27 around sunset. Brief it, use landing lights, and report sightings.',
        why: 'A confidential hazard report (HR-0142) identified the hazard; airport operations has been notified and is increasing patrols.',
        acknowledgedBy: ['p-pil1', 'p-pil3', 'p-cp'],
      },
      {
        id: 'SB-2026-06', date: d(-38), title: 'Tug shear pins', kind: 'Lessons learned',
        body: 'Only OEM shear pins go in the tow bar. The tug daily check now includes the pin.', why: 'A wrong bolt could transmit excess force to the nose gear (HR-0141).',
        acknowledgedBy: ['p-mx1', 'p-mx2', 'p-dom'],
      },
    ],
    scenarios: {},
  };
}
