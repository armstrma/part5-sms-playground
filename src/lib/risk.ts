// 5x5 risk matrix. Default cell values reproduce AC 120-92D Table 3-1 "Sample Risk Matrix".
// The level descriptions are illustrative examples for the fictional operator; AC 120-92D
// (para 3.4.5.3.1) says each organization should define criteria that fit its operation.

export type RiskLevel = 'Low' | 'Medium' | 'High';
/** 5 = most likely (Frequent) ... 1 = least likely (Extremely Improbable) */
export type Likelihood = 1 | 2 | 3 | 4 | 5;
/** 5 = worst (Catastrophic) ... 1 = least severe (Negligible) */
export type Severity = 1 | 2 | 3 | 4 | 5;

export interface LevelDef {
  value: number;
  name: string;
  description: string;
}

export interface MatrixConfig {
  likelihood: LevelDef[]; // ordered 5..1
  severity: LevelDef[]; // ordered 5..1
  /** cells[likelihood][severity] keyed as `${l}-${s}` */
  cells: Record<string, RiskLevel>;
}

export const DEFAULT_LIKELIHOOD: LevelDef[] = [
  { value: 5, name: 'Frequent', description: 'Example: expected to occur routinely (e.g., more than once a month in our operation).' },
  { value: 4, name: 'Occasional', description: 'Example: expected to occur several times a year.' },
  { value: 3, name: 'Remote', description: 'Example: unlikely, but could occur once in several years.' },
  { value: 2, name: 'Improbable', description: 'Example: very unlikely; not known to have occurred here.' },
  { value: 1, name: 'Extremely Improbable', description: 'Example: almost inconceivable that it will occur.' },
];

export const DEFAULT_SEVERITY: LevelDef[] = [
  { value: 5, name: 'Catastrophic', description: 'Example: fatalities or loss of aircraft.' },
  { value: 4, name: 'Hazardous', description: 'Example: serious injury or major aircraft damage; large reduction in safety margins.' },
  { value: 3, name: 'Major', description: 'Example: minor injury, significant damage, or significant reduction in safety margins.' },
  { value: 2, name: 'Minor', description: 'Example: slight reduction in safety margins; minor damage; operational limitation.' },
  { value: 1, name: 'Negligible', description: 'Example: little or no safety consequence.' },
];

// AC 120-92D Table 3-1, rows Frequent..Extremely Improbable, columns Catastrophic..Negligible.
const AC_TABLE: RiskLevel[][] = [
  ['High', 'High', 'High', 'Medium', 'Medium'], // Frequent (5)
  ['High', 'High', 'Medium', 'Medium', 'Medium'], // Occasional (4)
  ['High', 'Medium', 'Medium', 'Medium', 'Low'], // Remote (3)
  ['Medium', 'Medium', 'Medium', 'Low', 'Low'], // Improbable (2)
  ['Low', 'Low', 'Low', 'Low', 'Low'], // Extremely Improbable (1)
];

export function defaultCells(): Record<string, RiskLevel> {
  const cells: Record<string, RiskLevel> = {};
  AC_TABLE.forEach((row, ri) => {
    row.forEach((level, ci) => {
      cells[`${5 - ri}-${5 - ci}`] = level;
    });
  });
  return cells;
}

export function defaultMatrix(): MatrixConfig {
  return {
    likelihood: DEFAULT_LIKELIHOOD.map((d) => ({ ...d })),
    severity: DEFAULT_SEVERITY.map((d) => ({ ...d })),
    cells: defaultCells(),
  };
}

function assertRange(n: number, what: string) {
  if (!Number.isInteger(n) || n < 1 || n > 5) throw new RangeError(`${what} must be an integer 1-5, got ${n}`);
}

export function riskLevel(l: number, s: number, matrix: MatrixConfig = defaultMatrix()): RiskLevel {
  assertRange(l, 'Likelihood');
  assertRange(s, 'Severity');
  return matrix.cells[`${l}-${s}`];
}

/** Simple ordinal index for sorting (1..25). Not a probability. */
export const riskIndex = (l: number, s: number) => l * s;

export const levelRank: Record<RiskLevel, number> = { Low: 1, Medium: 2, High: 3 };

export type RoleId = 'pilot' | 'mechanic' | 'safety' | 'director' | 'ae';

/**
 * Sierra Pass Air Charter's (fictional) risk acceptance authority, as § 5.23(b) requires each
 * operator to define. Example policy only, modeled on AC 120-92D para 3.4.5.3.3.
 */
export const ACCEPTANCE_POLICY: Record<RiskLevel, { roles: RoleId[]; text: string; acceptable: boolean }> = {
  Low: { roles: ['director', 'ae'], text: 'Acceptable. Process owner (Director of Operations or Director of Maintenance) may accept.', acceptable: true },
  Medium: { roles: ['ae'], text: 'Acceptable with controls and monitoring. Accountable Executive must accept.', acceptable: true },
  High: { roles: [], text: 'Unacceptable. Do not proceed; further controls are required until residual risk is Medium or Low.', acceptable: false },
};

export function canAcceptRisk(role: RoleId, residual: RiskLevel): boolean {
  return ACCEPTANCE_POLICY[residual].roles.includes(role);
}

export function isReduction(initial: RiskLevel, residual: RiskLevel): boolean {
  return levelRank[residual] < levelRank[initial];
}
