import { describe, expect, it } from 'vitest';
import { buildInitialState, nextId, patch, upsert } from './store';
import { verifyChain } from './auditChain';
import { assessReadiness } from './readiness';
import { SCENARIOS } from '../data/scenarios';
import { spiStatus, monthsOffTarget } from './spi';

describe('store + audit integration', () => {
  it('seeds a verifiable chain', () => {
    const s = buildInitialState(new Date('2026-12-01T12:00:00Z'));
    expect(verifyChain(s.auditTrail).ok).toBe(true);
    expect(s.auditTrail.length).toBeGreaterThan(10);
  });

  it('every mutation appends a chained audit entry', () => {
    let s = buildInitialState(new Date('2026-12-01T12:00:00Z'));
    const before = s.auditTrail.length;
    s = patch(s, 'capas', 'CAPA-032', { status: 'Implemented', action: 'x' }, 'test');
    s = upsert(s, 'bulletins', { id: 'SB-T', date: '2026-12-01', title: 't', kind: 'Safety bulletin', body: 'b', why: 'w', acknowledgedBy: [] }, 'test2');
    expect(s.auditTrail.length).toBe(before + 2);
    expect(s.auditTrail[s.auditTrail.length - 2].changes).toMatchObject({ status: 'Implemented' });
    expect(verifyChain(s.auditTrail).ok).toBe(true);
  });

  it('generates sequential ids preserving width', () => {
    expect(nextId([{ id: 'HR-0141' }, { id: 'HR-0143' }], 'HR-')).toBe('HR-0144');
    expect(nextId([], 'CAPA-')).toBe('CAPA-001');
  });

  it('seed has the intended teaching gaps in the readiness view', () => {
    const items = assessReadiness(buildInitialState(new Date()));
    const byId = Object.fromEntries(items.map((i) => [i.id, i.status]));
    expect(byId['p-erpc']).toBe('Gap');
    expect(byId['sp-91']).toBe('Partial');
    expect(byId['sa-73']).toBe('Partial');
    expect(byId['p-sig']).toBe('Met');
  });

  it('scenario outcomes write records and keep the chain valid', () => {
    let s = buildInitialState(new Date());
    for (const sc of SCENARIOS) if (sc.apply) s = sc.apply(s, {});
    expect(verifyChain(s.auditTrail).ok).toBe(true);
    expect(s.changes.length).toBeGreaterThan(1);
  });

  it('flags SPI-01 as alert and off target 3 months in seed', () => {
    const s = buildInitialState(new Date());
    const spi = s.spis.find((x) => x.id === 'SPI-01')!;
    expect(spiStatus(spi)).toBe('Alert');
    expect(monthsOffTarget(spi)).toBe(3);
  });
});
