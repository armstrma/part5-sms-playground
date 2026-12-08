import { describe, expect, it } from 'vitest';
import { gradeFor, scoreScenario, scoreStep, type ScenarioStep } from './scoring';
import { SCENARIOS } from '../data/scenarios';
import { REGS } from './regs';

const single: ScenarioStep = {
  id: 's', prompt: '?', type: 'single', cite: ['5.55'], explain: '',
  options: [
    { id: 'a', text: 'best', points: 10, feedback: '' },
    { id: 'b', text: 'partial', points: 5, feedback: '' },
    { id: 'c', text: 'wrong', points: 0, feedback: '' },
  ],
};
const multi: ScenarioStep = {
  id: 'm', prompt: '?', type: 'multi', cite: ['5.53'], explain: '',
  options: [
    { id: 'a', text: '', correct: true, feedback: '' },
    { id: 'b', text: '', correct: true, feedback: '' },
    { id: 'c', text: '', correct: false, feedback: '' },
  ],
};

describe('scenario scoring', () => {
  it('scores single-choice steps', () => {
    expect(scoreStep(single, ['a'])).toMatchObject({ earned: 10, verdict: 'correct' });
    expect(scoreStep(single, ['b'])).toMatchObject({ earned: 5, verdict: 'partial' });
    expect(scoreStep(single, ['c'])).toMatchObject({ earned: 0, verdict: 'incorrect' });
    expect(scoreStep(single, [])).toMatchObject({ earned: 0, verdict: 'unanswered' });
  });

  it('scores multi-select with penalties for wrong picks', () => {
    expect(scoreStep(multi, ['a', 'b'])).toMatchObject({ earned: 10, verdict: 'correct' });
    expect(scoreStep(multi, ['a'])).toMatchObject({ earned: 5, verdict: 'partial' });
    expect(scoreStep(multi, ['a', 'c'])).toMatchObject({ earned: 0, verdict: 'incorrect' });
    expect(scoreStep(multi, ['a', 'b', 'c'])).toMatchObject({ earned: 5, verdict: 'partial' });
    expect(scoreStep(multi, ['c'])).toMatchObject({ earned: 0 });
  });

  it('respects custom weights', () => {
    expect(scoreStep({ ...single, weight: 20 }, ['b']).earned).toBe(10);
  });

  it('totals a scenario and grades it', () => {
    const r = scoreScenario([single, multi], { s: ['a'], m: ['a'] });
    expect(r).toMatchObject({ earned: 15, max: 20, percent: 75, grade: 'Proficient' });
    expect(gradeFor(95)).toBe('Surveillance-ready');
    expect(gradeFor(40)).toBe('Needs review');
  });

  it('every shipped scenario is well-formed and perfect answers score 100%', () => {
    expect(SCENARIOS.length).toBeGreaterThanOrEqual(6);
    for (const sc of SCENARIOS) {
      const perfect: Record<string, string[]> = {};
      for (const st of sc.steps) {
        expect(st.cite.length).toBeGreaterThan(0);
        for (const c of st.cite) expect(c === 'AC' || REGS[c] !== undefined).toBe(true);
        if (st.type === 'single') {
          const best = Math.max(...st.options.map((o) => o.points ?? 0));
          expect(best).toBeGreaterThan(0);
          perfect[st.id] = [st.options.find((o) => o.points === best)!.id];
        } else {
          const correct = st.options.filter((o) => o.correct).map((o) => o.id);
          expect(correct.length).toBeGreaterThan(0);
          perfect[st.id] = correct;
        }
      }
      expect(scoreScenario(sc.steps, perfect).percent).toBe(100);
    }
  });
});
