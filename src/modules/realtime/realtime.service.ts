import type { AgentStatus, AgentType } from "@/modules/review/review.types";
import type { CampaignStatus } from "@/modules/campaigns/campaigns.types";
import type { RealtimeTopic } from "./realtime.types";
import type {
  RealtimeApi,
  RealtimeEventHandler,
  RealtimeProvider,
  RealtimeUnsubscribe,
} from "./providers/provider.types";

export class RealtimeService implements RealtimeApi {
  constructor(private readonly provider: RealtimeProvider) {}

  async subscribe(
    topic: RealtimeTopic,
    handler: RealtimeEventHandler,
  ): Promise<RealtimeUnsubscribe> {
    return await this.provider.subscribe(topic, handler);
  }

  async publishCampaignStatusChanged({
    campaignId,
    status,
  }: {
    campaignId: string;
    status: CampaignStatus;
  }): Promise<void> {
    const at = new Date().toISOString();
    await this.provider.publish({
      type: "campaign.status_changed",
      topic: "campaigns",
      campaignId,
      status,
      at,
    });
    await this.provider.publish({
      type: "campaign.status_changed",
      topic: `campaign:${campaignId}`,
      campaignId,
      status,
      at,
    });
  }

  async publishAgentFindingUpdated({
    campaignId,
    agentType,
    status,
  }: {
    campaignId: string;
    agentType: AgentType;
    status: AgentStatus;
  }): Promise<void> {
    const at = new Date().toISOString();
    await this.provider.publish({
      type: "agent.finding_updated",
      topic: "campaigns",
      campaignId,
      agentType,
      status,
      at,
    });
    await this.provider.publish({
      type: "agent.finding_updated",
      topic: `campaign:${campaignId}`,
      campaignId,
      agentType,
      status,
      at,
    });
  }
}
