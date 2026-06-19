import { realtime } from "@/modules/realtime";
import type { RealtimeTopic } from "@/modules/realtime/realtime.types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const HEARTBEAT_MS = 15000;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const campaignId = searchParams.get("campaignId");
  const topic: RealtimeTopic | undefined = campaignId
    ? `campaign:${campaignId}`
    : "campaigns";

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const encoder = new TextEncoder();

      const write = (chunk: string) => controller.enqueue(encoder.encode(chunk));
      const writeMessage = (event: unknown) => {
        write(`data: ${JSON.stringify(event)}\n\n`);
      };

      write("event: ready\ndata: connected\n\n");

      let unsubscribe: (() => void) | undefined;
      void realtime
        .subscribe(topic, (event) => {
          writeMessage(event);
        })
        .then((fn) => {
          unsubscribe = fn;
        })
        .catch((error) => {
          console.error("Failed to subscribe to realtime topic:", error);
        });

      const heartbeat = setInterval(() => {
        write(": keepalive\n\n");
      }, HEARTBEAT_MS);

      request.signal.addEventListener("abort", () => {
        clearInterval(heartbeat);
        unsubscribe?.();
        controller.close();
      });
    },
    cancel() {
      // noop: cleanup is handled via request abort.
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
