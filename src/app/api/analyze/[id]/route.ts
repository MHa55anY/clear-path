import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { runAnalysis } from "@/agents/orchestrator";

export const maxDuration = 60;

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    await runAnalysis(params.id);
    return NextResponse.json({ completed: true });
  } catch (error) {
    console.error("Analysis failed:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 },
    );
  }
}
