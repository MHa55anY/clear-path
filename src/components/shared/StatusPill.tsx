import { CampaignStatus } from "@/modules/campaigns/campaigns.types";

const styles: Record<CampaignStatus, string> = {
  submitted: "bg-slate-100 text-slate-700",
  analyzing: "bg-blue-100 text-blue-700",
  pending_review: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  escalated: "bg-orange-100 text-orange-800",
  rejected: "bg-red-100 text-red-800",
};

function AnalyzingSpinner() {
  return (
    <span
      className="h-3 w-3 shrink-0 animate-spin rounded-full border-2 border-blue-200 border-t-blue-800"
      aria-hidden
    />
  );
}

export function StatusPill({
  status,
  hasAgentFailures = false,
}: {
  status: CampaignStatus;
  hasAgentFailures?: boolean;
}) {
  if (hasAgentFailures && status === "pending_review") {
    return (
      <span className="inline-flex rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
        analysis failed
      </span>
    );
  }

  if (status === "analyzing") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${styles.analyzing}`}
        role="status"
        aria-live="polite"
      >
        <AnalyzingSpinner />
        analyzing
      </span>
    );
  }

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}
