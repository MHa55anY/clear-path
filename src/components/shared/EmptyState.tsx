import { ReactNode } from "react";
import { cardClassName } from "./formStyles";
import {
  ChartIcon,
  DocumentIcon,
  InboxIcon,
  SearchIcon,
} from "./EmptyStateIcons";

export type EmptyStateIcon = "inbox" | "search" | "chart" | "document";

const icons: Record<
  EmptyStateIcon,
  React.ComponentType<{ className?: string }>
> = {
  inbox: InboxIcon,
  search: SearchIcon,
  chart: ChartIcon,
  document: DocumentIcon,
};

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: EmptyStateIcon;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon = "inbox",
  action,
  className = "",
}: EmptyStateProps) {
  const Icon = icons[icon];

  return (
    <div
      className={`flex min-h-[220px] flex-col items-center justify-center px-6 py-12 text-center ${cardClassName} ${className}`}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {description && (
        <p className="mt-2 max-w-sm text-sm text-slate-500">{description}</p>
      )}
      {action && <div className="mt-6 w-full max-w-xs">{action}</div>}
    </div>
  );
}
