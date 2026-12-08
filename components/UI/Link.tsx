import NextLink, { LinkProps as NextLinkProps } from 'next/link';

type LinkSize = "sm" | "md" | "lg" | "none";
type LinkVariant = "outline" | "ghost" | "solid";

interface CustomLinkProps extends NextLinkProps {
  children: React.ReactNode;
  size?: LinkSize;
  variant?: LinkVariant;
  rounded?: boolean;
  className?: string;
}

const sizeClasses: Record<LinkSize, string> = {
  sm: "px-3 py-2 text-xs min-h-8",
  md: "px-4 py-2.5 text-sm min-h-10",
  lg: "px-6 py-3 text-base min-h-12",
  none: "",
};

const variantClasses: Record<LinkVariant, string> = {
  outline: "text-slate-700 border border-slate-300 hover:bg-slate-50 bg-white",
  ghost: "bg-transparent text-slate-600 hover:text-blue-700 hover:bg-blue-50 border-transparent",
  solid: "bg-blue-600 text-white hover:bg-blue-700 border-blue-600 shadow-sm",
};

export default function Link({
  href,
  children,
  size = "md",
  variant = "outline",
  rounded = true,
  className = "",
  ...props
}: CustomLinkProps) {
  return (
    <NextLink
      href={href}
      className={[
        "inline-flex items-center justify-center font-semibold transition-colors duration-150 border",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 focus-visible:ring-offset-2",
        sizeClasses[size],
        variantClasses[variant],
        rounded ? "rounded-xl" : "rounded-none",
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </NextLink>
  );
}
