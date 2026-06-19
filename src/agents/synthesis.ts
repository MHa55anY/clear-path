import getAnthropic from "@/lib/anthropic/client";
import { parseJsonFromText } from "@/lib/parse-json";
import { reviewRepository } from "@/modules/review/review.repository";
import { auditService } from "@/services/audit.service";
import { parseModelConfidence } from "@/lib/confidence";
import {
  AgentFinding,
  AgentType,
  RiskLevel,
  ReviewDecision,
} from "@/modules/review/review.types";

const ALL_AGENT_TYPES: AgentType[] = [
  "web_research",
  "sanctions",
  "policy_rag",
  "claim_analysis",
];

function buildFindingsSummary(findings: AgentFinding[]): Record<string, unknown> {
  const byType = new Map(findings.map((f) => [f.agentType, f]));
  const summary: Record<string, unknown> = {};

  for (const agentType of ALL_AGENT_TYPES) {
    const finding = byType.get(agentType);
    if (!finding) {
      summary[agentType] = { error: "Agent did not run" };
    } else if (finding.status === "completed" && finding.findings) {
      summary[agentType] = finding.findings;
    } else {
      summary[agentType] = {
        error: finding.error ?? `Agent status: ${finding.status}`,
      };
    }
  }

  return summary;
}

export async function runSynthesisFromFindings(
  campaignId: string,
  findings: AgentFinding[],
): Promise<void> {
  const findingsSummary = buildFindingsSummary(findings);

  const failedAgents = Object.entries(findingsSummary)
    .filter(([, v]) => v != null && typeof v === "object" && "error" in v)
    .map(([k]) => k);

  const response = await getAnthropic().messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 2048,
    system: `You are a senior compliance officer at a nonprofit and donation crowdfunding platform.
Synthesize AI agent findings into a structured review report for a human reviewer.
Be precise, cite specific evidence, flag uncertainty clearly.
If some agents failed, note this and weight remaining findings accordingly.
Respond only in valid JSON, no markdown.`,
    messages: [
      {
        role: "user",
        content: `Synthesize these agent findings into a final review report.
Failed agents (treat with caution): ${failedAgents.join(", ") || "none"}

Agent findings:
${JSON.stringify(findingsSummary, null, 2)}

Return this exact JSON (confidence is your certainty in this synthesis, from 0.0 to 1.0):
{
  "overall_risk": "low|medium|high|critical",
  "recommended_action": "approved|escalated|rejected",
  "confidence": 0.0,
  "rationale": "detailed explanation citing specific findings",
  "reviewer_guidance": "what the human reviewer should specifically check",
  "zakat_eligibility": "eligible|not_eligible|unclear",
  "flagged_items": ["specific items that need attention"]
}`,
      },
    ],
  });

  const text = response.content.find((b) => b.type === "text")?.text ?? "{}";
  const raw = parseJsonFromText<{
    overall_risk: RiskLevel;
    recommended_action: string;
    confidence?: number;
    rationale: string;
    reviewer_guidance: string;
    zakat_eligibility: string;
    flagged_items: string[];
  }>(text, {
    overall_risk: "medium",
    recommended_action: "escalate",
    rationale: "Synthesis could not be fully parsed; manual review required.",
    reviewer_guidance: "Review all agent findings manually.",
    zakat_eligibility: "unclear",
    flagged_items: [],
  });

  const reportConfidence = parseModelConfidence(raw.confidence);

  const actionMap: Record<string, ReviewDecision> = {
    approve: "approved",
    approved: "approved",
    escalate: "escalated",
    escalated: "escalated",
    reject: "rejected",
    rejected: "rejected",
  };
  const recommendedAction =
    actionMap[raw.recommended_action?.toLowerCase()] ?? "escalated";

  await reviewRepository.upsertReport({
    campaignId,
    overallRisk: raw.overall_risk,
    recommendedAction,
    confidence: reportConfidence ?? null,
    rationale: raw.rationale,
    reviewerGuidance: raw.reviewer_guidance,
    zakatEligibility: raw.zakat_eligibility,
    flaggedItems: raw.flagged_items,
  });

  await auditService.log(campaignId, "report_generated", {
    metadata: {
      overallRisk: raw.overall_risk,
      recommendedAction,
    },
  });
}
