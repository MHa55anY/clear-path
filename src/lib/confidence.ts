/** Parse model-reported confidence (0–1). Returns undefined if missing or invalid. */
export function parseModelConfidence(value: unknown): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return undefined;
  }
  return Math.max(0, Math.min(1, value));
}
