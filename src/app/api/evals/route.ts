import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { evalsRepository } from "@/modules/evals/evals.repository";

export async function GET() {
  const [agreementRate, decisionDistribution, averageReviewTime] =
    await Promise.all([
    evalsRepository.getAgreementRate(),
    evalsRepository.getDecisionDistribution(),
    evalsRepository.getAverageReviewTime(),
    ]);

  return NextResponse.json({
    agreementRate,
    decisionDistribution,
    averageReviewTime,
  });
}
