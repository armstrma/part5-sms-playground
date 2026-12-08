import type { ScenarioStep } from '../lib/scoring';
import type { SmsState, Hazard } from '../lib/types';
import { upsert, nextId, today, logSystem } from '../lib/store';
import type { Likelihood, Severity } from '../lib/risk';

export interface Scenario {
  id: string;
  title: string;
  pillar: 'Safety Risk Management' | 'Safety Assurance' | 'Safety Policy' | 'Safety Promotion' | 'Declaration';
  difficulty: 'Intro' | 'Intermediate' | 'Advanced';
  alert: { from: string; channel: string; subject: string; body: string };
  evidence: { label: string; content: string }[];
  learningGoals: string[];
  steps: ScenarioStep[];
  /** where to go afterwards to see/continue the work in the SMS */
  followUp: { label: string; route: string }[];
  /** writes the outcome records into the SMS (all audit-logged) */
  apply?: (state: SmsState, answers: Record<string, string[]>) => SmsState;
}

const pick = (answers: Record<string, string[]>, step: string) => answers[step]?.[0];

function addHazard(state: SmsState, h: Omit<Hazard, 'id' | 'createdAt' | 'interfaceNotifications' | 'controls'> & Partial<Pick<Hazard, 'controls' | 'interfaceNotifications'>>, summary: string): [SmsState, string] {
  const id = nextId(state.hazards, 'HZ-');
  const hz: Hazard = { controls: [], interfaceNotifications: [], ...h, id, createdAt: today() };
  return [upsert(state, 'hazards', hz, summary), id];
}

