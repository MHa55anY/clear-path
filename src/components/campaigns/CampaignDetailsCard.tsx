import { Campaign } from "@/modules/campaigns/campaigns.types";
import { cardClassName } from "@/components/shared/formStyles";

function formatDate(value: Date | string): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return d.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function CampaignDetailsCard({ campaign }: { campaign: Campaign }) {
  return (
    <div className={`p-4 sm:p-6 ${cardClassName} bg-slate-50`}>
      <h2 className="mb-4 text-sm font-medium text-slate-700">
        Submission details
      </h2>

      <dl className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Description
          </dt>
          <dd className="mt-1 whitespace-pre-wrap text-sm text-slate-800">
            {campaign.description}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Goal
          </dt>
          <dd className="mt-1 text-sm text-slate-800">
            {campaign.goalAmount.toLocaleString()} {campaign.currency}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Category
          </dt>
          <dd className="mt-1 text-sm text-slate-800">{campaign.category}</dd>
        </div>

        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Country
          </dt>
          <dd className="mt-1 text-sm text-slate-800">{campaign.country}</dd>
        </div>

        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Beneficiary
          </dt>
          <dd className="mt-1 text-sm text-slate-800">
            {campaign.beneficiary ?? "—"}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Creator
          </dt>
          <dd className="mt-1 text-sm text-slate-800">{campaign.creatorName}</dd>
        </div>

        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Creator email
          </dt>
          <dd className="mt-1 text-sm text-slate-800">
            <a
              href={`mailto:${campaign.creatorEmail}`}
              className="text-slate-900 underline hover:no-underline"
            >
              {campaign.creatorEmail}
            </a>
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Organization
          </dt>
          <dd className="mt-1 text-sm text-slate-800">
            {campaign.organization ?? "—"}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Submitted
          </dt>
          <dd className="mt-1 text-sm text-slate-800">
            {formatDate(campaign.submittedAt)}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Last updated
          </dt>
          <dd className="mt-1 text-sm text-slate-800">
            {formatDate(campaign.updatedAt)}
          </dd>
        </div>

        {campaign.urls.length > 0 && (
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              URLs
            </dt>
            <dd className="mt-1 space-y-1">
              {campaign.urls.map((url) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block truncate text-sm text-slate-900 underline hover:no-underline"
                >
                  {url}
                </a>
              ))}
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}
