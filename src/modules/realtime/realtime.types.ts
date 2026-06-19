import type { CampaignStatus } from "@/modules/campaigns/campaigns.types";
import type { AgentStatus, AgentType } from "@/modules/review/review.types";

export type RealtimeTopic = "campaigns" | `campaign:${string}`;

export interface CampaignStatusChangedEvent {
  type: "campaign.status_changed";
  topic: RealtimeTopic;
  campaignId: string;
  status: CampaignStatus;
  at: string;
}

export interface AgentFindingUpdatedEvent {
  type: "agent.finding_updated";
  topic: RealtimeTopic;
  campaignId: string;
  agentType: AgentType;
  status: AgentStatus;
  at: string;
}

export type RealtimeEvent = CampaignStatusChangedEvent | AgentFindingUpdatedEvent;
