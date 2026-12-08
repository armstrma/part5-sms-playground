import { describe, expect, it } from 'vitest';
import { appendEntry, canonicalJson, GENESIS_HASH, verifyChain, type AuditEntry } from './auditChain';
import { sha256 } from './sha256';

const e = (i: number) => ({ ts: `2026-01-0${i}T00:00:00.000Z`, actor: 'Tester', role: 'Safety Manager', action: 'update' as const, entity: 'hazards', entityId: `HZ-00${i}`, summary: `change ${i}` });

function build(n: number): AuditEntry[] {
  let c: AuditEntry[] = [];
  for (let i = 1; i <= n; i++) c = appendEntry(c, e(i));
  return c;
}

describe('sha256', () => {
  it('matches FIPS 180-4 test vectors', () => {
    expect(sha256('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(sha256('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    expect(sha256('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq')).toBe('248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1');
  });
  it('handles UTF-8', () => {
    expect(sha256('§ 5.97')).toHaveLength(64);
  });
});

describe('audit hash chain', () => {
  it('canonical JSON is key-order independent', () => {
    expect(canonicalJson({ b: 1, a: { d: 2, c: 3 } })).toBe(canonicalJson({ a: { c: 3, d: 2 }, b: 1 }));
  });

  it('links entries and verifies a clean chain', () => {
    const c = build(5);
    expect(c[0].prevHash).toBe(GENESIS_HASH);
    expect(c[3].prevHash).toBe(c[2].hash);
    expect(c.map((x) => x.seq)).toEqual([1, 2, 3, 4, 5]);
    expect(verifyChain(c)).toEqual({ ok: true, checked: 5, breaks: [] });
  });

  it('detects an edited entry', () => {
    const c = build(5);
    c[2] = { ...c[2], summary: 'rewritten history' };
    const v = verifyChain(c);
    expect(v.ok).toBe(false);
    expect(v.breaks).toEqual([expect.objectContaining({ seq: 3, reason: 'content-altered' })]);
  });

  it('detects an edit even if the attacker recomputes that entry hash', () => {
    const c = build(5);
    const { hash: _h, ...rest } = c[2];
    void _h;
    const forged = appendEntry(c.slice(0, 2), { ...e(3), summary: 'forged' })[2];
    c[2] = { ...forged, seq: rest.seq };
    const v = verifyChain(c);
    expect(v.ok).toBe(false);
    expect(v.breaks.some((b) => b.seq === 4 && b.reason === 'link-broken')).toBe(true);
  });

  it('detects a deleted entry', () => {
    const c = build(5);
    c.splice(1, 1);
    const v = verifyChain(c);
    expect(v.ok).toBe(false);
    expect(v.breaks.map((b) => b.reason)).toEqual(expect.arrayContaining(['link-broken', 'sequence-gap']));
  });

  it('detects reordering', () => {
    const c = build(4);
    [c[1], c[2]] = [c[2], c[1]];
    expect(verifyChain(c).ok).toBe(false);
  });

  it('append does not mutate the input chain', () => {
    const c = build(2);
    const next = appendEntry(c, e(3));
    expect(c).toHaveLength(2);
    expect(next).toHaveLength(3);
  });
});
