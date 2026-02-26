import { type ButtonHTMLAttributes, type ReactNode } from "react";
import { clsx } from "clsx";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  children,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-150",
        "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface-900",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        {
          "bg-indigo-600 text-white hover:bg-indigo-500 focus:ring-indigo-500 active:bg-indigo-700 shadow-lg shadow-indigo-500/20":
            variant === "primary",
          "bg-surface-700 text-surface-200 hover:bg-surface-600 focus:ring-surface-500 border border-surface-600":
            variant === "secondary",
          "text-surface-300 hover:text-surface-100 hover:bg-surface-800 focus:ring-surface-500":
            variant === "ghost",
        },
        {
          "text-xs px-3 h-8": size === "sm",
          "text-sm px-4 h-10": size === "md",
          "text-base px-6 h-12": size === "lg",
        },
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}