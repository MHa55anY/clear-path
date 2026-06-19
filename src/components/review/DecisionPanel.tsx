"use client";

import { useState } from "react";
import { ReviewReport, ReviewDecision } from "@/modules/review/review.types";
import { useActions } from "./useActions";
import { Button } from "@/components/shared/Button";
import { cardClassName, inputClassName, labelClassName } from "@/components/shared/formStyles";

export function DecisionPanel({
  campaignId,
  report,
  disabled,
}: {
  campaignId: string;
  report: ReviewReport;
  disabled?: boolean;
}) {
  const [note, setNote] = useState("");
  const [reviewerId, setReviewerId] = useState("reviewer@example.com");
  const { submitDecision } = useActions();

  const handleDecision = (decision: ReviewDecision) => {
    submitDecision.mutate({ campaignId, decision, note, reviewerId });
  };

  if (disabled) {
    return (
      <p className="text-sm text-slate-500">
        Decision already recorded for this campaign.
      </p>
    );
  }

  return (
    <div className={`mx-auto w-full max-w-xl p-4 sm:p-6 ${cardClassName}`}>
      <h3 className="mb-3 text-lg font-medium text-slate-900">Human Decision</h3>
      <p className="mb-4 text-sm text-slate-600">
        AI recommends:{" "}
        <strong className="capitalize">{report.recommendedAction}</strong>
      </p>

      <div className="mb-4 space-y-4">
        <div>
          <label htmlFor="reviewerId" className={labelClassName}>
            Reviewer email
          </label>
          <input
            id="reviewerId"
            type="email"
            value={reviewerId}
            onChange={(e) => setReviewerId(e.target.value)}
            className={inputClassName}
          />
        </div>
        <div>
          <label htmlFor="note" className={labelClassName}>
            Note (optional)
          </label>
          <textarea
            id="note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className={inputClassName}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          variant="success"
          onClick={() => handleDecision("approved")}
          disabled={submitDecision.isPending}
        >
          Approve
        </Button>
        <Button
          variant="warning"
          onClick={() => handleDecision("escalated")}
          disabled={submitDecision.isPending}
        >
          Escalate
        </Button>
        <Button
          variant="danger"
          onClick={() => handleDecision("rejected")}
          disabled={submitDecision.isPending}
        >
          Reject
        </Button>
      </div>
      {submitDecision.isSuccess && (
        <p className="mt-3 text-sm text-green-600">Decision saved.</p>
      )}
    </div>
  );
}
