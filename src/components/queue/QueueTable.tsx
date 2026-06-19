"use client";

import Link from "next/link";
import { useDataAccess } from "./useDataAccess";
import { useActions } from "./useActions";
import { StatusPill } from "@/components/shared/StatusPill";
import { PageHeader } from "@/components/shared/PageHeader";
import { LoadingState } from "@/components/shared/LoadingState";
import { EmptyState } from "@/components/shared/EmptyState";
import { Alert } from "@/components/shared/Alert";
import { cardClassName, btnPrimaryClassName } from "@/components/shared/formStyles";
import { QueueCampaignCard } from "./QueueCampaignCard";
import { QueueCampaignActions } from "./QueueCampaignActions";
import { useRealtimeSubscription } from "@/components/realtime/useRealtimeSubscription";

const queueHeader = {
  title: "Review Queue",
  description: "Campaign submissions awaiting compliance review",
};

export function QueueTable() {
  useRealtimeSubscription();
  const { campaigns, isLoading, error } = useDataAccess();
  const { triggerAnalysis, retryFailedAgents } = useActions();
  const analyzingCampaignId = triggerAnalysis.isPending
    ? triggerAnalysis.variables
    : undefined;
  const retryingCampaignId = retryFailedAgents.isPending
    ? retryFailedAgents.variables
    : undefined;

  const submitAction = (
    <Link
      href="/submit"
      className={`${btnPrimaryClassName} block w-full text-center no-underline sm:!w-auto`}
    >
      Submit Campaign
    </Link>
  );

  if (isLoading) {
    return (
      <div>
        <PageHeader {...queueHeader} action={submitAction} />
        <LoadingState message="Loading campaigns…" />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <PageHeader {...queueHeader} action={submitAction} />
        <Alert variant="error">Failed to load campaigns. Please try again.</Alert>
      </div>
    );
  }

  const emptyState = (
    <EmptyState
      icon="inbox"
      title="No campaigns yet"
      description="Submit a campaign to start the compliance review queue."
      action={
        <Link
          href="/submit"
          className={`${btnPrimaryClassName} text-center no-underline`}
        >
          Submit campaign
        </Link>
      }
    />
  );

  return (
    <div>
      <PageHeader {...queueHeader} action={submitAction} />

      {campaigns.length === 0 ? (
        emptyState
      ) : (
        <>
          {/* Mobile: card list */}
          <div className="space-y-3 md:hidden">
            {campaigns.map((c) => (
              <QueueCampaignCard
                key={c.id}
                campaign={c}
                onAnalyze={(id) => triggerAnalysis.mutate(id)}
                onRetryFailed={(id) => retryFailedAgents.mutate(id)}
                isAnalyzingThis={analyzingCampaignId === c.id}
                isAnalyzeBusy={triggerAnalysis.isPending}
                isRetrying={retryingCampaignId === c.id}
              />
            ))}
          </div>

          {/* Desktop: table */}
          <div className={`hidden overflow-hidden md:block ${cardClassName}`}>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                      Title
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                      Creator
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                      Country
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                      Status
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-slate-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {campaigns.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="max-w-xs px-4 py-3 text-sm font-medium text-slate-900">
                        <span className="line-clamp-2">{c.title}</span>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {c.creatorName}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {c.country}
                      </td>
                      <td className="px-4 py-3">
                        <StatusPill
                          status={c.status}
                          hasAgentFailures={c.hasAgentFailures}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <QueueCampaignActions
                          campaign={c}
                          onAnalyze={(id) => triggerAnalysis.mutate(id)}
                          onRetryFailed={(id) => retryFailedAgents.mutate(id)}
                          isAnalyzingThis={analyzingCampaignId === c.id}
                          isAnalyzeBusy={triggerAnalysis.isPending}
                          isRetrying={retryingCampaignId === c.id}
                          layout="inline"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
