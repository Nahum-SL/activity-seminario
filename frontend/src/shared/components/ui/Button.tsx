import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

const VARIANTS = {
  primary: "bg-indigo-600 text-white hover:bg-indigo-700",
  secondary: "border border-slate-300 bg-white hover:bg-slate-100",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof VARIANTS;
  tooltip?: ReactNode;
};

export function Button({
  variant = "primary",
  type = "button",
  className,
  tooltip,
  disabled,
  ...props
}: ButtonProps) {
  const button = (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        "cursor-pointer rounded-md px-4 py-2 text-sm font-medium",
        "disabled:cursor-not-allowed disabled:opacity-50",
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );

  if (!disabled || !tooltip) return button;

  return (
    <span className="group relative inline-flex">
      {button}

      <span
        role="tooltip"
        className={cn(
          "pointer-events-none absolute bottom-full left-1/2 z-50 mb-2",
          "-translate-x-1/2 whitespace-nowrap rounded-md",
          "bg-slate-900 px-3 py-2 text-xs text-white shadow-lg",
          "opacity-0 transition-opacity duration-200",
          "group-hover:opacity-100",
          "group-focus-within:opacity-100",
        )}
      >
        {tooltip}
      </span>
    </span>
  );
}