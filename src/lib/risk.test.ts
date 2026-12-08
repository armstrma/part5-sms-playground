import { describe, expect, it } from 'vitest';
import { ACCEPTANCE_POLICY, canAcceptRisk, defaultMatrix, isReduction, riskIndex, riskLevel } from './risk';

describe('risk scoring (AC 120-92D Table 3-1 sample matrix)', () => {
  it('reproduces the corners and key cells of Table 3-1', () => {
    expect(riskLevel(5, 5)).toBe('High'); // Frequent x Catastrophic
    expect(riskLevel(5, 1)).toBe('Medium'); // Frequent x Negligible
    expect(riskLevel(1, 5)).toBe('Low'); // Extremely Improbable x Catastrophic
    expect(riskLevel(3, 1)).toBe('Low'); // Remote x Negligible
    expect(riskLevel(3, 5)).toBe('High'); // Remote x Catastrophic
    expect(riskLevel(3, 4)).toBe('Medium'); // Remote x Hazardous
    expect(riskLevel(4, 3)).toBe('Medium'); // Occasional x Major
    expect(riskLevel(2, 2)).toBe('Low'); // Improbable x Minor
  });

  it('has 6 High, 11 Medium and 8 Low cells, as in Table 3-1', () => {
    const counts = { High: 0, Medium: 0, Low: 0 };
    Object.values(defaultMatrix().cells).forEach((l) => counts[l]++);
    expect(counts).toEqual({ High: 6, Medium: 11, Low: 8 });
    expect(Object.keys(defaultMatrix().cells)).toHaveLength(25);
  });

  it('uses a custom matrix when provided', () => {
    const m = defaultMatrix();
    m.cells['1-5'] = 'Medium';
    expect(riskLevel(1, 5, m)).toBe('Medium');
  });

  it('rejects out-of-range input', () => {
    expect(() => riskLevel(0, 3)).toThrow(RangeError);
    expect(() => riskLevel(3, 6)).toThrow(RangeError);
    expect(() => riskLevel(2.5, 3)).toThrow(RangeError);
  });

  it('computes an ordinal index and detects reductions', () => {
    expect(riskIndex(4, 5)).toBe(20);
    expect(isReduction('High', 'Medium')).toBe(true);
    expect(isReduction('Low', 'Low')).toBe(false);
  });

  it('enforces the acceptance authority policy', () => {
    expect(canAcceptRisk('ae', 'Medium')).toBe(true);
    expect(canAcceptRisk('director', 'Low')).toBe(true);
    expect(canAcceptRisk('director', 'Medium')).toBe(false);
    expect(canAcceptRisk('safety', 'Low')).toBe(false); // SM facilitates, does not accept
    expect(canAcceptRisk('ae', 'High')).toBe(false);
    expect(ACCEPTANCE_POLICY.High.acceptable).toBe(false);
  });
});
