import { cardClassName } from "./formStyles";

interface LoadingStateProps {
  message?: string;
  className?: string;
}

export function LoadingState({
  message = "Loading…",
  className = "",
}: LoadingStateProps) {
  return (
    <div
      className={`flex min-h-[220px] flex-col items-center justify-center px-6 py-12 ${cardClassName} ${className}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div
        className="h-10 w-10 animate-spin rounded-full border-2 border-slate-200 border-t-slate-900"
        aria-hidden
      />
      <p className="mt-4 text-sm font-medium text-slate-600">{message}</p>
    </div>
  );
}
