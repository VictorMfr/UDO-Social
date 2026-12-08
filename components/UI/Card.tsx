import React from "react";

type CardVariant = "flat" | "elevated" | "glass" | "outline";
type CardPadding = "none" | "sm" | "md" | "lg";

interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  padding?: CardPadding;
  className?: string;
  onClick?: () => void;
}

const variantClasses: Record<CardVariant, string> = {
  flat: "bg-white border border-slate-200",
  elevated: "bg-white border border-slate-200 shadow-sm",
  glass: "bg-white/85 backdrop-blur border border-white/60 shadow-sm",
  outline: "bg-slate-50/60 border border-dashed border-slate-300",
};

const paddingClasses: Record<CardPadding, string> = {
  none: "p-0",
  sm: "p-3",
  md: "p-5",
  lg: "p-6 md:p-8",
};

export default function Card({
  children,
  variant = "elevated",
  padding = "md",
  className = "",
  onClick,
}: CardProps) {
  const isClickable = !!onClick;
  return (
    <div
      onClick={onClick}
      className={[
        "rounded-2xl",
        variantClasses[variant],
        paddingClasses[padding],
        isClickable ? "cursor-pointer transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40" : "",
        className,
      ].join(" ")}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
    >
      {children}
    </div>
  );
}
