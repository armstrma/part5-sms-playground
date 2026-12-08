// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { SCENARIOS } from './data/scenarios';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
window.scrollTo = () => {};

const ROUTES = ['', 'inbox', `inbox/${SCENARIOS[0].id}`, 'report', 'policy', 'org', 'reports', 'reports/HR-0142', 'hazards', 'hazards/HZ-014', 'matrix', 'moc', 'moc/MOC-007', 'spis', 'audits', 'audits/AUD-2026-03', 'investigations', 'capa', 'review', 'promotion', 'trail', 'readiness', 'learn'];
const ROLES = ['pilot', 'mechanic', 'safety', 'director', 'ae'];

describe('UI smoke test', () => {
  it('renders every page for every role without crashing', async () => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    const root = createRoot(el);
    await act(async () => root.render(<App />));
    expect(el.textContent).toContain('Learning playground');
    for (const role of ROLES) {
      const sel = el.querySelector('#role') as HTMLSelectElement;
      await act(async () => {
        sel.value = role;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      });
      for (const r of ROUTES) {
        await act(async () => {
          window.location.hash = `#/${r}`;
          window.dispatchEvent(new HashChangeEvent('hashchange'));
        });
        expect(el.querySelector('h1')?.textContent, `route ${r} as ${role}`).toBeTruthy();
        expect(el.textContent, `literal unicode escape on ${r}`).not.toMatch(/\\u[0-9a-f]{4}/i);
      }
    }
    await act(async () => root.unmount());
  });

  it('plays a scenario end to end with perfect answers and writes records', async () => {
    localStorage.clear();
    const el = document.createElement('div');
    document.body.appendChild(el);
    const root = createRoot(el);
    const sc = SCENARIOS[0];
    window.location.hash = `#/inbox/${sc.id}`;
    await act(async () => root.render(<App />));
    const click = async (b: Element) => act(async () => { (b as HTMLElement).click(); });
    const btn = (text: string) => [...el.querySelectorAll('button')].find((b) => b.textContent?.includes(text));
    for (const st of sc.steps) {
      const best = Math.max(...st.options.map((o) => o.points ?? 0));
      const want = st.type === 'single' ? st.options.filter((o) => o.points === best) : st.options.filter((o) => o.correct);
      for (const o of want) await click(btn(o.text)!);
      await click(btn('Submit decision')!);
      expect(el.textContent).toContain('CORRECT');
      await click((btn('Next step') ?? btn('Finish and see score'))!);
    }
    expect(el.textContent).toContain('100%');
    const saved = JSON.parse(localStorage.getItem('part5-sms-playground:v1')!);
    expect(saved.scenarios[sc.id].status).toBe('complete');
    expect(saved.hazards.some((h: { title: string }) => h.title.includes('Crestline'))).toBe(true);
    await act(async () => root.unmount());
  });
});
