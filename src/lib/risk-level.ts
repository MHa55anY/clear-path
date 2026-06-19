import type { RiskLevel } from "@/modules/review/review.types";

/** Normalize model output to 0–1 (handles 0–1 or 0–10 scales). */
export function normalizeCredibilityScore(score: number): number {
  if (!Number.isFinite(score)) return 0.5;
  if (score > 1) return Math.min(score / 10, 1);
  return Math.max(0, Math.min(score, 1));
}

export function credibilityToRiskLevel(normalizedScore: number): RiskLevel {
  if (normalizedScore < 0.3) return "high";
  if (normalizedScore < 0.6) return "medium";
  return "low";
}

export function concernLabel(level: RiskLevel): string {
  const labels: Record<RiskLevel, string> = {
    low: "Low concern",
    medium: "Moderate concern",
    high: "High concern",
    critical: "Critical concern",
  };
  return labels[level];
}

export type ConcernVariant = "neutral" | "warning" | "danger" | "critical";

export function concernVariant(level: RiskLevel | null): ConcernVariant {
  if (!level) return "neutral";
  const map: Record<RiskLevel, ConcernVariant> = {
    low: "neutral",
    medium: "warning",
    high: "danger",
    critical: "critical",
  };
  return map[level];
}

export const concernVariantStyles: Record<ConcernVariant, string> = {
  neutral: "bg-slate-100 text-slate-700",
  warning: "bg-amber-100 text-amber-900",
  danger: "bg-orange-100 text-orange-900",
  critical: "bg-red-100 text-red-900",
};
