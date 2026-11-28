export function parseAppearancePx(raw: string, min: number, max: number): number | null {
  const value = raw.trim().replace(/^−/, "-");
  if (!value) return 0;
  if (!/^[+-]?[0-9]+$/.test(value)) return null;
  const numeric = Number(value);
  if (!Number.isSafeInteger(numeric)) return null;
  return Math.max(min, Math.min(max, numeric)) || 0;
}
