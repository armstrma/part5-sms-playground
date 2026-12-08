import type { AuditEntry } from './auditChain';
import type { Likelihood, MatrixConfig, RiskLevel, RoleId, Severity } from './risk';

export type { RoleId };

export interface Person {
  id: string;
  name: string;
  title: string;
  reportsTo?: string;
  department: 'Executive' | 'Safety' | 'Flight Operations' | 'Maintenance';
  role?: RoleId; // the playground role this person represents
}

export interface Aircraft {
  id: string;
  type: string;
  callsign: string;
  notes: string;
}

export type ReportMode = 'named' | 'confidential' | 'anonymous';

export interface HazardReport {
  id: string;
  date: string;
  mode: ReportMode;
  reporterId?: string; // hidden from non-safety roles if confidential; absent if anonymous
  category: string;
  location: string;
  description: string;
  suggestion: string;
  status: 'New' | 'Triaged' | 'In SRM' | 'Closed';
  triageNotes?: string;
  hazardId?: string;
  feedbackToReporter?: string;
  source?: string;
}

export interface RiskRating {
  likelihood: Likelihood;
  severity: Severity;
}

export interface Control {
  id: string;
  text: string;
  type: 'Eliminate' | 'Substitute' | 'Engineering' | 'Administrative' | 'Training' | 'PPE';
  owner: string;
  status: 'Proposed' | 'Implemented' | 'Verified effective' | 'Ineffective';
}

export interface Hazard {
  id: string;
  title: string;
  system: string; // e.g. Flight Ops - KA350
  description: string;
  consequences: string;
  source: 'Hazard report' | 'Change management' | 'Audit' | 'Investigation' | 'SPI trend' | 'System analysis';
  sourceRef?: string;
  initial?: RiskRating;
  controls: Control[];
  residual?: RiskRating;
  acceptance?: { by: string; role: RoleId; date: string; level: RiskLevel; note: string };
  status: 'Open' | 'Assessed' | 'Accepted' | 'Monitoring' | 'Closed';
  interfaceNotifications: { party: string; date: string; note: string }[];
  createdAt: string;
}

export interface ChangeRecord {
  id: string;
  title: string;
  type: 'New system' | 'Revision of existing system' | 'New operational procedure';
  description: string;
  requestedBy: string;
  systemAnalysis: { function: string; environment: string; processes: string; resources: string; interfaces: string };
  hazardIds: string[];
  status: 'Proposed' | 'SRM in progress' | 'Approved' | 'Implemented' | 'Rejected';
  createdAt: string;
}

export interface SpiPoint {
  month: string; // YYYY-MM
  value: number;
}

export interface Spi {
  id: string;
  name: string;
  objective: string;
  unit: string;
  direction: 'lower' | 'higher'; // which way is better
  target: number;
  alert: number;
  data: SpiPoint[];
  owner: string;
}

export interface AuditItem {
  id: string;
  question: string;
  reference: string;
  result: 'Conforms' | 'Finding' | 'Observation' | 'Not assessed';
  note: string;
}

export interface Audit {
  id: string;
  title: string;
  type: 'Internal audit' | 'Internal evaluation (SMS)';
  area: string;
  auditor: string;
  date: string;
  status: 'Planned' | 'In progress' | 'Closed';
  items: AuditItem[];
}

export interface Investigation {
  id: string;
  title: string;
  kind: 'Incident' | 'Non-compliance report' | 'External hazard notification' | 'Occurrence';
  date: string;
  lead: string;
  summary: string;
  rootCause: string;
  contributing: string[];
  status: 'Open' | 'Analysis' | 'Closed';
  links: string[];
}

export interface Capa {
  id: string;
  title: string;
  kind: 'Corrective' | 'Preventive';
  source: string; // e.g. AUD-2026-03 / INV-... / SPI-...
  owner: string;
  due: string;
  rootCause: string;
  action: string;
  status: 'Open' | 'Implemented' | 'Effectiveness check' | 'Closed';
  effectivenessCheck?: string;
}

export interface ManagementReview {
  id: string;
  date: string;
  chair: string;
  attendees: string[];
  inputs: string[];
  decisions: string[];
  policyReviewed: boolean;
}

export interface Course {
  id: string;
  name: string;
  intervalMonths: number;
  requiredFor: string[]; // person ids
}

export interface TrainingRecord {
  id: string;
  personId: string;
  courseId: string;
  completed: string;
}

export interface Bulletin {
  id: string;
  date: string;
  title: string;
  kind: 'Safety bulletin' | 'Lessons learned' | 'Policy change' | 'Hazard alert';
  body: string;
  why: string;
  acknowledgedBy: string[];
}

export interface Policy {
  statement: string;
  objectives: string[];
  resources: string;
  reporting: string;
  unacceptableBehavior: string;
  codeOfEthics: string;
  accountabilities: { who: string; text: string }[];
  signedBy?: string;
  signedDate?: string;
  lastReviewed?: string;
  erp: { summary: string; delegation: string; responsibilities: string; coordinatedWith: { party: string; date: string }[] };
}

export interface ScenarioProgress {
  status: 'new' | 'in-progress' | 'complete';
  answers: Record<string, string[]>;
  score?: number;
  max?: number;
  completedAt?: string;
}

export interface SmsState {
  version: number;
  seededAt: string;
  role: RoleId;
  matrix: MatrixConfig;
  people: Person[];
  aircraft: Aircraft[];
  policy: Policy;
  reports: HazardReport[];
  hazards: Hazard[];
  changes: ChangeRecord[];
  spis: Spi[];
  audits: Audit[];
  investigations: Investigation[];
  capas: Capa[];
  reviews: ManagementReview[];
  courses: Course[];
  training: TrainingRecord[];
  bulletins: Bulletin[];
  scenarios: Record<string, ScenarioProgress>;
  auditTrail: AuditEntry[];
}

export type CollectionKey =
  | 'reports' | 'hazards' | 'changes' | 'spis' | 'audits' | 'investigations'
  | 'capas' | 'reviews' | 'training' | 'bulletins' | 'courses';
