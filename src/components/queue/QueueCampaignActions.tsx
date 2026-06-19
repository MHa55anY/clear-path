"use client";

import Link from "next/link";
import { Campaign, CampaignStatus } from "@/modules/campaigns/campaigns.types";
import { btnSecondaryClassName } from "@/components/shared/formStyles";

const reviewableStatuses: CampaignStatus[] = [
  "pending_review",
  "analyzing",
  "approved",
  "escalated",
  "rejected",
];

interface QueueCampaignActionsProps {
  campaign: Campaign;
  isAnalyzingThis: boolean;
  isAnalyzeBusy?: boolean;
  isRetrying?: boolean;
  layout?: "inline" | "stacked";
  onAnalyze: (id: string) => void;
  onRetryFailed?: (id: string) => void;
}

export function QueueCampaignActions({
  campaign,
  onAnalyze,
  onRetryFailed,
  isAnalyzingThis,
  isAnalyzeBusy = false,
  isRetrying = false,
  layout = "inline",
}: QueueCampaignActionsProps) {
  const containerClass =
    layout === "stacked"
      ? "flex flex-col gap-2"
      : "flex flex-wrap justify-end gap-2";

  return (
    <div className={containerClass}>
      <Link
        href={`/campaigns/${campaign.id}`}
        className={`${btnSecondaryClassName} !w-auto px-3 py-2 text-xs no-underline`}
      >
        View
      </Link>
      {campaign.status === "submitted" && (
        <button
          type="button"
          onClick={() => onAnalyze(campaign.id)}
          disabled={isAnalyzeBusy}
          className={`${btnSecondaryClassName} !w-auto px-3 py-2 text-xs`}
        >
          {isAnalyzingThis ? "Analyzing..." : "Analyze"}
        </button>
      )}
      {campaign.hasAgentFailures &&
        (campaign.status === "pending_review" ||
          campaign.status === "analyzing") &&
        onRetryFailed && (
          <button
            type="button"
            onClick={() => onRetryFailed(campaign.id)}
            disabled={isRetrying}
            className={`${btnSecondaryClassName} !w-auto px-3 py-2 text-xs`}
          >
            {isRetrying ? "Retrying…" : "Retry failed"}
          </button>
        )}
      {reviewableStatuses.includes(campaign.status) && (
        <Link
          href={`/review/${campaign.id}`}
          className={`${btnSecondaryClassName} !w-auto px-3 py-2 text-xs no-underline`}
        >
          Review
        </Link>
      )}
    </div>
  );
}
