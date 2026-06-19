"use client";

import { useDataAccess } from "./useDataAccess";
import { PageHeader } from "@/components/shared/PageHeader";
import { LoadingState } from "@/components/shared/LoadingState";
import { EmptyState } from "@/components/shared/EmptyState";
import { Alert } from "@/components/shared/Alert";
import { cardClassName } from "@/components/shared/formStyles";

const evalHeader = {
  title: "Eval Dashboard",
  description: "AI vs human reviewer agreement and override patterns",
};

export function EvalDashboard() {
  const { data, isLoading, error } = useDataAccess();

  if (isLoading) {
    return (
      <div>
        <PageHeader {...evalHeader} />
        <LoadingState message="Loading metrics…" />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <PageHeader {...evalHeader} />
        <Alert variant="error">Failed to load eval metrics. Please try again.</Alert>
      </div>
    );
  }

  if (!data) return null;

  const hasDecisions = data.decisionDistribution.length > 0;
  const hasAnyData = hasDecisions;

  return (
    <div>
      <PageHeader {...evalHeader} />

      <div className="mb-8 grid gap-4 sm:grid-cols-2">
        <div className={`p-6 ${cardClassName}`}>
          <p className="text-sm text-slate-500">AI Agreement Rate</p>
          <p className="text-3xl font-semibold text-slate-900">
            {(data.agreementRate * 100).toFixed(1)}%
          </p>
        </div>
        <div className={`p-6 ${cardClassName}`}>
          <p className="text-sm text-slate-500">Avg Review Time</p>
          <p className="text-3xl font-semibold text-slate-900">
            {data.averageReviewTime.toFixed(1)} min
          </p>
        </div>
      </div>

      {!hasAnyData ? (
        <EmptyState
          icon="chart"
          title="No eval data yet"
          description="Metrics appear after reviewers submit decisions on analyzed campaigns."
        />
      ) : (
        <>
          <h2 className="mb-3 font-medium text-slate-900">
            Decision Distribution
          </h2>
          {hasDecisions ? (
            <div className={`overflow-x-auto ${cardClassName}`}>
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="whitespace-nowrap px-4 py-2 text-left text-xs font-medium text-slate-500">
                      AI Recommended
                    </th>
                    <th className="whitespace-nowrap px-4 py-2 text-left text-xs font-medium text-slate-500">
                      Human Decided
                    </th>
                    <th className="whitespace-nowrap px-4 py-2 text-left text-xs font-medium text-slate-500">
                      Count
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {data.decisionDistribution.map((row, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2 text-sm capitalize">
                        {row.aiRecommended}
                      </td>
                      <td className="px-4 py-2 text-sm capitalize">
                        {row.humanDecided}
                      </td>
                      <td className="px-4 py-2 text-sm">{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon="document"
              title="No decisions recorded yet"
              description="Complete a review from the queue to compare AI recommendations with human decisions."
              className="min-h-[160px] py-8"
            />
          )}
        </>
      )}
    </div>
  );
}
