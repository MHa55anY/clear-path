import { Redis } from "@upstash/redis";
import type {
  RealtimeEventHandler,
  RealtimeProvider,
  RealtimeUnsubscribe,
} from "./provider.types";
import type { RealtimeEvent, RealtimeTopic } from "@/modules/realtime/realtime.types";

function toChannelName(topic: RealtimeTopic) {
  const prefix = process.env.REALTIME_CHANNEL_PREFIX ?? "clearpath:realtime";
  return `${prefix}:${topic}`;
}

export function hasRedisRealtimeConfig() {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN,
  );
}

export class RedisRealtimeProvider implements RealtimeProvider {
  private redis: Redis;

  constructor() {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (!url || !token) {
      throw new Error("Missing Upstash Redis config for realtime provider");
    }
    this.redis = new Redis({ url, token });
  }

  async publish(event: RealtimeEvent): Promise<void> {
    await this.redis.publish(toChannelName(event.topic), JSON.stringify(event));
  }

  async subscribe(
    topic: RealtimeTopic,
    handler: RealtimeEventHandler,
  ): Promise<RealtimeUnsubscribe> {
    const subscriber = this.redis.subscribe([toChannelName(topic)]);
    subscriber.on("message", (message) => {
      try {
        if (typeof message.message === "string") {
          handler(JSON.parse(message.message) as RealtimeEvent);
          return;
        }
        handler(message.message as RealtimeEvent);
      } catch (error) {
        console.error("Failed to parse realtime event:", error);
      }
    });

    return () => {
      void subscriber.unsubscribe();
      subscriber.removeAllListeners();
    };
  }
}
