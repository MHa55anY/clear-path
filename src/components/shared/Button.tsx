import { ButtonHTMLAttributes, ReactNode } from "react";
import { btnPrimaryClassName, btnSecondaryClassName } from "./formStyles";

type ButtonVariant = "primary" | "secondary" | "success" | "warning" | "danger";

const variantClasses: Record<ButtonVariant, string> = {
  primary: btnPrimaryClassName,
  secondary: btnSecondaryClassName,
  success:
    "inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50",
  warning:
    "inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-amber-600 disabled:opacity-50",
  danger:
    "inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  fullWidth = false,
  className = "",
  children,
  ...props
}: ButtonProps) {
  const width = fullWidth ? "w-full" : "";
  return (
    <button
      className={`${variantClasses[variant]} ${width} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
