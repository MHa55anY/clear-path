import type {
  RealtimeEventHandler,
  RealtimeProvider,
  RealtimeUnsubscribe,
} from "./provider.types";
import type { RealtimeEvent, RealtimeTopic } from "@/modules/realtime/realtime.types";

export class LocalBusRealtimeProvider implements RealtimeProvider {
  private handlersByTopic = new Map<RealtimeTopic, Set<RealtimeEventHandler>>();

  subscribe(
    topic: RealtimeTopic,
    handler: RealtimeEventHandler,
  ): RealtimeUnsubscribe {
    const handlers = this.handlersByTopic.get(topic) ?? new Set();
    handlers.add(handler);
    this.handlersByTopic.set(topic, handlers);

    return () => {
      const current = this.handlersByTopic.get(topic);
      if (!current) return;
      current.delete(handler);
      if (current.size === 0) {
        this.handlersByTopic.delete(topic);
      }
    };
  }

  publish(event: RealtimeEvent): void {
    const handlers = this.handlersByTopic.get(event.topic);
    if (!handlers) { return }

    handlers.forEach((handler) => {
      try {
        handler(event);
      } catch (error) {
        console.error("Realtime subscriber error:", error);
      }
    });
  }
}
