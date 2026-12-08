import React from "react";

type ButtonIntent = "primary" | "secondary" | "danger" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  intent?: ButtonIntent;
  size?: ButtonSize;
  isLoading?: boolean;
}

const intentClasses: Record<ButtonIntent, string> = {
  primary: "bg-blue-600 text-white hover:bg-blue-700 border-blue-600 shadow-sm",
  secondary: "bg-white text-slate-700 border-slate-300 hover:bg-slate-50 shadow-sm",
  danger: "bg-red-600 text-white hover:bg-red-700 border-red-600 shadow-sm",
  ghost: "bg-transparent text-slate-600 hover:bg-slate-100 border-transparent",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs min-h-8",
  md: "px-4 py-2.5 text-sm min-h-10",
  lg: "px-6 py-3 text-base min-h-12",
};

export default function Button({
  children,
  intent = "primary",
  size = "md",
  isLoading = false,
  className = "",
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={[
        "inline-flex items-center justify-center gap-2 font-semibold rounded-xl border transition-colors duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 focus-visible:ring-offset-2",
        "disabled:opacity-60 disabled:cursor-not-allowed",
        intentClasses[intent],
        sizeClasses[size],
        !isDisabled ? "cursor-pointer" : "",
        className,
      ].join(" ")}
      {...props}
    >
      {isLoading ? (
        <>
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" aria-hidden="true" />
          <span>Cargando...</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
