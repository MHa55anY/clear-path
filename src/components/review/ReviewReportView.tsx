"use client";

import Link from "next/link";
import { useDataAccess } from "./useDataAccess";
import { useActions } from "./useActions";
import { AgentFindingCard } from "./AgentFindingCard";
import { DecisionPanel } from "./DecisionPanel";
import type { AgentType } from "@/modules/review/review.types";
import { RiskBadge } from "@/components/shared/RiskBadge";
import { StatusPill } from "@/components/shared/StatusPill";
import { Alert } from "@/components/shared/Alert";
import { LoadingState } from "@/components/shared/LoadingState";
import { EmptyState } from "@/components/shared/EmptyState";
import { CampaignDetailsCard } from "@/components/campaigns/CampaignDetailsCard";
import { cardClassName } from "@/components/shared/formStyles";
import { useRealtimeSubscription } from "@/components/realtime/useRealtimeSubscription";

export function ReviewReportView({ campaignId }: { campaignId: string }) {
  useRealtimeSubscription(campaignId);
  const { campaign, review, isLoading } = useDataAccess(campaignId);
  const { retryAgents } = useActions();

  if (isLoading) {
    return (
      <div>
        <Link
          href="/queue"
          className="mb-4 inline-block text-sm text-slate-600 hover:text-slate-900"
        >
          ← Back to queue
        </Link>
        <LoadingState message="Loading review…" />
      </div>
    );
  }

  if (!campaign) {
    return (
      <div>
        <Link
          href="/queue"
          className="mb-4 inline-block text-sm text-slate-600 hover:text-slate-900"
        >
          ← Back to queue
        </Link>
        <EmptyState
          icon="search"
          title="Campaign not found"
          description="This campaign may have been removed or the link is invalid."
          action={
            <Link
              href="/queue"
              className="text-sm font-medium text-slate-900 underline"
            >
              Return to queue
            </Link>
          }
        />
      </div>
    );
  }

  const report = review?.report;
  const findings = review?.findings ?? [];
  const canDecide =
    campaign.status === "pending_review" && report != null;
  const alreadyDecided = ["approved", "escalated", "rejected"].includes(
    campaign.status,
  );
  const failedAgentTypes = findings
    .filter((f) => f.status === "failed")
    .map((f) => f.agentType);
  const canRetryAgents =
    !alreadyDecided &&
    (campaign.status === "pending_review" || campaign.status === "analyzing");

  const handleRetry = (agents: AgentType[]) => {
    retryAgents.mutate({ campaignId, agents });
  };

  return (
    <div>
      <Link
        href="/queue"
        className="mb-4 inline-block text-sm text-slate-600 hover:text-slate-900"
      >
        ← Back to queue
      </Link>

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

      <div className="mb-6">
        <Link
          href={`/campaigns/${campaign.id}`}
          className="mb-2 inline-block text-sm text-slate-600 underline hover:text-slate-900"
        >
          View full submission details
        </Link>
        <CampaignDetailsCard campaign={campaign} />
      </div>

      {report && (
        <div className={`mb-6 border-2 border-slate-300 p-4 sm:p-6 ${cardClassName}`}>
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold">Synthesis Report</h2>
            <RiskBadge level={report.overallRisk} />
          </div>
          <p className="mb-2 text-sm text-slate-600">
            Recommended:{" "}
            <strong className="capitalize">{report.recommendedAction}</strong>
            {report.confidence != null && (
              <>
                {" · "}
                Confidence: {(report.confidence * 100).toFixed(0)}%
              </>
            )}
            {report.zakatEligibility && (
              <> · Zakat: {report.zakatEligibility}</>
            )}
          </p>
          <p className="mb-3 text-sm text-slate-800">{report.rationale}</p>
          {report.reviewerGuidance && (
            <p className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              <strong>Guidance:</strong> {report.reviewerGuidance}
            </p>
          )}
          {report.flaggedItems.length > 0 && (
            <ul className="list-inside list-disc text-sm text-slate-700">
              {report.flaggedItems.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {failedAgentTypes.length > 0 && canRetryAgents && (
        <Alert variant="warning">
          {failedAgentTypes.length} agent
          {failedAgentTypes.length === 1 ? "" : "s"} failed.{" "}
          <button
            type="button"
            onClick={() => handleRetry(failedAgentTypes)}
            disabled={retryAgents.isPending}
            className="font-medium underline disabled:opacity-50"
          >
            {retryAgents.isPending ? "Retrying…" : "Retry all failed"}
          </button>
        </Alert>
      )}

      <h2 className="mb-3 text-lg font-semibold">Agent Findings</h2>
      <div className="mb-8">
        {findings.length === 0 ? (
          <EmptyState
            icon="document"
            title="No agent findings yet"
            description={
              campaign.status === "submitted"
                ? "Run analysis from the queue to generate agent findings."
                : "Findings will appear here as agents complete their review."
            }
            className="min-h-[180px] py-8"
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {findings.map((f) => (
              <AgentFindingCard
                key={f.id}
                finding={f}
                canRetry={canRetryAgents}
                isRetrying={
                  retryAgents.isPending &&
                  retryAgents.variables?.agents?.includes(f.agentType)
                }
                onRetry={(agentType) => handleRetry([agentType])}
              />
            ))}
          </div>
        )}
      </div>

      {report && (
        <DecisionPanel
          campaignId={campaignId}
          report={report}
          disabled={!canDecide || alreadyDecided}
        />
      )}
    </div>
  );
}
