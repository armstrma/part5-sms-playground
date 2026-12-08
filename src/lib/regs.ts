// Citations used throughout the app. Summaries are plain-language paraphrases,
// not regulatory text. Always read the linked eCFR section for the actual rule.
const PART5 = 'https://www.ecfr.gov/current/title-14/chapter-I/subchapter-A/part-5';

const subpartOf: Record<string, string> = {
  '5.1': 'A', '5.3': 'A', '5.5': 'A', '5.9': 'A',
  '5.21': 'B', '5.23': 'B', '5.25': 'B', '5.27': 'B',
  '5.51': 'C', '5.53': 'C', '5.55': 'C', '5.57': 'C',
  '5.71': 'D', '5.73': 'D', '5.75': 'D',
  '5.91': 'E', '5.93': 'E',
  '5.95': 'F', '5.97': 'F',
};

export interface RegRef {
  id: string;
  title: string;
  url: string;
  summary: string;
}

export const sectionUrl = (sec: string) =>
  `${PART5}/subpart-${subpartOf[sec] ?? 'A'}/section-${sec}`;

const r = (id: string, title: string, summary: string): RegRef => ({ id, title, url: sectionUrl(id), summary });

export const REGS: Record<string, RegRef> = {
  '5.1': r('5.1', 'Applicability', 'Part 5 applies to Part 121 and Part 135 certificate holders, § 91.147 air tour LOA holders, and certain Part 21 design/production holders.'),
  '5.3': r('5.3', 'Definitions', 'Defines hazard, risk, risk control, safety assurance, SMS, safety objective, safety performance, safety policy, safety promotion and safety risk management.'),
  '5.5': r('5.5', 'General requirements', 'The SMS must fit the size, scope and complexity of the organization and include all four components: policy, SRM, assurance and promotion. It must then be maintained.'),
  '5.9': r('5.9', 'Part 135 / § 91.147 requirements and declaration', 'Existing Part 135 operators and § 91.147 LOA holders must implement a Part 5 SMS and submit a declaration of compliance no later than May 28, 2027. Single-pilot operators are exempt from a listed set of paragraphs (§ 5.9(e)).'),
  '5.21': r('5.21', 'Safety policy', 'The policy must include safety objectives, commitment, resources, a safety reporting policy, a policy on unacceptable behavior and discipline, an emergency response plan, and a code of ethics. The accountable executive signs it, it is communicated, and it is regularly reviewed.'),
  '5.23': r('5.23', 'Safety accountability and authority', 'The policy must define safety accountabilities for the accountable executive, managers and employees, and identify which management levels can accept safety risk.'),
  '5.25': r('5.25', 'Designation of required safety management personnel', 'Names an accountable executive (final authority over operations, controls finances and people, ultimately responsible for safety) and requires designating managers to run the SMS day to day and report on its performance.'),
  '5.27': r('5.27', 'Coordination of emergency response planning', 'Where needed, an emergency response plan approved by the accountable executive covering delegation of emergency authority, employee responsibilities, and coordination with other organizations\u2019 plans.'),
  '5.51': r('5.51', 'SRM applicability', 'SRM must be applied to new systems, revisions of existing systems, development of operational procedures, and hazards or ineffective controls found through safety assurance.'),
  '5.53': r('5.53', 'System analysis and hazard identification', 'Analyze the system (function and purpose, operating environment, processes and procedures, personnel/equipment/facilities, interfaces) and identify hazards in that context.'),
  '5.55': r('5.55', 'Safety risk assessment and control', 'Analyze and assess risk, define how acceptable risk is determined, develop risk controls, and evaluate whether risk will be acceptable with a control applied before implementing it.'),
  '5.57': r('5.57', 'Notification of hazards to interfacing persons', 'If you identify a hazard in the operating environment, notify any interfacing person (e.g., FBO, fuel vendor, airport) who could address or mitigate it.'),
  '5.71': r('5.71', 'Safety performance monitoring and measurement', 'Acquire and analyze safety data: monitor operations and the environment, audits, evaluations, investigations of incidents/accidents and of non-compliance reports, a confidential employee reporting system, and investigation of external hazard notifications.'),
  '5.73': r('5.73', 'Safety performance assessment', 'Assess safety performance against safety objectives, including reviews by the accountable executive, to check compliance with controls, SMS performance, control effectiveness, environmental changes and new hazards. Ineffective controls or new hazards go back into SRM.'),
  '5.75': r('5.75', 'Continuous improvement', 'Establish processes to correct safety performance deficiencies identified in the § 5.73 assessments.'),
  '5.91': r('5.91', 'Competencies and training', 'Train each person identified in § 5.23 so they attain and maintain the competencies needed for their SMS duties.'),
  '5.93': r('5.93', 'Safety communication', 'Communicate safety information so employees know the SMS processes relevant to them, get relevant hazard information, and understand why safety actions were taken and why procedures changed.'),
  '5.95': r('5.95', 'SMS documentation', 'Develop and maintain documentation of the safety policy and the SMS processes and procedures.'),
  '5.97': r('5.97', 'SMS records', 'Keep SRM outputs as long as the control remains relevant; safety assurance outputs at least 5 years; individual training records while employed; communications at least 24 consecutive calendar months.'),
};

export const PART5_URL = PART5;

export const SOURCES = {
  part5: { label: '14 CFR Part 5 (eCFR)', url: PART5 },
  sec59: { label: '14 CFR § 5.9 (declaration deadline)', url: sectionUrl('5.9') },
  ac: { label: 'AC 120-92D, Safety Management Systems for Aviation Service Providers (FAA, 5/21/2024)', url: 'https://www.faa.gov/regulations_policies/advisory_circulars/index.cfm/go/document.information/documentID/1042733' },
  acPdf: { label: 'AC 120-92D (PDF)', url: 'https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_120-92D_FAA_Web.pdf' },
  finalRule: { label: 'Safety Management Systems final rule, 89 FR 33068 (Federal Register, Apr. 26, 2024)', url: 'https://www.federalregister.gov/documents/2024/04/26/2024-08669/safety-management-systems' },
  faaSms: { label: 'FAA Safety Management System overview', url: 'https://www.faa.gov/about/initiatives/sms' },
  gapTool: { label: 'FAA Part 5 SMS gap analysis tool (organizations other than sole individuals)', url: 'https://www.faa.gov/faa-aviation-safety-outreach/just-in-time/gap-tool-all-org-except-individual.pdf' },
  smsvp: { label: 'FAA SMS Voluntary Program \u2013 "Simple As 1-2-3!"', url: 'https://www.faa.gov/media/95216' },
} as const;

export const DECLARATION_DEADLINE = '2027-05-28';
