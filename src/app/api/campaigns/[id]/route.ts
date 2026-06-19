import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { campaignsRepository } from "@/modules/campaigns/campaigns.repository";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const campaign = await campaignsRepository.findById(params.id);
  if (!campaign) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(campaign);
}