export const SCENARIOS: Scenario[] = [
  // ---------------------------------------------------------------- 1
  {
    id: 'S1-unstable-approach',
    title: 'Confidential report: unstable approach at night',
    pillar: 'Safety Risk Management',
    difficulty: 'Intro',
    alert: {
      from: 'Confidential reporting system',
      channel: 'Hazard report (confidential)',
      subject: 'High and fast on final at Crestline Valley, continued to land',
      body: 'Night visual to Crestline Valley (fictional) Rwy 18 in a King Air. Tailwind on final; at 500 ft AGL I was about 25 kt fast and sinking 1,500 fpm. I continued and landed long. No damage. I think I pressed on because we were trying to beat the airport\u2019s 2200 curfew. Please keep my name out of it.',
    },
    evidence: [
      { label: 'Company stabilized-approach criteria (fictional GOM 4.12)', content: 'Stable by 500 ft AGL in VMC / 1,000 ft in IMC: on profile, Vref to Vref+10, sink rate under 1,000 fpm, configured. Otherwise go around.' },
      { label: 'SPI-01 trend', content: 'Unstabilized approaches per 100 sectors have been above the 1.0 target for the last three months (see Safety Performance).' },
      { label: 'Schedule note', content: 'Crestline Valley has a voluntary 2200 noise curfew. Dispatch has been booking arrivals at 2140\u20132155.' },
    ],
    learningGoals: ['Handle a confidential report correctly', 'Tell a hazard from an outcome', 'Rate risk with the matrix', 'Pick controls and the right acceptance level', 'Close the loop with the reporter'],
    steps: [
      {
        id: 'triage', type: 'single', prompt: 'The pilot filed this as confidential. What do you, the Safety Manager, do first?',
        cite: ['5.21', '5.71'],
        explain: 'Part 5 requires a safety reporting policy (§ 5.21(a)(4)), a policy on what behavior is unacceptable (§ 5.21(a)(5)), and a confidential employee reporting system where people can report without concern of reprisal (§ 5.71(a)(7)). Breaking confidentiality on the first report is the fastest way to kill your reporting culture.',
        options: [
          { id: 'a', text: 'Acknowledge receipt, protect the reporter\u2019s identity, log it and triage it into SRM.', points: 10, feedback: 'Correct. Protect the reporter and treat the report as safety data.' },
          { id: 'b', text: 'Forward it with the pilot\u2019s name to the Chief Pilot so they can counsel the pilot.', points: 2, feedback: 'Breaks the confidentiality the reporter asked for. The Chief Pilot can get de-identified details.' },
          { id: 'c', text: 'Ground the pilot pending a check ride and note it in their training file.', points: 0, feedback: 'Punishing an honest self-report contradicts the reporting policy and discourages future reports.' },
          { id: 'd', text: 'File it without action: nothing was damaged.', points: 0, feedback: 'No damage does not mean no hazard. Near-misses are the most valuable reports you get.' },
        ],
      },
      {
        id: 'hazard', type: 'single', prompt: 'What should you enter in the hazard register as the hazard?',
        cite: ['5.3', '5.53'],
        explain: '§ 5.3 defines a hazard as a condition or object that could foreseeably cause or contribute to an incident or accident. The unstable approach is the undesired state and the runway excursion is a possible consequence. Write the hazard as the condition you can control.',
        options: [
          { id: 'a', text: 'Unstable approach at Crestline Valley.', points: 3, feedback: 'That is the event (undesired state), not the underlying condition.' },
          { id: 'b', text: 'Night visual approaches to Crestline Rwy 18 with tailwinds, combined with schedule pressure from the curfew.', points: 10, feedback: 'Yes. A condition you can analyze and control.' },
          { id: 'c', text: 'Runway excursion.', points: 3, feedback: 'That is a potential consequence. It goes in the consequences field.' },
          { id: 'd', text: 'Pilot error.', points: 0, feedback: 'Blames a person and gives you nothing to control. Ask why the error was likely.' },
        ],
      },
      {
        id: 'rating', type: 'single', prompt: 'Rate the initial risk of a landing overrun from this hazard using the 5\u00d75 matrix.',
        cite: ['5.55', 'AC'],
        explain: 'Likelihood and severity describe a credible outcome of the hazard, not the hazard itself. AC 120-92D (para 3.4.4.3.6) warns against assuming the worst possible outcome; use reasonable expert judgment. Here the SPI shows recurring events, so Occasional is defensible, and an overrun at night is Hazardous.',
        options: [
          { id: 'a', text: 'Occasional \u00d7 Hazardous = High', points: 10, feedback: 'Most defensible given the rising SPI and night overrun potential.' },
          { id: 'b', text: 'Remote \u00d7 Major = Medium', points: 6, feedback: 'Reasonable, but the SPI trend suggests events are not remote.' },
          { id: 'c', text: 'Extremely Improbable \u00d7 Catastrophic = Low', points: 2, feedback: 'The evidence (SPI-01 trend) contradicts "extremely improbable".' },
          { id: 'd', text: 'Frequent \u00d7 Catastrophic = High', points: 4, feedback: 'Assumes the worst case. AC 120-92D cautions against that.' },
        ],
      },
      {
        id: 'controls', type: 'multi', prompt: 'Select the risk controls you would propose (choose all that apply).',
        cite: ['5.55'],
        explain: '§ 5.55(c) requires processes to develop risk controls. Good practice prefers controls that remove or engineer out the hazard over warnings and reminders (the "hierarchy of controls"). Discipline is not a risk control for an honest error.',
        options: [
          { id: 'a', text: 'Dispatch may not schedule Crestline arrivals within 30 minutes of the curfew.', correct: true, feedback: 'Removes the schedule pressure at the source.' },
          { id: 'b', text: 'Publish a no-fault go-around policy and add it to the approach brief.', correct: true, feedback: 'Makes the safe choice the easy choice.' },
          { id: 'c', text: 'Add Crestline to the special-airport briefing with night and tailwind limits.', correct: true, feedback: 'Targets the specific condition.' },
          { id: 'd', text: 'Add an unstable-approach go-around scenario to recurrent training.', correct: true, feedback: 'Training is a weaker but useful supporting control.' },
          { id: 'e', text: 'Issue the reporting pilot a written warning.', correct: false, feedback: 'Punitive, violates the reporting policy, and changes nothing about the hazard.' },
          { id: 'f', text: 'Rely on a "Fly Safe" poster in the crew room.', correct: false, feedback: 'Too weak to count as a risk control on its own.' },
        ],
      },
      {
        id: 'accept', type: 'single', prompt: 'With controls, the residual risk is Remote \u00d7 Major = Medium. Under Sierra Pass\u2019s acceptance policy, who accepts it?',
        cite: ['5.23', '5.55'],
        explain: '§ 5.23(b) requires you to identify the management levels that can accept risk; § 5.55(d) requires evaluating whether risk is acceptable with the controls before implementing them. Sierra Pass\u2019s (fictional) policy: Low = process owner, Medium = Accountable Executive, High = unacceptable. The Safety Manager facilitates SRM but does not own operational risk.',
        options: [
          { id: 'a', text: 'Safety Manager', points: 0, feedback: 'The SM facilitates and advises; they do not own the operation\u2019s risk.' },
          { id: 'b', text: 'Chief Pilot', points: 3, feedback: 'Not an acceptance authority in this policy.' },
          { id: 'c', text: 'Director of Operations', points: 4, feedback: 'DO can accept Low residual risk only under this policy.' },
          { id: 'd', text: 'Accountable Executive', points: 10, feedback: 'Correct for Medium residual risk here.' },
        ],
      },
      {
        id: 'close', type: 'multi', prompt: 'How do you close the loop? (choose all that apply)',
        cite: ['5.93', '5.73', '5.97'],
        explain: '§ 5.93 requires explaining why safety actions were taken and why procedures changed. § 5.73(a)(3) requires evaluating control effectiveness. § 5.97(a) says SRM outputs are kept as long as the control remains relevant.',
        options: [
          { id: 'a', text: 'Give de-identified feedback to the reporter on what changed.', correct: true, feedback: 'Feedback keeps people reporting.' },
          { id: 'b', text: 'Publish a bulletin explaining the new procedures and why.', correct: true, feedback: '§ 5.93(c)-(d).' },
          { id: 'c', text: 'Watch SPI-01 to confirm the controls work.', correct: true, feedback: 'Safety assurance closes the loop.' },
          { id: 'd', text: 'Keep the SRM record while the controls remain in use.', correct: true, feedback: '§ 5.97(a).' },
          { id: 'e', text: 'Close the report once the bulletin is out; no follow-up needed.', correct: false, feedback: 'Without checking effectiveness you do not know the controls work.' },
        ],
      },
    ],
    followUp: [{ label: 'Hazard register', route: 'hazards' }, { label: 'Communications', route: 'promotion' }, { label: 'SPI-01 chart', route: 'spis' }],
    apply: (state, answers) => {
      const ratings: Record<string, [Likelihood, Severity]> = { a: [4, 4], b: [3, 3], c: [1, 5], d: [5, 5] };
      const [l, s] = ratings[pick(answers, 'rating') ?? 'a'] ?? [4, 4];
      const rid = nextId(state.reports, 'HR-');
      let st = upsert(state, 'reports', {
        id: rid, date: today(), mode: 'confidential', reporterId: 'p-pil1', category: 'Flight ops', location: 'Crestline Valley (fictional) Rwy 18',
        description: 'High and fast night visual approach with tailwind; continued and landed long. Curfew pressure.', suggestion: '', status: 'In SRM', source: 'Scenario S1',
      }, 'Scenario S1: confidential report logged');
      let hid: string;
      [st, hid] = addHazard(st, {
        title: 'Night tailwind approaches to Crestline Rwy 18 with curfew pressure', system: 'Flight ops - KA350', description: 'Night visual approaches with tailwinds and schedule pressure from a 2200 curfew.',
        consequences: 'Runway overrun / excursion.', source: 'Hazard report', sourceRef: rid, initial: { likelihood: l, severity: s },
        controls: [
          { id: 'C1', text: 'No Crestline arrivals scheduled within 30 min of curfew.', type: 'Eliminate', owner: 'p-do', status: 'Proposed' },
          { id: 'C2', text: 'No-fault go-around policy in approach brief.', type: 'Administrative', owner: 'p-cp', status: 'Proposed' },
          { id: 'C3', text: 'Special-airport briefing with night/tailwind limits.', type: 'Administrative', owner: 'p-cp', status: 'Proposed' },
        ],
        residual: { likelihood: 3, severity: 3 }, status: 'Assessed',
      }, 'Scenario S1: hazard added to register');
      st = upsert(st, 'reports', { ...st.reports.find((r) => r.id === rid)!, hazardId: hid }, 'Scenario S1: report linked to hazard');
      return st;
    },
  },
  // ---------------------------------------------------------------- 2
  {
    id: 'S2-fuel-contamination',
    title: 'Water in the fuel: contamination found on preflight',
    pillar: 'Safety Assurance',
    difficulty: 'Intermediate',
    alert: {
      from: 'Taylor Brooks (Mechanic)',
      channel: 'Hazard report (named)',
      subject: 'Water and particulates in Ship 22 sumps',
      body: 'Preflight sump on Ship 22 this morning: water and particulates in both wing sumps, far more than normal. Ship 22 was fueled last night from the FBO\u2019s Truck 2 (fictional). Ship 21 was fueled from the same truck an hour later and is on the 0900 charter.',
    },
    evidence: [
      { label: 'Fuel log', content: 'Ship 22: 180 gal Jet-A, Truck 2, 2130. Ship 21: 210 gal Jet-A, Truck 2, 2235.' },
      { label: 'Sample jar photo note', content: 'Visible free water layer approx. 1 cm; brown particulates.' },
      { label: 'FBO contract (fictional)', content: 'FBO is responsible for truck quality control. Sierra Pass has no documented check of FBO fuel-quality records.' },
    ],
    learningGoals: ['Take immediate protective action', 'Notify interfacing persons (§ 5.57)', 'Scope an investigation', 'Drive a CAPA to closure', 'Know record retention'],
    steps: [
      {
        id: 'immediate', type: 'single', prompt: 'It is 0710. What happens now?',
        cite: ['5.57', '5.71'],
        explain: 'Contain first: protect aircraft and people, preserve evidence, and stop the hazard spreading. § 5.57 requires notifying interfacing persons (here the FBO) who could address the hazard.',
        options: [
          { id: 'a', text: 'Hold Ship 21 and Ship 22, keep the samples, and tell the FBO to stop using Truck 2.', points: 10, feedback: 'Contain, preserve, notify.' },
          { id: 'b', text: 'Let the 0900 go if the pilot gets a clean sump.', points: 3, feedback: 'One clean sump does not clear a known contamination source. Hold and inspect properly.' },
          { id: 'c', text: 'Put it on next week\u2019s safety meeting agenda.', points: 0, feedback: 'An active hazard needs action now.' },
          { id: 'd', text: 'Drain Ship 22 and return it to service; nothing else.', points: 2, feedback: 'Ignores Ship 21 and the source.' },
        ],
      },
      {
        id: 'notify', type: 'multi', prompt: 'Who do you notify? (choose all that apply)',
        cite: ['5.57'],
        explain: '§ 5.57: if you identify a hazard in the operating environment, notify interfacing persons who could address or mitigate it. Internally, the DOM and DO own the affected processes.',
        options: [
          { id: 'a', text: 'The FBO / fuel provider', correct: true, feedback: 'They own the truck and can fix the source.' },
          { id: 'b', text: 'Airport operations (fuel farm oversight)', correct: true, feedback: 'Another interfacing party that can mitigate.' },
          { id: 'c', text: 'DOM and Director of Operations', correct: true, feedback: 'Process owners for maintenance and flight release.' },
          { id: 'd', text: 'Post about it on social media to warn others', correct: false, feedback: 'Not a § 5.57 notification and may spread unverified information.' },
          { id: 'e', text: 'Nobody until our investigation is complete', correct: false, feedback: 'Others may be fueling from Truck 2 right now.' },
        ],
      },
      {
        id: 'scope', type: 'single', prompt: 'What should the investigation focus on?',
        cite: ['5.71', '5.73'],
        explain: '§ 5.71(a)(5)-(6) require investigating incidents and reports of potential non-compliance with your risk controls. § 5.73(a)(3) asks whether controls are effective. Look at the system, including your own missing controls, not just at who to blame.',
        options: [
          { id: 'a', text: 'Find out who at the FBO is at fault.', points: 0, feedback: 'Blame does not find the failed control.' },
          { id: 'b', text: 'Why fuel-quality controls (FBO truck checks and our own verification) failed, and whether ours are adequate.', points: 10, feedback: 'System focus, including your own gaps.' },
          { id: 'c', text: 'The cost of draining and refueling.', points: 0, feedback: 'A business question, not a safety investigation.' },
          { id: 'd', text: 'Only whether the pilot sumped correctly.', points: 3, feedback: 'Too narrow; the pilot did find it.' },
        ],
      },
      {
        id: 'capa', type: 'multi', prompt: 'Root cause: the truck\u2019s filter/separator was overdue and Sierra Pass had no step to verify FBO fuel quality. Which corrective/preventive actions do you raise?',
        cite: ['5.75', '5.51'],
        explain: '§ 5.75 requires processes to correct performance deficiencies. A new or ineffective control also means applying SRM again (§ 5.51(d)). Every CAPA needs an owner, a due date and an effectiveness check.',
        options: [
          { id: 'a', text: 'Add a fuel-quality verification step (truck sump record check) to our fueling procedure.', correct: true, feedback: 'Closes our own gap.' },
          { id: 'b', text: 'Periodically review the FBO\u2019s fuel QC records.', correct: true, feedback: 'Assures the interface.' },
          { id: 'c', text: 'Enter "contaminated fuel from contract fueler" in the hazard register and run SRM.', correct: true, feedback: '§ 5.51(d).' },
          { id: 'd', text: 'Set an effectiveness check date for the CAPA.', correct: true, feedback: 'Closure requires evidence it worked.' },
          { id: 'e', text: 'Close it: the FBO\u2019s truck is the FBO\u2019s problem.', correct: false, feedback: 'Your passengers fly on that fuel. The interface is your hazard too.' },
        ],
      },
      {
        id: 'retention', type: 'single', prompt: 'How long must you keep the investigation and CAPA records (safety assurance outputs)?',
        cite: ['5.97'],
        explain: '§ 5.97(b): outputs of safety assurance processes are retained for a minimum of 5 years. SRM outputs are kept as long as the control remains relevant (§ 5.97(a)); communications at least 24 consecutive calendar months (§ 5.97(d)).',
        options: [
          { id: 'a', text: 'At least 5 years', points: 10, feedback: '§ 5.97(b).' },
          { id: 'b', text: '24 calendar months', points: 3, feedback: 'That is the minimum for safety communications.' },
          { id: 'c', text: 'As long as the control remains relevant', points: 5, feedback: 'That is the rule for SRM outputs.' },
          { id: 'd', text: 'Until the aircraft is sold', points: 0, feedback: 'Not the rule.' },
        ],
      },
    ],
    followUp: [{ label: 'Investigations', route: 'investigations' }, { label: 'CAPA', route: 'capa' }, { label: 'Hazard register', route: 'hazards' }],
    apply: (state) => {
      const iid = nextId(state.investigations, 'INV-2026-');
      const cid = nextId(state.capas, 'CAPA-');
      let st = upsert(state, 'investigations', {
        id: iid, title: 'Water/particulates in Jet-A from FBO Truck 2', kind: 'Occurrence', date: today(), lead: 'p-sm',
        summary: 'Contamination found on Ship 22 preflight; Ship 21 held. FBO notified.', rootCause: 'FBO truck filter/separator overdue; no Sierra Pass fuel-quality verification step.',
        contributing: ['No review of FBO QC records', 'Night fueling, no witness'], status: 'Analysis', links: [cid],
      }, 'Scenario S2: investigation opened');
      st = upsert(st, 'capas', {
        id: cid, title: 'Fuel quality verification at fueling', kind: 'Preventive', source: iid, owner: 'p-dom', due: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        rootCause: 'No step to verify FBO fuel quality.', action: 'Add truck sump record check to fueling procedure; quarterly FBO QC record review.', status: 'Open',
      }, 'Scenario S2: CAPA raised');
      [st] = addHazard(st, {
        title: 'Contaminated fuel from contract fueler', system: 'Maintenance / Ground ops', description: 'Fuel from FBO trucks may contain water or particulates if FBO QC lapses.',
        consequences: 'Engine power loss.', source: 'Investigation', sourceRef: iid, initial: { likelihood: 3, severity: 5 }, status: 'Open',
        interfaceNotifications: [{ party: 'FBO fuel provider (fictional)', date: today(), note: 'Told to quarantine Truck 2 (§ 5.57).' }, { party: 'Airport operations (fictional)', date: today(), note: 'Informed of contamination (§ 5.57).' }],
      }, 'Scenario S2: hazard added with interface notifications');
      return st;
    },
  },
  // ---------------------------------------------------------------- 3
  {
    id: 'S3-new-route',
    title: 'Sales wants a new mountain destination next month',
    pillar: 'Safety Risk Management',
    difficulty: 'Intermediate',
    alert: {
      from: 'Marcus Lee (Director of Operations)',
      channel: 'Management of change request',
      subject: 'Weekly King Air trips to Granite Peak starting in 6 weeks',
      body: 'Sales signed a contract: weekly King Air flights to Granite Peak (fictional), field elevation 7,800 ft, 5,000 ft runway, terrain on three sides, no tower. Can we just add it to the schedule?',
    },
    evidence: [
      { label: 'Airport data (fictional)', content: 'Elev 7,800 ft. Rwy 5,000 x 75 ft, 1.5% upslope. Summer highs 85\u00b0F. No instrument approach. Jet-A available weekdays only.' },
      { label: 'Crew experience', content: '2 of 4 King Air captains have operated at airports above 7,000 ft.' },
    ],
    learningGoals: ['Recognize when SRM is triggered by change', 'Do a system analysis', 'Assess before implementing', 'Gate the change on risk acceptance'],
    steps: [
      {
        id: 'trigger', type: 'single', prompt: 'Does Part 5 require SRM before adding this destination?',
        cite: ['5.51', 'AC'],
        explain: '§ 5.51 applies SRM to new systems, revisions of existing systems and development of operational procedures. A new destination with new procedures is a system change. AC 120-92D (para 3.4.5.4.1) distinguishes the § 5.55 risk assessment from a per-flight FRAT.',
        options: [
          { id: 'a', text: 'Yes: it revises an existing system and needs new operating procedures.', points: 10, feedback: '§ 5.51(b)-(c).' },
          { id: 'b', text: 'No: SRM only applies after an incident.', points: 0, feedback: 'SRM is meant to be proactive.' },
          { id: 'c', text: 'A FRAT on each flight is enough.', points: 3, feedback: 'A FRAT assesses one flight\u2019s conditions; it does not replace SRM on the change.' },
          { id: 'd', text: 'Only if the FAA inspector asks.', points: 0, feedback: 'Part 5 places the obligation on you.' },
        ],
      },
      {
        id: 'analysis', type: 'multi', prompt: 'What must the system analysis consider? (choose all that apply)',
        cite: ['5.53'],
        explain: '§ 5.53(b) lists five things to consider: function and purpose, operating environment, processes and procedures, personnel/equipment/facilities, and interfaces.',
        options: [
          { id: 'a', text: 'Function and purpose of the new operation', correct: true, feedback: '§ 5.53(b)(1).' },
          { id: 'b', text: 'Operating environment: terrain, density altitude, weather', correct: true, feedback: '§ 5.53(b)(2).' },
          { id: 'c', text: 'Processes and procedures: dispatch, performance calcs, briefings', correct: true, feedback: '§ 5.53(b)(3).' },
          { id: 'd', text: 'Personnel, equipment and facilities: crew experience, runway, fuel', correct: true, feedback: '§ 5.53(b)(4).' },
          { id: 'e', text: 'Interfaces: destination FBO, ATC, the customer', correct: true, feedback: '§ 5.53(b)(5).' },
          { id: 'f', text: 'Projected profit margin of the contract', correct: false, feedback: 'A business input, not part of the system analysis.' },
        ],
      },
      {
        id: 'high', type: 'single', prompt: 'One hazard, "summer takeoff performance at high density altitude on a short upslope runway", rates Occasional \u00d7 Catastrophic = High. What next?',
        cite: ['5.55'],
        explain: '§ 5.55(c)-(d): develop controls, then evaluate whether the risk will be acceptable with the controls applied before implementing. Under Sierra Pass\u2019s policy, High is unacceptable.',
        options: [
          { id: 'a', text: 'The AE accepts it because the contract is valuable.', points: 0, feedback: 'High is unacceptable under this policy. Commercial value does not lower risk.' },
          { id: 'b', text: 'Develop controls and reassess residual risk before any flight is scheduled.', points: 10, feedback: '§ 5.55(c)-(d).' },
          { id: 'c', text: 'Start flying and reassess after the first month.', points: 0, feedback: '§ 5.55(d) requires the evaluation before implementation.' },
          { id: 'd', text: 'The Safety Manager signs it off.', points: 0, feedback: 'Not an acceptance authority, and High is not acceptable anyway.' },
        ],
      },
      {
        id: 'controls', type: 'multi', prompt: 'Which controls would you propose?',
        cite: ['5.55'],
        explain: 'Controls should change the conditions (weight, time of day, who flies) rather than rely on exhortation.',
        options: [
          { id: 'a', text: 'Performance-limited takeoff weight tables for summer temperatures.', correct: true, feedback: 'Directly addresses the hazard.' },
          { id: 'b', text: 'Airport qualification and captain-only takeoffs/landings at Granite Peak.', correct: true, feedback: 'Addresses crew experience.' },
          { id: 'c', text: 'Daylight-only operations for the first season.', correct: true, feedback: 'Removes night terrain exposure.' },
          { id: 'd', text: 'Mandatory alternate and fuel planning for weekend fuel unavailability.', correct: true, feedback: 'Addresses an interface.' },
          { id: 'e', text: 'A memo asking pilots to be extra careful.', correct: false, feedback: 'Not a meaningful control.' },
        ],
      },
      {
        id: 'gate', type: 'single', prompt: 'When can the first Granite Peak flight be scheduled?',
        cite: ['5.55', '5.23', '5.73'],
        explain: 'After controls are in place and residual risk is assessed and accepted at the level § 5.23(b) assigns. Afterwards, § 5.73(a)(4) has you watch for environmental changes that introduce new hazards.',
        options: [
          { id: 'a', text: 'When controls are implemented, crews trained, and the residual risk accepted by the right authority.', points: 10, feedback: 'Correct gate.' },
          { id: 'b', text: 'As soon as the contract is signed.', points: 0, feedback: 'Skips SRM entirely.' },
          { id: 'c', text: 'After the first flight shows it is fine.', points: 0, feedback: 'That is testing in production.' },
        ],
      },
    ],
    followUp: [{ label: 'Management of change', route: 'moc' }, { label: 'Risk matrix', route: 'matrix' }],
    apply: (state) => {
      let hid: string;
      let st: SmsState;
      [st, hid] = addHazard(state, {
        title: 'Summer takeoff performance at Granite Peak (high DA, short upslope runway)', system: 'Flight ops - KA350', description: '7,800 ft elevation, 5,000 ft runway, terrain on three sides.',
        consequences: 'Failure to climb / terrain impact after takeoff.', source: 'Change management', initial: { likelihood: 4, severity: 5 },
        controls: [
          { id: 'C1', text: 'Performance-limited summer weight tables.', type: 'Administrative', owner: 'p-do', status: 'Proposed' },
          { id: 'C2', text: 'Airport qualification; captain-only takeoffs/landings.', type: 'Training', owner: 'p-cp', status: 'Proposed' },
          { id: 'C3', text: 'Daylight-only first season.', type: 'Eliminate', owner: 'p-do', status: 'Proposed' },
        ],
        residual: { likelihood: 2, severity: 5 }, status: 'Assessed',
      }, 'Scenario S3: hazard identified for change');
      const mid = nextId(st.changes, 'MOC-');
      st = upsert(st, 'changes', {
        id: mid, title: 'Add Granite Peak (fictional) weekly King Air service', type: 'Revision of existing system', description: 'New mountain destination for a contract customer.',
        requestedBy: 'p-do',
        systemAnalysis: { function: 'Weekly passenger charter', environment: '7,800 ft elevation, terrain, summer DA', processes: 'Dispatch, performance calcs, special-airport brief', resources: '2 KA350, 4 captains (2 experienced)', interfaces: 'Destination FBO (weekday fuel), customer' },
        hazardIds: [hid], status: 'SRM in progress', createdAt: today(),
      }, 'Scenario S3: change record created; SRM triggered');
      return st;
    },
  },
  // ---------------------------------------------------------------- 4
  {
    id: 'S4-spi-missed',
    title: 'SPI alert: unstabilized approaches over target',
    pillar: 'Safety Assurance',
    difficulty: 'Intermediate',
    alert: {
      from: 'SMS dashboard',
      channel: 'Monthly SPI digest',
      subject: 'SPI-01 above target 3 months running; now above alert level',
      body: 'Unstabilized approaches per 100 sectors: target 1.0, alert 1.5. Last three months: 1.3, 1.6, 1.8.',
    },
    evidence: [
      { label: 'SPI-01', content: 'See the Safety Performance page for the 12-month chart.' },
      { label: 'Breakdown (fictional)', content: '7 of the last 10 events: Crestline Valley, night, crews hired in the past 6 months.' },
    ],
    learningGoals: ['Interpret an SPI exceedance', 'Know the AE\u2019s review role', 'Feed assurance findings back into SRM', 'Prepare a management review'],
    steps: [
      {
        id: 'meaning', type: 'single', prompt: 'What does a sustained SPI exceedance mean in Part 5 terms?',
        cite: ['5.73'],
        explain: '§ 5.73(a) has you assess performance against objectives to find ineffective controls, environmental changes and new hazards; § 5.73(b) sends those into SRM.',
        options: [
          { id: 'a', text: 'Possible ineffective controls or a new hazard: assess it and feed the result into SRM.', points: 10, feedback: '§ 5.73(a)-(b).' },
          { id: 'b', text: 'The target was too strict; raise it to 2.0.', points: 0, feedback: 'Moving the goalposts hides the signal.' },
          { id: 'c', text: 'Nothing until there is an accident.', points: 0, feedback: 'SPIs exist to act before accidents.' },
          { id: 'd', text: 'Counsel the pilot with the most events.', points: 2, feedback: 'Individual focus misses system causes.' },
        ],
      },
      {
        id: 'who', type: 'single', prompt: 'Who must regularly review safety performance and direct action on substandard performance?',
        cite: ['5.25', '5.73'],
        explain: '§ 5.25(b)(5): the accountable executive regularly reviews safety performance and directs actions under § 5.75. § 5.73(a) includes AE reviews.',
        options: [
          { id: 'a', text: 'The Accountable Executive', points: 10, feedback: '§ 5.25(b)(5).' },
          { id: 'b', text: 'Only the Safety Manager', points: 3, feedback: 'The SM reports to the AE (§ 5.25(c)(5)), but the AE must review.' },
          { id: 'c', text: 'The FAA inspector', points: 0, feedback: 'The FAA oversees; you own the review.' },
          { id: 'd', text: 'The insurance underwriter', points: 0, feedback: 'Not a Part 5 role.' },
        ],
      },
      {
        id: 'analyze', type: 'multi', prompt: 'How should you analyze the data? (choose all that apply)',
        cite: ['5.71'],
        explain: '§ 5.71(b) requires processes to analyze the data you collect.',
        options: [
          { id: 'a', text: 'Break events down by airport, aircraft, time of day and crew experience.', correct: true, feedback: 'Finds the pattern.' },
          { id: 'b', text: 'Check whether earlier CAPAs were implemented as designed.', correct: true, feedback: 'Control effectiveness.' },
          { id: 'c', text: 'Look for environmental changes (new destinations, seasonal winds, schedules).', correct: true, feedback: '§ 5.73(a)(4).' },
          { id: 'd', text: 'Remove the outlier months so the average looks normal.', correct: false, feedback: 'Data manipulation. Never.' },
        ],
      },
      {
        id: 'act', type: 'single', prompt: 'The pattern points to Crestline at night with newer crews. What do you do?',
        cite: ['5.73', '5.75', '5.51'],
        explain: 'Ineffective controls or new hazards go back into SRM (§ 5.73(b), § 5.51(d)); § 5.75 requires correcting the deficiency.',
        options: [
          { id: 'a', text: 'Run SRM on the Crestline night hazard, update controls, and raise a CAPA with an effectiveness check.', points: 10, feedback: 'Closes the loop.' },
          { id: 'b', text: 'Stop tracking SPI-01.', points: 0, feedback: 'Removes visibility.' },
          { id: 'c', text: 'Put it on the agenda for the annual review in 12 months.', points: 2, feedback: 'Too slow for an alert-level exceedance.' },
        ],
      },
      {
        id: 'review', type: 'multi', prompt: 'What goes into the management review with the AE?',
        cite: ['5.25', '5.21', '5.73'],
        explain: 'Use the review to look at performance against objectives, corrective action status, resource needs, and whether the policy is still appropriate (§ 5.21(d), § 5.25(b)(4)-(5)).',
        options: [
          { id: 'a', text: 'SPI trends against objectives', correct: true, feedback: '' },
          { id: 'b', text: 'Status of open CAPAs and overdue items', correct: true, feedback: '' },
          { id: 'c', text: 'Resource needs (training, schedule changes)', correct: true, feedback: '§ 5.21(a)(3).' },
          { id: 'd', text: 'Whether the safety policy is still appropriate', correct: true, feedback: '§ 5.21(d).' },
          { id: 'e', text: 'A ranking of pilots by number of events for discipline', correct: false, feedback: 'Undermines reporting and is not systemic.' },
        ],
      },
    ],
    followUp: [{ label: 'Safety performance (SPIs)', route: 'spis' }, { label: 'Management review', route: 'review' }],
    apply: (state) => {
      const cid = nextId(state.capas, 'CAPA-');
      return upsert(state, 'capas', {
        id: cid, title: 'SPI-01 exceedance: Crestline night approaches', kind: 'Corrective', source: 'SPI-01', owner: 'p-cp', due: new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10),
        rootCause: 'Night approaches at Crestline by newer crews; existing controls not effective.', action: 'SRM review of Crestline night ops; airport qualification for new crews; re-measure SPI-01 for 3 months.', status: 'Open',
      }, 'Scenario S4: CAPA raised from SPI exceedance');
    },
  },
  // ---------------------------------------------------------------- 5
  {
    id: 'S5-audit-finding',
    title: 'Internal evaluation finds gaps in report closure',
    pillar: 'Safety Assurance',
    difficulty: 'Intermediate',
    alert: {
      from: 'Internal evaluation team',
      channel: 'Audit result',
      subject: 'Report closure: feedback and effectiveness checks missing',
      body: 'Sample of 12 hazard reports from last quarter: 4 had no feedback recorded to the reporter; 2 hazards were closed without any check that the controls worked.',
    },
    evidence: [
      { label: 'SMS manual (fictional) 3.4', content: 'Report closure requires feedback to the reporter and verification of control effectiveness.' },
      { label: 'Workload note', content: 'The Safety Manager is part-time and closes every report personally.' },
    ],
    learningGoals: ['Classify findings', 'Link a finding to Part 5', 'Find a systemic root cause', 'Close a CAPA only on evidence'],
    steps: [
      {
        id: 'classify', type: 'single', prompt: 'How do you classify this result?',
        cite: ['5.71'],
        explain: 'A finding is a nonconformance with a requirement or your own documented procedure; an observation is a note that does not need managing as a nonconformance. Auditing operational processes is required by § 5.71(a)(3).',
        options: [
          { id: 'a', text: 'Finding: it does not conform to our documented procedure.', points: 10, feedback: 'Correct.' },
          { id: 'b', text: 'Observation only.', points: 3, feedback: 'The manual requires these steps, so this is a nonconformance.' },
          { id: 'c', text: 'Not an issue: the hazards were handled.', points: 0, feedback: 'Unverified controls are not "handled".' },
        ],
      },
      {
        id: 'regs', type: 'multi', prompt: 'Which Part 5 requirements does this touch? (choose all that apply)',
        cite: ['5.73', '5.93'],
        explain: '§ 5.73(a)(3) requires evaluating control effectiveness; § 5.93(c) requires explaining why safety actions were taken.',
        options: [
          { id: 'a', text: '§ 5.73(a)(3) evaluate the effectiveness of risk controls', correct: true, feedback: '' },
          { id: 'b', text: '§ 5.93(c) explain why safety actions have been taken', correct: true, feedback: '' },
          { id: 'c', text: '§ 5.9(e) single-pilot exemptions', correct: false, feedback: 'Sierra Pass is not a single-pilot operator.' },
          { id: 'd', text: '§ 5.1 applicability', correct: false, feedback: 'Not relevant to the finding.' },
        ],
      },
      {
        id: 'root', type: 'single', prompt: 'What is the most useful root cause statement?',
        cite: ['5.75'],
        explain: 'Root causes should point at the process so the fix holds after people change.',
        options: [
          { id: 'a', text: 'Closure depends on one part-time person and the workflow does not enforce feedback or effectiveness checks.', points: 10, feedback: 'Systemic and fixable.' },
          { id: 'b', text: 'The Safety Manager is careless.', points: 0, feedback: 'Blame, not cause.' },
          { id: 'c', text: 'Pilots submit too many reports.', points: 0, feedback: 'A high reporting rate is a good thing.' },
        ],
      },
      {
        id: 'capa', type: 'multi', prompt: 'Which actions go into the CAPA?',
        cite: ['5.75'],
        explain: '§ 5.75: correct the deficiency. Assign an owner, a due date, and plan how you will verify it worked.',
        options: [
          { id: 'a', text: 'Make feedback and effectiveness check required steps before a report can close.', correct: true, feedback: '' },
          { id: 'b', text: 'Let process owners (DO/DOM) close reports in their areas.', correct: true, feedback: 'Spreads the load to the risk owners.' },
          { id: 'c', text: 'Schedule a follow-up sample audit in 90 days.', correct: true, feedback: 'Effectiveness verification.' },
          { id: 'd', text: 'Stop accepting anonymous reports to reduce volume.', correct: false, feedback: 'Weakens the reporting system § 5.71(a)(7) requires.' },
        ],
      },
      {
        id: 'closeout', type: 'single', prompt: 'When can the CAPA be closed?',
        cite: ['5.75', '5.73'],
        explain: 'Close on evidence: the follow-up sample shows the deficiency is corrected.',
        options: [
          { id: 'a', text: 'When the follow-up audit shows reports are closing correctly.', points: 10, feedback: 'Evidence-based closure.' },
          { id: 'b', text: 'As soon as the procedure is edited.', points: 4, feedback: 'Implemented is not the same as effective.' },
          { id: 'c', text: 'At the due date, whatever the status.', points: 0, feedback: 'Dates do not close findings.' },
        ],
      },
    ],
    followUp: [{ label: 'Audits & evaluations', route: 'audits' }, { label: 'CAPA', route: 'capa' }],
    apply: (state) => {
      const cid = nextId(state.capas, 'CAPA-');
      return upsert(state, 'capas', {
        id: cid, title: 'Report closure missing feedback/effectiveness checks', kind: 'Corrective', source: 'EVAL-2026-01', owner: 'p-sm', due: new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10),
        rootCause: 'Single part-time closer; workflow does not enforce required steps.', action: 'Required closure fields; process owners close their reports; 90-day follow-up sample.', status: 'Open',
      }, 'Scenario S5: CAPA raised from internal evaluation finding');
    },
  },
  // ---------------------------------------------------------------- 6
  {
    id: 'S6-declaration',
    title: 'The AE asks: are we ready to declare?',
    pillar: 'Declaration',
    difficulty: 'Advanced',
    alert: {
      from: 'Dana Whitfield (Accountable Executive)',
      channel: 'Email',
      subject: 'FAA asked about our Part 5 declaration',
      body: 'Our principal operations inspector asked when we will send our Part 5 declaration of compliance. Are we ready for me to sign? What goes in it?',
    },
    evidence: [
      { label: 'Gap report snapshot (seed data)', content: 'Open items: ERP not coordinated with other organizations; Director of Maintenance\u2019s "SMS for managers" training expired; last AE management review over 6 months ago. Safety policy signed; confidential reporting system in use.' },
      { label: 'Tip', content: 'Open the Declaration Readiness page to see the live gap assessment with evidence links.' },
    ],
    learningGoals: ['Know the § 5.9 deadline', 'Know what the declaration contains and who signs', 'Use a gap assessment honestly', 'Know what happens after'],
    steps: [
      {
        id: 'deadline', type: 'single', prompt: 'For an existing Part 135 operator, what is the deadline to implement the SMS and submit the declaration?',
        cite: ['5.9'],
        explain: '§ 5.9(a): no later than May 28, 2027.',
        options: [
          { id: 'a', text: 'May 28, 2027', points: 10, feedback: '§ 5.9(a)(1)-(2).' },
          { id: 'b', text: 'December 31, 2026', points: 0, feedback: 'Not the rule.' },
          { id: 'c', text: 'No deadline for existing operators', points: 0, feedback: 'Existing operators are covered by § 5.9(a).' },
          { id: 'd', text: '30 days after the inspector asks', points: 0, feedback: 'Not the rule.' },
        ],
      },
      {
        id: 'contents', type: 'multi', prompt: 'Per AC 120-92D, what must the declaration of compliance contain?',
        cite: ['AC', '5.9'],
        explain: 'AC 120-92D para 3.2.5.3.2 lists: the organization\u2019s name and certificate number (if applicable), its physical address, and a statement that it has developed and implemented an SMS meeting Part 5.',
        options: [
          { id: 'a', text: 'Organization name and certificate number', correct: true, feedback: '' },
          { id: 'b', text: 'Physical address', correct: true, feedback: '' },
          { id: 'c', text: 'Statement that an SMS meeting Part 5 has been developed and implemented', correct: true, feedback: '' },
          { id: 'd', text: 'Copies of all hazard reports', correct: false, feedback: 'Records are made available on request (§ 5.9(d)), not attached.' },
          { id: 'e', text: 'A third-party rating certificate (e.g., ARGUS, Wyvern, IS-BAO)', correct: false, feedback: 'Voluntary ratings do not substitute for Part 5 compliance.' },
        ],
      },
      {
        id: 'signer', type: 'single', prompt: 'Who signs the declaration?',
        cite: ['AC'],
        explain: 'AC 120-92D para 3.2.5.3.3: the accountable executive or another senior member of management.',
        options: [
          { id: 'a', text: 'The AE or another senior member of management', points: 10, feedback: '' },
          { id: 'b', text: 'Only the Safety Manager', points: 3, feedback: 'Senior management signs.' },
          { id: 'c', text: 'The consultant who helped build the SMS', points: 0, feedback: 'The operator owns its SMS and its declaration.' },
          { id: 'd', text: 'The FAA inspector', points: 0, feedback: 'The operator submits it to the FAA.' },
        ],
      },
      {
        id: 'gaps', type: 'multi', prompt: 'From the gap report snapshot, which items must be fixed before the AE signs?',
        cite: ['5.27', '5.91', '5.73'],
        explain: 'A declaration is a legal statement (AC 120-92D para 3.2.5.3.1). Close real gaps first: § 5.27(c) ERP coordination, § 5.91 training for people in § 5.23 roles, and § 5.73(a) AE review of performance.',
        options: [
          { id: 'a', text: 'ERP not coordinated with interfacing organizations (§ 5.27(c))', correct: true, feedback: '' },
          { id: 'b', text: 'DOM\u2019s SMS manager training expired (§ 5.91)', correct: true, feedback: '' },
          { id: 'c', text: 'AE review of safety performance overdue (§ 5.73(a))', correct: true, feedback: '' },
          { id: 'd', text: 'No confidential reporting system (§ 5.71(a)(7))', correct: false, feedback: 'The snapshot shows it in use.' },
          { id: 'e', text: 'Safety policy not signed (§ 5.21(b))', correct: false, feedback: 'The snapshot shows it signed.' },
        ],
      },
      {
        id: 'after', type: 'single', prompt: 'What happens after the FAA receives the declaration?',
        cite: ['AC', '5.9'],
        explain: 'AC 120-92D para 3.2.5.3.4: the office updates the operator\u2019s status, and SMS performance is validated through routine surveillance. § 5.9(c) requires maintaining the SMS.',
        options: [
          { id: 'a', text: 'The FAA validates SMS performance during routine surveillance; you keep running and improving it.', points: 10, feedback: '' },
          { id: 'b', text: 'The FAA issues an SMS approval certificate.', points: 0, feedback: 'Part 135 operators declare; there is no approval certificate.' },
          { id: 'c', text: 'Done. The SMS can be shelved.', points: 0, feedback: '§ 5.9(c) requires maintaining it.' },
        ],
      },
    ],
    followUp: [{ label: 'Declaration readiness', route: 'readiness' }, { label: 'Safety policy (ERP)', route: 'policy' }, { label: 'Training', route: 'promotion' }],
    apply: (state) => logSystem(state, 'readiness', 'declaration', 'Scenario S6: declaration readiness reviewed with AE'),
  },
  // ---------------------------------------------------------------- 7
  {
    id: 'S7-pressure',
    title: 'Anonymous report: pressure to fly short on rest',
    pillar: 'Safety Policy',
    difficulty: 'Advanced',
    alert: {
      from: 'Anonymous',
      channel: 'Hazard report (anonymous)',
      subject: 'Called on rest for short-notice trips',
      body: 'Scheduling keeps calling crews during rest to pick up short-notice trips and says "everyone else does it". Last week I flew a late trip after about 4 hours of sleep.',
    },
    evidence: [{ label: 'Scheduling log (fictional)', content: '6 short-notice trip assignments in the last 30 days, 4 initiated during a crewmember\u2019s scheduled rest.' }],
    learningGoals: ['Handle anonymous reports', 'Apply policy elements', 'Investigate potential non-compliance', 'Communicate without identifying anyone'],
    steps: [
      {
        id: 'anon', type: 'single', prompt: 'You cannot contact the reporter. What do you do?',
        cite: ['5.71', '5.21'],
        explain: 'Anonymous reports are still safety data. Trying to unmask the reporter breaks the "without concern of reprisal" promise in § 5.71(a)(7).',
        options: [
          { id: 'a', text: 'Treat it as valid data: triage it and investigate the scheduling process.', points: 10, feedback: '' },
          { id: 'b', text: 'Ignore it: anonymous reports are unverifiable.', points: 0, feedback: 'You can verify the process from the scheduling log.' },
          { id: 'c', text: 'Use the schedule to work out who wrote it and ask them.', points: 0, feedback: 'Destroys trust in the reporting system.' },
        ],
      },
      {
        id: 'policy', type: 'multi', prompt: 'Which safety policy elements apply?',
        cite: ['5.21'],
        explain: '§ 5.21(a)(4) reporting policy, (a)(5) unacceptable behavior, (a)(7) code of ethics making safety the highest priority.',
        options: [
          { id: 'a', text: 'Safety reporting policy (§ 5.21(a)(4))', correct: true, feedback: '' },
          { id: 'b', text: 'Unacceptable behavior and discipline policy (§ 5.21(a)(5))', correct: true, feedback: 'Pressuring crews may be unacceptable behavior.' },
          { id: 'c', text: 'Code of ethics: safety is the highest priority (§ 5.21(a)(7))', correct: true, feedback: '' },
          { id: 'd', text: 'Emergency response plan (§ 5.27)', correct: false, feedback: 'Not an emergency.' },
        ],
      },
      {
        id: 'investigate', type: 'single', prompt: 'How do you handle it in safety assurance?',
        cite: ['5.71'],
        explain: '§ 5.71(a)(6): investigate reports of potential non-compliance with regulatory standards (e.g., rest rules) or with your own risk controls.',
        options: [
          { id: 'a', text: 'Open an investigation into potential non-compliance with rest requirements and company controls.', points: 10, feedback: '' },
          { id: 'b', text: 'It is an HR matter, not SMS.', points: 0, feedback: 'Fatigue and rest are safety issues.' },
          { id: 'c', text: 'Ask the scheduler; close it if they deny it.', points: 2, feedback: 'The log is evidence; a denial is not an investigation.' },
        ],
      },
      {
        id: 'communicate', type: 'single', prompt: 'The investigation confirms the pattern and a rest-protection procedure is adopted. How do you communicate it?',
        cite: ['5.93'],
        explain: '§ 5.93(c)-(d): explain why safety actions were taken and why procedures changed, without exposing the reporter.',
        options: [
          { id: 'a', text: 'Publish a bulletin on the new procedure and why it changed, crediting "a safety report".', points: 10, feedback: '' },
          { id: 'b', text: 'Say nothing to avoid embarrassment.', points: 0, feedback: 'Silence tells people reporting does not work.' },
          { id: 'c', text: 'Name the scheduler in the bulletin.', points: 0, feedback: 'Shaming individuals undermines a just culture.' },
        ],
      },
    ],
    followUp: [{ label: 'Hazard reports', route: 'reports' }, { label: 'Investigations', route: 'investigations' }],
    apply: (state) => {
      const rid = nextId(state.reports, 'HR-');
      let st = upsert(state, 'reports', {
        id: rid, date: today(), mode: 'anonymous', category: 'Flight ops', location: 'Scheduling', description: 'Crews called during rest for short-notice trips.', suggestion: '', status: 'Triaged', source: 'Scenario S7',
      }, 'Scenario S7: anonymous report logged');
      const iid = nextId(st.investigations, 'INV-2026-');
      st = upsert(st, 'investigations', {
        id: iid, title: 'Crew contact during rest periods', kind: 'Non-compliance report', date: today(), lead: 'p-sm', summary: 'Anonymous report of crews contacted during rest.',
        rootCause: '', contributing: [], status: 'Open', links: [rid],
      }, 'Scenario S7: non-compliance investigation opened');
      return st;
    },
  },
];
