import getAnthropic from "@/lib/anthropic/client";
import { parseJsonFromText } from "@/lib/parse-json";
import { reviewRepository } from "@/modules/review/review.repository";
import { auditService } from "@/services/audit.service";
import { Campaign } from "@/modules/campaigns/campaigns.types";
import { ClaimAnalysisFindings } from "@/modules/review/review.types";
import { parseModelConfidence } from "@/lib/confidence";
import {
  credibilityToRiskLevel,
  normalizeCredibilityScore,
} from "@/lib/risk-level";

export async function runClaimAnalysisAgent(
  campaign: Campaign,
): Promise<ClaimAnalysisFindings> {
  const findingId = await reviewRepository.ensureAgentFinding({
    campaignId: campaign.id,
    agentType: "claim_analysis",
  });

  await auditService.log(campaign.id, "agent_started", {
    metadata: { agent: "claim_analysis" },
  });

  try {
    const response = await getAnthropic().messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: `You are an expert at detecting misleading, manipulative, or unverifiable 
claims in crowdfunding campaigns. Be specific — quote the exact phrases that concern you.
Respond only in valid JSON, no markdown.`,
      messages: [
        {
          role: "user",
          content: `Analyze this campaign for credibility issues:

Title: ${campaign.title}
Description: "${campaign.description}"
Goal Amount: ${campaign.goalAmount} ${campaign.currency}
Category: ${campaign.category}

Return this exact JSON (credibility_score must be 0.0–1.0, where 1.0 is fully credible):
{
  "credibility_score": 0.0,
  "vague_claims": ["exact phrases that are unverifiable"],
  "urgency_flags": ["manipulative urgency language found"],
  "contradictions": ["internal inconsistencies"],
  "verifiable_claims": ["claims that can be checked"],
  "overall_assessment": "summary paragraph",
  "confidence": 0.0
}`,
        },
      ],
    });

    const text = response.content.find((b) => b.type === "text")?.text ?? "{}";
    const parsed = parseJsonFromText<
      ClaimAnalysisFindings & { confidence?: number }
    >(text, {
      credibility_score: 0.5,
      vague_claims: [],
      urgency_flags: [],
      contradictions: [],
      verifiable_claims: [],
      overall_assessment: "Unable to parse analysis",
    });

    const { confidence: rawConfidence, ...findings } = parsed;
    const normalizedScore = normalizeCredibilityScore(findings.credibility_score);
    findings.credibility_score = normalizedScore;
    const riskLevel = credibilityToRiskLevel(normalizedScore);
    const confidence = parseModelConfidence(rawConfidence);

    await reviewRepository.updateAgentFinding(findingId, {
      status: "completed",
      findings,
      riskLevel,
      ...(confidence !== undefined && { confidence }),
      flaggedItems: [
        ...findings.vague_claims,
        ...findings.urgency_flags,
        ...findings.contradictions,
      ],
    });

    await auditService.log(campaign.id, "agent_completed", {
      metadata: {
        agent: "claim_analysis",
        riskLevel,
        credibilityScore: findings.credibility_score,
      },
    });

    return findings;
  } catch (error) {
    const err = error as Error;
    await reviewRepository.updateAgentFinding(findingId, {
      status: "failed",
      error: err.message,
    });
    await auditService.log(campaign.id, "agent_failed", {
      metadata: { agent: "claim_analysis", error: err.message },
    });
    throw error;
  }
}
