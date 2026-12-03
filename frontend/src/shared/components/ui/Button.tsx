import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/utils";

const VARIANTS = {
  primary: "bg-indigo-600 text-white hover:bg-indigo-700",
  secondary: "border border-slate-300 bg-white hover:bg-slate-100",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof VARIANTS;
};

export function Button({
  variant = "primary",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "rounded-md px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer",
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}
