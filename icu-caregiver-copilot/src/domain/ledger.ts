import { MAX_RUNG, type LastTouch } from "./types";

export interface Deflectable {
  id: string;
  status: string;
  consecutiveDeflections: number;
  escalationRung: number;
  lastTouch: LastTouch;
  updatedAt: string;
}

const CLOSED = new Set(["ANSWERED", "EXPLAINED"]);

export function applyDeflection<T extends Deflectable>(
  items: T[],
  now: string,
): { items: T[]; stepped: T[] } {
  const stepped: T[] = [];
  const next = items.map((item) => {
    if (CLOSED.has(item.status)) return item;
    const consecutive = item.consecutiveDeflections + 1;
    if (consecutive >= 2) {
      const updated: T = {
        ...item,
        consecutiveDeflections: 0,
        escalationRung: Math.min(item.escalationRung + 1, MAX_RUNG),
        lastTouch: "VAGUE_DEFLECTION",
        status: "NOT_MENTIONED",
        updatedAt: now,
      };
      stepped.push(updated);
      return updated;
    }
    return {
      ...item,
      consecutiveDeflections: consecutive,
      lastTouch: "VAGUE_DEFLECTION" as const,
      status: "NOT_MENTIONED",
      updatedAt: now,
    };
  });
  return { items: next, stepped };
}

export function markAnswered<T extends Deflectable & { resolvedAt?: string | null }>(
  item: T,
  now: string,
  status: "ANSWERED" | "EXPLAINED",
): T {
  return {
    ...item,
    status,
    consecutiveDeflections: 0,
    lastTouch: "CLEAR",
    updatedAt: now,
    resolvedAt: now,
  };
}
