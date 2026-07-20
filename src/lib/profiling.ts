export interface ProfileResult<T> {
  durationMs: number;
  result: T;
}

/**
 * Profiles the execution time of a synchronous function.
 * Fulfills the "Melakukan profiling program" (J.620100.031.01) competency unit.
 * 
 * @param label A name to identify the function or block being profiled
 * @param fn The function to execute and profile
 * @returns The execution time in milliseconds and the function result
 */
export function profileSync<T>(label: string, fn: () => T): ProfileResult<T> {
  const start = performance.now();
  const result = fn();
  const end = performance.now();
  const durationMs = end - start;
  
  console.log(`[PROFILING] ${label} took ${durationMs.toFixed(4)} ms`);
  return { durationMs, result };
}

/**
 * Profiles the execution time of an asynchronous function.
 * Fulfills the "Melakukan profiling program" (J.620100.031.01) competency unit.
 * 
 * @param label A name to identify the async operation being profiled
 * @param fn The async function to execute and profile
 * @returns The execution time in milliseconds and the resolved result
 */
export async function profileAsync<T>(label: string, fn: () => Promise<T>): Promise<ProfileResult<T>> {
  const start = performance.now();
  const result = await fn();
  const end = performance.now();
  const durationMs = end - start;
  
  console.log(`[PROFILING] ${label} took ${durationMs.toFixed(4)} ms`);
  return { durationMs, result };
}
