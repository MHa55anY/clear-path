"use client";

import { AgentFinding } from "@/modules/review/review.types";
import { AgentConcernBadge } from "./AgentConcernBadge";

const agentLabels: Record<string, string> = {
  web_research: "Web Research",
  sanctions: "Sanctions Screening",
  policy_rag: "Policy & Zakat",
  claim_analysis: "Claim Analysis",
};

interface AgentFindingCardProps {
  finding: AgentFinding;
  onRetry?: (agentType: AgentFinding["agentType"]) => void;
  isRetrying?: boolean;
  canRetry?: boolean;
}

export function AgentFindingCard({
  finding,
  onRetry,
  isRetrying = false,
  canRetry = false,
}: AgentFindingCardProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-medium text-slate-900">
          {agentLabels[finding.agentType] ?? finding.agentType}
        </h3>
        <AgentConcernBadge finding={finding} />
      </div>
      <p className="mb-2 text-xs text-slate-500 capitalize">
        Status: {finding.status}
        {finding.confidence != null &&
          ` · Confidence: ${(finding.confidence * 100).toFixed(0)}%`}
      </p>
      {finding.error && (
        <p className="mb-2 text-sm text-red-600">{finding.error}</p>
      )}
      {canRetry && finding.status === "failed" && onRetry && (
        <button
          type="button"
          onClick={() => onRetry(finding.agentType)}
          disabled={isRetrying}
          className="mb-2 text-sm font-medium text-slate-800 underline hover:text-slate-950 disabled:opacity-50"
        >
          {isRetrying ? "Retrying…" : "Retry"}
        </button>
      )}
      {finding.flaggedItems.length > 0 && (
        <ul className="mb-2 list-inside list-disc text-sm text-amber-800">
          {finding.flaggedItems.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      )}
      {finding.findings && (
        <pre className="max-h-48 overflow-auto rounded bg-slate-50 p-2 text-xs text-slate-700">
          {JSON.stringify(finding.findings, null, 2)}
        </pre>
      )}
    </div>
  );
}
