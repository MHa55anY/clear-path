import { RealtimeService } from "./realtime.service";
import { LocalBusRealtimeProvider } from "./providers/local-bus.provider";
import {
  hasRedisRealtimeConfig,
  RedisRealtimeProvider,
} from "./providers/redis.provider";

function createRealtimeService() {
  const provider = hasRedisRealtimeConfig()
    ? new RedisRealtimeProvider()
    : new LocalBusRealtimeProvider();
  return new RealtimeService(provider);
}

declare global {
  var __realtimeService: RealtimeService | undefined;
}

export const realtime = globalThis.__realtimeService ?? createRealtimeService();

if (process.env.NODE_ENV !== "production") {
  globalThis.__realtimeService = realtime;
}

export type { RealtimeUnsubscribe } from "./providers/provider.types";
