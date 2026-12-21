// Best-effort rate limit for the "Diagnostic flash": a few runs per address and per
// ten minutes. Kept in memory only, so it resets when the function instance restarts
// and is not shared between instances. Nothing is written to disk or logged.
const WINDOW = 10 * 60 * 1000;
const MAX_RUNS = 8;
const runs = new Map<string, number[]>();

export function allowRun(address: string, now = Date.now()): boolean {
  if (runs.size > 5000) runs.clear();
  const recent = (runs.get(address) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= MAX_RUNS) {
    runs.set(address, recent);
    return false;
  }
  recent.push(now);
  runs.set(address, recent);
  return true;
}
