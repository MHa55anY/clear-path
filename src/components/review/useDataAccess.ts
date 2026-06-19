"use client";

import { useQuery } from "@tanstack/react-query";
import { ReviewReport, AgentFinding } from "@/modules/review/review.types";
import { Campaign } from "@/modules/campaigns/campaigns.types";

export function useDataAccess(campaignId: string) {
  const campaign = useQuery<Campaign>({
    queryKey: ["campaign", campaignId],
    queryFn: () => fetch(`/api/campaigns/${campaignId}`).then((r) => r.json()),
  });

  const review = useQuery<{
    report: ReviewReport | null;
    findings: AgentFinding[];
  }>({
    queryKey: ["review", campaignId],
    queryFn: () => fetch(`/api/review/${campaignId}`).then((r) => r.json()),
  });

  return {
    campaign: campaign.data,
    review: review.data,
    isLoading: campaign.isLoading || review.isLoading,
  };
}
