import { sha256 } from './sha256';

/** One append-only audit trail entry. `hash` covers every other field plus `prevHash`. */
export interface AuditEntry {
  seq: number;
  ts: string; // ISO timestamp
  actor: string; // person name
  role: string;
  action: 'create' | 'update' | 'delete' | 'system';
  entity: string; // collection name, e.g. "hazards"
  entityId: string;
  summary: string;
  changes?: Record<string, unknown>;
  prevHash: string;
  hash: string;
}

export const GENESIS_HASH = '0'.repeat(64);

/** Deterministic JSON: object keys sorted so the same data always hashes the same. */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value ?? null);
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  const obj = value as Record<string, unknown>;
  return (
    '{' +
    Object.keys(obj)
      .filter((k) => obj[k] !== undefined)
      .sort()
      .map((k) => JSON.stringify(k) + ':' + canonicalJson(obj[k]))
      .join(',') +
    '}'
  );
}

export function computeEntryHash(entry: Omit<AuditEntry, 'hash'>): string {
  return sha256(canonicalJson(entry));
}

export type NewAuditEntry = Omit<AuditEntry, 'seq' | 'prevHash' | 'hash'>;

/** Returns a new array with the entry appended and chained to the previous hash. */
export function appendEntry(chain: AuditEntry[], entry: NewAuditEntry): AuditEntry[] {
  const prev = chain[chain.length - 1];
  const base: Omit<AuditEntry, 'hash'> = {
    ...entry,
    seq: prev ? prev.seq + 1 : 1,
    prevHash: prev ? prev.hash : GENESIS_HASH,
  };
  return [...chain, { ...base, hash: computeEntryHash(base) }];
}

export interface ChainBreak {
  seq: number;
  index: number;
  reason: 'content-altered' | 'link-broken' | 'sequence-gap';
  detail: string;
}

export interface ChainVerification {
  ok: boolean;
  checked: number;
  breaks: ChainBreak[];
}

/** Walks the chain and reports every entry whose content or link no longer verifies. */
export function verifyChain(chain: AuditEntry[]): ChainVerification {
  const breaks: ChainBreak[] = [];
  chain.forEach((entry, index) => {
    const { hash, ...rest } = entry;
    const expectedPrev = index === 0 ? GENESIS_HASH : chain[index - 1].hash;
    const expectedSeq = index === 0 ? entry.seq : chain[index - 1].seq + 1;
    if (computeEntryHash(rest) !== hash) {
      breaks.push({ seq: entry.seq, index, reason: 'content-altered', detail: 'Stored hash does not match the entry content.' });
    }
    if (entry.prevHash !== expectedPrev) {
      breaks.push({ seq: entry.seq, index, reason: 'link-broken', detail: 'prevHash does not match the previous entry hash (entry removed, inserted or reordered).' });
    }
    if (index > 0 && entry.seq !== expectedSeq) {
      breaks.push({ seq: entry.seq, index, reason: 'sequence-gap', detail: `Expected sequence ${expectedSeq}.` });
    }
  });
  return { ok: breaks.length === 0, checked: chain.length, breaks };
}
