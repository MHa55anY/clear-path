import type {
  AgentFindingUpdatedEvent,
  CampaignStatusChangedEvent,
  RealtimeEvent,
  RealtimeTopic,
} from "@/modules/realtime/realtime.types";

export type RealtimeUnsubscribe = () => void;
export type RealtimeEventHandler = (event: RealtimeEvent) => void;

export interface RealtimeProvider {
  subscribe(
    topic: RealtimeTopic,
    handler: RealtimeEventHandler,
  ): Promise<RealtimeUnsubscribe> | RealtimeUnsubscribe;
  publish(event: RealtimeEvent): Promise<void> | void;
}

export interface RealtimeApi {
  subscribe(
    topic: RealtimeTopic,
    handler: RealtimeEventHandler,
  ): Promise<RealtimeUnsubscribe>;
  publishCampaignStatusChanged(
    payload: Omit<CampaignStatusChangedEvent, "type" | "topic" | "at">,
  ): Promise<void>;
  publishAgentFindingUpdated(
    payload: Omit<AgentFindingUpdatedEvent, "type" | "topic" | "at">,
  ): Promise<void>;
}
