import getAnthropic from "@/lib/anthropic/client";
import { parseModelConfidence } from "@/lib/confidence";
import { parseJsonFromText } from "@/lib/parse-json";
import { reviewRepository } from "@/modules/review/review.repository";
import { auditService } from "@/services/audit.service";
import { sanctionsRepository } from "./sanctions.repository";
import { Campaign } from "@/modules/campaigns/campaigns.types";
import { SanctionsFindings } from "@/modules/review/review.types";

export async function runSanctionsAgent(
  campaign: Campaign,
): Promise<SanctionsFindings> {
  const findingId = await reviewRepository.ensureAgentFinding({
    campaignId: campaign.id,
    agentType: "sanctions",
  });

  await auditService.log(campaign.id, "agent_started", {
    metadata: { agent: "sanctions" },
  });

  try {
    const namesToCheck = [
      campaign.creatorName,
      campaign.organization,
      campaign.beneficiary,
    ].filter(Boolean) as string[];

    const rawMatches = await sanctionsRepository.fuzzySearch(namesToCheck);

    const highConfidence = rawMatches.filter((m) => m.similarity > 0.85);
    const ambiguous = rawMatches.filter(
      (m) => m.similarity > 0.5 && m.similarity <= 0.85,
    );

    let confirmedAmbiguous: typeof rawMatches = [];
    let sanctionsConfidence: number | undefined;

    if (ambiguous.length > 0) {
      const response = await getAnthropic().messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 512,
        system:
          "You are a sanctions compliance expert. Respond only in valid JSON.",
        messages: [
          {
            role: "user",
            content: `Review these potential sanctions matches and determine if they are likely the same person/entity.

Campaign creator: ${campaign.creatorName}
Organization: ${campaign.organization ?? "none"}
Country: ${campaign.country}

Potential matches: ${JSON.stringify(ambiguous)}

Return JSON: { "confirmed": [array of confirmed match objects with name, matched_entry, source, similarity, entry_type], "reasoning": "string", "confidence": 0.0 }`,
          },
        ],
      });

      const text =
        response.content.find((b) => b.type === "text")?.text ?? "{}";
      const parsed = parseJsonFromText<{
        confirmed: typeof rawMatches;
        confidence?: number;
      }>(text, { confirmed: [] });
      confirmedAmbiguous = parsed.confirmed ?? [];
      sanctionsConfidence = parseModelConfidence(parsed.confidence);
    }

    const allMatches = [...highConfidence, ...confirmedAmbiguous];

    const findings: SanctionsFindings = {
      names_checked: namesToCheck,
      matches: allMatches.map((m) => ({
        name: m.name,
        matched_entry: m.matched_entry,
        source: m.source as "OFAC" | "UN",
        similarity_score: m.similarity,
        entry_type: m.entry_type as "individual" | "entity",
      })),
      highest_match_score: Math.max(...rawMatches.map((m) => m.similarity), 0),
    };

    const riskLevel =
      highConfidence.length > 0
        ? "critical"
        : confirmedAmbiguous.length > 0
          ? "high"
          : rawMatches.length > 0
            ? "medium"
            : "low";

    await reviewRepository.updateAgentFinding(findingId, {
      status: "completed",
      findings,
      riskLevel,
      ...(sanctionsConfidence !== undefined && { confidence: sanctionsConfidence }),
      flaggedItems: allMatches.map(
        (m) => `${m.name} matched ${m.matched_entry} (${m.source})`,
      ),
    });

    await auditService.log(campaign.id, "agent_completed", {
      metadata: {
        agent: "sanctions",
        riskLevel,
        matchCount: allMatches.length,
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
      metadata: { agent: "sanctions", error: err.message },
    });
    throw error;
  }
}
