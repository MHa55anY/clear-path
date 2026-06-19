"use client";

import {
  AgentFinding,
  ClaimAnalysisFindings,
  PolicyRagFindings,
  SanctionsFindings,
  WebResearchFindings,
} from "@/modules/review/review.types";
import {
  concernLabel,
  concernVariant,
  concernVariantStyles,
  credibilityToRiskLevel,
  normalizeCredibilityScore,
  type ConcernVariant,
} from "@/lib/risk-level";

function Badge({ label, variant }: { label: string; variant: ConcernVariant }) {
  return (
    <span
      className={`inline-flex max-w-[14rem] shrink-0 rounded-full px-2.5 py-0.5 text-right text-xs font-medium leading-tight ${concernVariantStyles[variant]}`}
    >
      {label}
    </span>
  );
}

function fromRiskLevel(
  level: AgentFinding["riskLevel"],
): { label: string; variant: ConcernVariant } {
  if (!level) return { label: "—", variant: "neutral" };
  return { label: concernLabel(level), variant: concernVariant(level) };
}

export function getAgentConcernDisplay(
  finding: AgentFinding,
): { label: string; variant: ConcernVariant } {
  if (finding.status === "failed") {
    return { label: "Check failed", variant: "danger" };
  }

  if (finding.status !== "completed" || !finding.findings) {
    return fromRiskLevel(finding.riskLevel);
  }

  switch (finding.agentType) {
    case "claim_analysis": {
      const data = finding.findings as ClaimAnalysisFindings;
      const normalized = normalizeCredibilityScore(data.credibility_score);
      const pct = Math.round(normalized * 100);
      const risk = credibilityToRiskLevel(normalized);
      return {
        label: `Credibility ${pct}% · ${concernLabel(risk)}`,
        variant: concernVariant(risk),
      };
    }
    case "sanctions": {
      const data = finding.findings as SanctionsFindings;
      if (data.matches.length > 0) {
        const strong = data.matches.some((m) => m.similarity_score > 0.85);
        return strong
          ? { label: "Sanctions list match", variant: "critical" }
          : { label: "Possible list match", variant: "danger" };
      }
      if (finding.riskLevel === "medium") {
        return { label: "Weak signal — review", variant: "warning" };
      }
      return { label: "No list match", variant: "neutral" };
    }
    case "policy_rag": {
      const data = finding.findings as PolicyRagFindings;
      const violations = data.policy_violations.length;
      if (violations > 0) {
        return {
          label:
            violations === 1
              ? "1 policy violation"
              : `${violations} policy violations`,
          variant: "danger",
        };
      }
      if (data.zakat_eligibility === "not_eligible") {
        return { label: "Not zakat eligible", variant: "warning" };
      }
      if (data.zakat_eligibility === "unclear") {
        return { label: "Zakat eligibility unclear", variant: "warning" };
      }
      return { label: "No policy issues", variant: "neutral" };
    }
    case "web_research": {
      const data = finding.findings as WebResearchFindings;
      const count = data.red_flags.length;
      if (count === 0) {
        return { label: "No red flags", variant: "neutral" };
      }
      if (count > 2) {
        return {
          label: `${count} red flags`,
          variant: concernVariant(finding.riskLevel ?? "high"),
        };
      }
      return {
        label: count === 1 ? "1 red flag" : `${count} red flags`,
        variant: "warning",
      };
    }
    default:
      return fromRiskLevel(finding.riskLevel);
  }
}

export function AgentConcernBadge({ finding }: { finding: AgentFinding }) {
  const { label, variant } = getAgentConcernDisplay(finding);
  if (label === "—") {
    return <span className="text-gray-400">—</span>;
  }
  return <Badge label={label} variant={variant} />;
}
