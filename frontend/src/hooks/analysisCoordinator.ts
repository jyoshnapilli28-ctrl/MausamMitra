/**
 * Shared SPA-level coordination for expensive backend endpoints
 * (/api/v1/analysis and /api/v1/scenarios/compare).
 *
 * This prevents accidental simultaneous submissions from different pages or hooks
 * within the same browser tab. The backend's process-local threading.Lock remains
 * the authoritative protection (not a distributed rate limiter).
 */

export type ExpensiveRequestKind = 'analysis' | 'scenarios';

let activeRequest: ExpensiveRequestKind | null = null;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

export function tryAcquireExpensiveSlot(kind: ExpensiveRequestKind): boolean {
  if (activeRequest !== null) {
    return false;
  }
  activeRequest = kind;
  notify();
  return true;
}

export function releaseExpensiveSlot(kind: ExpensiveRequestKind): void {
  if (activeRequest === kind) {
    activeRequest = null;
    notify();
  }
}

export function getActiveExpensiveRequest(): ExpensiveRequestKind | null {
  return activeRequest;
}

export function subscribeExpensiveRequest(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Test-only helper to guarantee clean state between unit tests. */
export function resetExpensiveSlotForTests(): void {
  activeRequest = null;
  notify();
}
