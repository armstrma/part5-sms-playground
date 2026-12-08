import { appendEntry, type AuditEntry, type NewAuditEntry } from './auditChain';
import { createSeed } from '../data/seed';
import type { CollectionKey, Person, Policy, RoleId, SmsState } from './types';
import type { MatrixConfig } from './risk';

export const STORAGE_KEY = 'part5-sms-playground:v1';

export const ROLE_LABELS: Record<RoleId, string> = {
  pilot: 'Pilot',
  mechanic: 'Mechanic',
  safety: 'Safety Manager',
  director: 'Director of Ops (process owner)',
  ae: 'Accountable Executive',
};

export function personForRole(state: Pick<SmsState, 'people'>, role: RoleId): Person {
  return state.people.find((p) => p.role === role) ?? state.people[0];
}

export function personName(state: Pick<SmsState, 'people'>, id?: string): string {
  if (!id) return '—';
  return state.people.find((p) => p.id === id)?.name ?? id;
}

function idOf(rec: unknown): string {
  return String((rec as { id?: string }).id ?? '');
}

/** Builds a fresh demo state, with one audit entry per seeded record so the trail starts complete. */
export function buildInitialState(now: Date = new Date()): SmsState {
  const seed = createSeed(now);
  let chain: AuditEntry[] = [];
  const ts = now.toISOString();
  chain = appendEntry(chain, { ts, actor: 'System', role: 'system', action: 'system', entity: 'demo', entityId: 'seed', summary: 'Demo data seeded (fictional operator).' });
  const keys: CollectionKey[] = ['reports', 'hazards', 'changes', 'spis', 'audits', 'investigations', 'capas', 'reviews', 'training', 'bulletins'];
  for (const k of keys) {
    for (const rec of seed[k] as unknown[]) {
      chain = appendEntry(chain, { ts, actor: 'System', role: 'system', action: 'create', entity: k, entityId: idOf(rec), summary: `Seed record imported` });
    }
  }
  chain = appendEntry(chain, { ts, actor: 'System', role: 'system', action: 'create', entity: 'policy', entityId: 'policy', summary: 'Safety policy imported' });
  return { ...seed, auditTrail: chain };
}

export function loadState(): SmsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SmsState;
      if (parsed && parsed.version === 1 && Array.isArray(parsed.auditTrail)) return parsed;
    }
  } catch {
    /* fall through to fresh seed */
  }
  return buildInitialState();
}

export function saveState(state: SmsState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage full or unavailable: the demo still works in memory */
  }
}

function audit(state: SmsState, e: Omit<NewAuditEntry, 'ts' | 'actor' | 'role'>): AuditEntry[] {
  const p = personForRole(state, state.role);
  return appendEntry(state.auditTrail, { ...e, ts: new Date().toISOString(), actor: p.name, role: ROLE_LABELS[state.role] });
}

function diff(before: Record<string, unknown> | undefined, after: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(after)) {
    if (JSON.stringify(before?.[k]) !== JSON.stringify(after[k])) out[k] = after[k];
  }
  return out;
}

/** Create or replace a record and append a hash-chained audit entry. */
export function upsert<K extends CollectionKey>(state: SmsState, key: K, record: SmsState[K][number], summary: string): SmsState {
  const list = state[key] as unknown as { id: string }[];
  const id = idOf(record);
  const existing = list.find((r) => r.id === id);
  const next = existing ? list.map((r) => (r.id === id ? record : r)) : [record, ...list];
  const changes = diff(existing as unknown as Record<string, unknown>, record as unknown as Record<string, unknown>);
  return {
    ...state,
    [key]: next,
    auditTrail: audit(state, { action: existing ? 'update' : 'create', entity: key, entityId: id, summary, changes }),
  };
}

export function patch<K extends CollectionKey>(state: SmsState, key: K, id: string, changes: Partial<SmsState[K][number]>, summary: string): SmsState {
  const list = state[key] as unknown as { id: string }[];
  const existing = list.find((r) => r.id === id);
  if (!existing) return state;
  return upsert(state, key, { ...existing, ...changes } as SmsState[K][number], summary);
}

export function updatePolicy(state: SmsState, changes: Partial<Policy>, summary: string): SmsState {
  const policy = { ...state.policy, ...changes };
  return { ...state, policy, auditTrail: audit(state, { action: 'update', entity: 'policy', entityId: 'policy', summary, changes: diff(state.policy as unknown as Record<string, unknown>, policy as unknown as Record<string, unknown>) }) };
}

export function updateMatrix(state: SmsState, matrix: MatrixConfig, summary: string): SmsState {
  return { ...state, matrix, auditTrail: audit(state, { action: 'update', entity: 'matrix', entityId: 'risk-matrix', summary }) };
}

export function logSystem(state: SmsState, entity: string, entityId: string, summary: string, changes?: Record<string, unknown>): SmsState {
  return { ...state, auditTrail: audit(state, { action: 'update', entity, entityId, summary, changes }) };
}

export function nextId(list: { id: string }[], prefix: string): string {
  let max = 0;
  let width = 3;
  for (const r of list) {
    if (!r.id.startsWith(prefix)) continue;
    const m = r.id.slice(prefix.length).match(/^(\d+)$/);
    if (m) {
      max = Math.max(max, parseInt(m[1], 10));
      width = Math.max(width, m[1].length);
    }
  }
  return `${prefix}${String(max + 1).padStart(width, '0')}`;
}

export const today = () => new Date().toISOString().slice(0, 10);
