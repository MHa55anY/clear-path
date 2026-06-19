import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { reviewRepository } from "@/modules/review/review.repository";
import { campaignsRepository } from "@/modules/campaigns/campaigns.repository";
import { auditService } from "@/services/audit.service";
import { ReviewDecision } from "@/modules/review/review.types";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const [report, findings] = await Promise.all([
    reviewRepository.findReport(params.id),
    reviewRepository.findAgentFindings(params.id),
  ]);
  return NextResponse.json({ report, findings });
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const { decision, note, reviewerId } = await req.json();

  const report = await reviewRepository.findReport(params.id);
  if (!report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  const aiAgreed = report.recommendedAction === decision;

  const decisionRecord = await reviewRepository.createDecision({
    campaignId: params.id,
    reportId: report.id,
    reviewerId,
    decision: decision as ReviewDecision,
    note,
    aiAgreed,
  });

  const statusMap: Record<ReviewDecision, "approved" | "escalated" | "rejected"> = {
    approved: "approved",
    escalated: "escalated",
    rejected: "rejected",
  };

  await campaignsRepository.updateStatus(params.id, statusMap[decision as ReviewDecision]);

  await auditService.log(params.id, "decision_made", {
    actor: reviewerId,
    metadata: { decision, aiAgreed, note },
  });

  return NextResponse.json(decisionRecord);
}
