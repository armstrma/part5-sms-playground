// Pure scoring logic for the guided scenarios (unit-tested).

export interface ScenarioOption {
  id: string;
  text: string;
  /** single-choice: points earned when chosen */
  points?: number;
  /** multi-select: whether this option belongs in the correct set */
  correct?: boolean;
  feedback: string;
}

export interface ScenarioStep {
  id: string;
  prompt: string;
  type: 'single' | 'multi';
  options: ScenarioOption[];
  /** Part 5 section ids (e.g. "5.55") or "AC" for AC 120-92D */
  cite: string[];
  explain: string;
  /** maximum points for the step (default 10) */
  weight?: number;
}

export type Verdict = 'correct' | 'partial' | 'incorrect' | 'unanswered';

export interface StepScore {
  stepId: string;
  earned: number;
  max: number;
  verdict: Verdict;
}

export function scoreStep(step: ScenarioStep, selected: string[] | undefined): StepScore {
  const weight = step.weight ?? 10;
  if (!selected || selected.length === 0) return { stepId: step.id, earned: 0, max: weight, verdict: 'unanswered' };

  if (step.type === 'single') {
    const best = Math.max(...step.options.map((o) => o.points ?? 0));
    const chosen = step.options.find((o) => o.id === selected[0]);
    const raw = chosen?.points ?? 0;
    const earned = best > 0 ? Math.round((raw / best) * weight * 10) / 10 : 0;
    return { stepId: step.id, earned, max: weight, verdict: earned >= weight ? 'correct' : earned > 0 ? 'partial' : 'incorrect' };
  }

  // multi-select: +1 per correct pick, -1 per wrong pick, floored at 0, scaled to weight
  const correctIds = new Set(step.options.filter((o) => o.correct).map((o) => o.id));
  let hits = 0;
  let wrong = 0;
  for (const id of new Set(selected)) {
    if (correctIds.has(id)) hits++;
    else wrong++;
  }
  const ratio = correctIds.size === 0 ? 0 : Math.max(0, hits - wrong) / correctIds.size;
  const earned = Math.round(ratio * weight * 10) / 10;
  const verdict: Verdict = hits === correctIds.size && wrong === 0 ? 'correct' : earned > 0 ? 'partial' : 'incorrect';
  return { stepId: step.id, earned, max: weight, verdict };
}

export interface ScenarioScore {
  earned: number;
  max: number;
  percent: number;
  grade: string;
  steps: StepScore[];
}

export function gradeFor(percent: number): string {
  if (percent >= 90) return 'Surveillance-ready';
  if (percent >= 70) return 'Proficient';
  if (percent >= 50) return 'Developing';
  return 'Needs review';
}

export function scoreScenario(steps: ScenarioStep[], answers: Record<string, string[]>): ScenarioScore {
  const scored = steps.map((s) => scoreStep(s, answers[s.id]));
  const earned = Math.round(scored.reduce((a, s) => a + s.earned, 0) * 10) / 10;
  const max = scored.reduce((a, s) => a + s.max, 0);
  const percent = max === 0 ? 0 : Math.round((earned / max) * 100);
  return { earned, max, percent, grade: gradeFor(percent), steps: scored };
}
