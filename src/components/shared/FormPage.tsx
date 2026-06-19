import { ReactNode } from "react";

interface FormPageProps {
  title: string;
  description?: string;
  children: ReactNode;
  /** Center headings on all breakpoints */
  centeredHeading?: boolean;
}

export function FormPage({
  title,
  description,
  children,
  centeredHeading = true,
}: FormPageProps) {
  const headingAlign = centeredHeading
    ? "text-center sm:text-left"
    : "text-left";

  return (
    <div className="mx-auto w-full max-w-xl px-1 sm:px-0">
      <header className={`mb-8 ${headingAlign}`}>
        <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            {description}
          </p>
        )}
      </header>
      {children}
    </div>
  );
}
