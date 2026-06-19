import { NextRequest, NextResponse } from "next/server";
import { retryAgents, ALL_AGENT_TYPES } from "@/agents/orchestrator";
import type { AgentType } from "@/modules/review/review.types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    let agentTypes: AgentType[] | undefined;
    const body = await req.json().catch(() => ({}));
    if (Array.isArray(body.agents)) {
      agentTypes = body.agents.filter((a: string) =>
        ALL_AGENT_TYPES.includes(a as AgentType),
      ) as AgentType[];
    }

    await retryAgents(params.id, agentTypes);
    return NextResponse.json({ completed: true });
  } catch (error) {
    console.error("Agent retry failed:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 },
    );
  }
}
