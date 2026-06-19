import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { campaignsRepository } from "@/modules/campaigns/campaigns.repository";

export async function GET() {
  const campaigns = await campaignsRepository.findAll();
  return NextResponse.json(campaigns);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const campaign = await campaignsRepository.create(body);
  return NextResponse.json(campaign, { status: 201 });
}
