"use client";

import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Campaign } from "@/modules/campaigns/campaigns.types";
import { CampaignDetailsCard } from "./CampaignDetailsCard";
import { useActions } from "@/components/queue/useActions";
import { StatusPill } from "@/components/shared/StatusPill";
import { Alert } from "@/components/shared/Alert";
import { LoadingState } from "@/components/shared/LoadingState";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  btnPrimaryClassName,
  btnSecondaryClassName,
  cardClassName,
} from "@/components/shared/formStyles";
import { useRealtimeSubscription } from "@/components/realtime/useRealtimeSubscription";

const reviewableStatuses = [
  "pending_review",
  "analyzing",
  "approved",
  "escalated",
  "rejected",
] as const;

export function CampaignDetailsView({ campaignId }: { campaignId: string }) {
  useRealtimeSubscription(campaignId);
  const queryClient = useQueryClient();
  const { triggerAnalysis, retryFailedAgents } = useActions();

  const { data: campaign, isLoading, error } = useQuery<Campaign>({
    queryKey: ["campaign", campaignId],
    queryFn: () =>
      fetch(`/api/campaigns/${campaignId}`).then((r) => {
        if (!r.ok) throw new Error("Campaign not found");
        return r.json();
      }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["campaign", campaignId] });
    queryClient.invalidateQueries({ queryKey: ["campaigns"] });
  };

  if (isLoading) {
    return (
      <div>
        <BackLink />
        <LoadingState message="Loading campaign…" />
      </div>
    );
  }

  if (error || !campaign) {
    return (
      <div>
        <BackLink />
        <EmptyState
          icon="search"
          title="Campaign not found"
          description="This campaign may have been removed or the link is invalid."
          action={
            <Link href="/queue" className="text-sm font-medium underline">
              Return to queue
            </Link>
          }
        />
      </div>
    );
  }

  const showReviewLink = reviewableStatuses.includes(
    campaign.status as (typeof reviewableStatuses)[number],
  );
  const showAnalyze = campaign.status === "submitted";
  const showRetryFailed =
    campaign.hasAgentFailures &&
    (campaign.status === "pending_review" || campaign.status === "analyzing");

  return (
    <div>
      <BackLink />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">
            {campaign.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {campaign.creatorName} · {campaign.country} · {campaign.category}
          </p>
        </div>
        <StatusPill
          status={campaign.status}
          hasAgentFailures={campaign.hasAgentFailures}
        />
      </div>

      {campaign.status === "analyzing" && (
        <Alert variant="info">
          Analysis in progress… This page refreshes automatically.
        </Alert>
      )}

      {campaign.status === "submitted" && (
        <Alert variant="info">
          This campaign has not been analyzed yet. Review the submission below,
          then run analysis when ready.
        </Alert>
      )}

      <div
        className={`mb-6 flex flex-wrap gap-2 p-4 ${cardClassName}`}
      >
        {showAnalyze && (
          <button
            type="button"
            onClick={() =>
              triggerAnalysis.mutate(campaign.id, { onSuccess: invalidate })
            }
            disabled={triggerAnalysis.isPending}
            className={`${btnPrimaryClassName} !w-auto`}
          >
            {triggerAnalysis.isPending ? "Analyzing…" : "Analyze"}
          </button>
        )}
        {showRetryFailed && (
          <button
            type="button"
            onClick={() =>
              retryFailedAgents.mutate(campaign.id, { onSuccess: invalidate })
            }
            disabled={retryFailedAgents.isPending}
            className={`${btnSecondaryClassName} !w-auto`}
          >
            {retryFailedAgents.isPending ? "Retrying…" : "Retry failed agents"}
          </button>
        )}
        {showReviewLink && (
          <Link
            href={`/review/${campaign.id}`}
            className={`${btnSecondaryClassName} !w-auto no-underline`}
          >
            Open compliance review
          </Link>
        )}
      </div>

      <CampaignDetailsCard campaign={campaign} />
    </div>
  );
}

function BackLink() {
  return (
    <Link
      href="/queue"
      className="mb-4 inline-block text-sm text-slate-600 hover:text-slate-900"
    >
      ← Back to queue
    </Link>
  );
}
