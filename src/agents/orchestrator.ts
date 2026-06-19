import { campaignsRepository } from "@/modules/campaigns/campaigns.repository";
import { Campaign } from "@/modules/campaigns/campaigns.types";
import { reviewRepository } from "@/modules/review/review.repository";
import { AgentType } from "@/modules/review/review.types";
import { auditService } from "@/services/audit.service";
import { runWebResearchAgent } from "./web-research/web-research.agent";
import { runSanctionsAgent } from "./sanctions/sanctions.agent";
import { runPolicyRagAgent } from "./policy-rag/policy-rag.agent";
import { runClaimAnalysisAgent } from "./claim-analysis/claim-analysis.agent";
import { runSynthesisFromFindings } from "./synthesis";

export const ALL_AGENT_TYPES: AgentType[] = [
  "web_research",
  "sanctions",
  "policy_rag",
  "claim_analysis",
];

const AGENT_RUNNERS: Record<
  AgentType,
  (campaign: Campaign) => Promise<unknown>
> = {
  web_research: runWebResearchAgent,
  sanctions: runSanctionsAgent,
  policy_rag: runPolicyRagAgent,
  claim_analysis: runClaimAnalysisAgent,
};

const FINAL_DECISION_STATUSES = ["approved", "escalated", "rejected"] as const;

async function runAgents(
  campaign: Campaign,
  agentTypes: AgentType[],
): Promise<void> {
  await Promise.allSettled(
    agentTypes.map((agentType) => AGENT_RUNNERS[agentType](campaign)),
  );
}

async function finalizeAnalysis(campaignId: string): Promise<void> {
  const findings = await reviewRepository.findAgentFindings(campaignId);
  try {
    await runSynthesisFromFindings(campaignId, findings);
  } catch (error) {
    console.error("Synthesis failed:", error);
    await auditService.log(campaignId, "agent_failed", {
      metadata: {
        agent: "synthesis",
        error: (error as Error).message,
      },
    });
  } finally {
    await campaignsRepository.updateStatus(campaignId, "pending_review");
    await auditService.log(campaignId, "status_change", {
      fromState: "analyzing",
      toState: "pending_review",
    });
  }
}

export async function runAnalysis(campaignId: string): Promise<void> {
  const campaign = await campaignsRepository.findById(campaignId);
  if (!campaign) throw new Error(`Campaign ${campaignId} not found`);

  const previousStatus = campaign.status;
  await campaignsRepository.updateStatus(campaignId, "analyzing");
  await auditService.log(campaignId, "status_change", {
    fromState: previousStatus,
    toState: "analyzing",
  });

  await runAgents(campaign, ALL_AGENT_TYPES);
  await finalizeAnalysis(campaignId);
}

export async function retryAgents(
  campaignId: string,
  agentTypes?: AgentType[],
): Promise<void> {
  const campaign = await campaignsRepository.findById(campaignId);
  if (!campaign) throw new Error(`Campaign ${campaignId} not found`);

  if (
    FINAL_DECISION_STATUSES.includes(
      campaign.status as (typeof FINAL_DECISION_STATUSES)[number],
    )
  ) {
    throw new Error("Cannot retry agents after a final decision");
  }

  const typesToRun =
    agentTypes && agentTypes.length > 0
      ? agentTypes
      : await reviewRepository.findFailedAgentTypes(campaignId);

  if (typesToRun.length === 0) {
    throw new Error("No failed agents to retry");
  }

  const previousStatus = campaign.status;
  await campaignsRepository.updateStatus(campaignId, "analyzing");
  await auditService.log(campaignId, "status_change", {
    fromState: previousStatus,
    toState: "analyzing",
    metadata: { retryAgents: typesToRun },
  });

  await runAgents(campaign, typesToRun);
  await finalizeAnalysis(campaignId);
}
