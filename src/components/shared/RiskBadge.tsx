import { RiskLevel } from "@/modules/review/review.types";
import {
  concernLabel,
  concernVariant,
  concernVariantStyles,
} from "@/lib/risk-level";

export function RiskBadge({ level }: { level: RiskLevel | null }) {
  if (!level) return <span className="text-gray-400">—</span>;
  const variant = concernVariant(level);
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${concernVariantStyles[variant]}`}
    >
      {concernLabel(level)}
    </span>
  );
}
