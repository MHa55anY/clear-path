"use client";

import { Campaign } from "@/modules/campaigns/campaigns.types";
import { StatusPill } from "@/components/shared/StatusPill";
import { cardClassName } from "@/components/shared/formStyles";
import { QueueCampaignActions } from "./QueueCampaignActions";

interface QueueCampaignCardProps {
  campaign: Campaign;
  onAnalyze: (id: string) => void;
  onRetryFailed?: (id: string) => void;
  isAnalyzingThis: boolean;
  isAnalyzeBusy?: boolean;
  isRetrying?: boolean;
}

export function QueueCampaignCard({
  campaign,
  onAnalyze,
  onRetryFailed,
  isAnalyzingThis,
  isAnalyzeBusy = false,
  isRetrying = false,
}: QueueCampaignCardProps) {
  return (
    <article className={`${cardClassName} p-4`}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <h2 className="min-w-0 flex-1 text-base font-semibold text-slate-900">
          {campaign.title}
        </h2>
        <StatusPill
          status={campaign.status}
          hasAgentFailures={campaign.hasAgentFailures}
        />
      </div>
      <dl className="mb-4 space-y-1 text-sm text-slate-600">
        <div className="flex gap-2">
          <dt className="shrink-0 font-medium text-slate-500">Creator</dt>
          <dd className="truncate">{campaign.creatorName}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="shrink-0 font-medium text-slate-500">Country</dt>
          <dd>{campaign.country}</dd>
        </div>
      </dl>
      <QueueCampaignActions
        campaign={campaign}
        onAnalyze={onAnalyze}
        onRetryFailed={onRetryFailed}
        isAnalyzingThis={isAnalyzingThis}
        isAnalyzeBusy={isAnalyzeBusy}
        isRetrying={isRetrying}
        layout="stacked"
      />
    </article>
  );
}
