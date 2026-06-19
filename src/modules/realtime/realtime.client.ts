import type { RealtimeEvent } from "./realtime.types";

interface SubscribeOptions {
  campaignId?: string;
  onEvent: (event: RealtimeEvent) => void;
  onOpen?: () => void;
  onError?: () => void;
}

export function subscribeToRealtime({
  campaignId,
  onEvent,
  onOpen,
  onError,
}: SubscribeOptions): () => void {
  const query = campaignId
    ? `?campaignId=${encodeURIComponent(campaignId)}`
    : "";
  const source = new EventSource(`/api/realtime${query}`);

  source.onopen = () => onOpen?.();
  source.onerror = () => onError?.();
  source.onmessage = (messageEvent) => {
    try {
      onEvent(JSON.parse(messageEvent.data) as RealtimeEvent);
    } catch (error) {
      console.error("Failed to parse realtime event:", error);
    }
  };

  return () => source.close();
}
