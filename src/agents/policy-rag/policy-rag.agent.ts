import getAnthropic from "@/lib/anthropic/client";
import { parseModelConfidence } from "@/lib/confidence";
import { parseJsonFromText } from "@/lib/parse-json";
import { reviewRepository } from "@/modules/review/review.repository";
import { auditService } from "@/services/audit.service";
import { embedText, findSimilarChunks } from "./embeddings";
import { Campaign } from "@/modules/campaigns/campaigns.types";
import {
  PolicyRagFindings,
  ZakatEligibility,
} from "@/modules/review/review.types";

export async function runPolicyRagAgent(
  campaign: Campaign,
): Promise<PolicyRagFindings> {
  const findingId = await reviewRepository.ensureAgentFinding({
    campaignId: campaign.id,
    agentType: "policy_rag",
  });

  await auditService.log(campaign.id, "agent_started", {
    metadata: { agent: "policy_rag" },
  });

  try {
    const queryText = `${campaign.title} ${campaign.description} ${campaign.category} ${campaign.country}`;
    const embedding = await embedText(queryText);
    const chunks = await findSimilarChunks(embedding, 3);

    const response = await getAnthropic().messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: `You are a compliance reviewer for a nonprofit and donation crowdfunding platform.
Analyze campaigns against the provided policy excerpts.
Respond only in valid JSON, no markdown.`,
      messages: [
        {
          role: "user",
          content: `Policy excerpts:
${chunks.map((c) => `[${c.source}]: ${c.content}`).join("\n\n---\n\n")}

Campaign to review:
Title: ${campaign.title}
Description: ${campaign.description}
Category: ${campaign.category}
Country: ${campaign.country}
Goal: ${campaign.goalAmount} ${campaign.currency}

Return this exact JSON:
{
  "policy_violations": ["specific violations found"],
  "zakat_eligibility": "eligible|not_eligible|unclear",
  "eligibility_reasoning": "explanation",
  "country_restrictions": ["any country-specific restrictions"],
  "confidence": 0.0
}`,
        },
      ],
    });

    const text = response.content.find((b) => b.type === "text")?.text ?? "{}";
    const parsed = parseJsonFromText<{
      policy_violations: string[];
      zakat_eligibility: ZakatEligibility;
      eligibility_reasoning: string;
      country_restrictions: string[];
      confidence?: number;
    }>(text, {
      policy_violations: [],
      zakat_eligibility: "unclear",
      eligibility_reasoning: "",
      country_restrictions: [],
    });

    const findings: PolicyRagFindings = {
      chunks_retrieved: chunks,
      policy_violations: parsed.policy_violations,
      zakat_eligibility: parsed.zakat_eligibility,
      eligibility_reasoning: parsed.eligibility_reasoning,
      country_restrictions: parsed.country_restrictions,
    };

    const riskLevel =
      findings.policy_violations.length > 0
        ? "high"
        : findings.zakat_eligibility === "not_eligible"
          ? "medium"
          : "low";

    const confidence = parseModelConfidence(parsed.confidence);

    await reviewRepository.updateAgentFinding(findingId, {
      status: "completed",
      findings,
      riskLevel,
      ...(confidence !== undefined && { confidence }),
      flaggedItems: findings.policy_violations,
    });

    await auditService.log(campaign.id, "agent_completed", {
      metadata: { agent: "policy_rag", riskLevel },
    });

    return findings;
  } catch (error) {
    const err = error as Error;
    await reviewRepository.updateAgentFinding(findingId, {
      status: "failed",
      error: err.message,
    });
    await auditService.log(campaign.id, "agent_failed", {
      metadata: { agent: "policy_rag", error: err.message },
    });
    throw error;
  }
}
