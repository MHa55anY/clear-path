type AlertVariant = "error" | "info" | "success" | "warning";

const variants: Record<AlertVariant, string> = {
  error: "border-red-200 bg-red-50 text-red-800",
  info: "border-blue-200 bg-blue-50 text-blue-800",
  success: "border-green-200 bg-green-50 text-green-800",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
};

export function Alert({
  variant = "error",
  children,
}: {
  variant?: AlertVariant;
  children: React.ReactNode;
}) {
  return (
    <p
      className={`mb-4 rounded-lg border p-3 text-sm ${variants[variant]}`}
      role="alert"
    >
      {children}
    </p>
  );
}
