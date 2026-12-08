import React, { ComponentType, forwardRef, useId } from "react";
import Text from "./Text";

type InputSize = "sm" | "md" | "lg";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  sizeVariant?: InputSize;
  className?: string;
  LeftIcon?: ComponentType<{ className?: string }>;
  RightIcon?: ComponentType<{ className?: string }>;
}

const sizeClasses: Record<InputSize, string> = {
  sm: "py-2 text-xs min-h-9",
  md: "py-2.5 text-sm min-h-11",
  lg: "py-3 text-base min-h-12",
};

const getPaddingClasses = (size: InputSize, hasLeft: boolean, hasRight: boolean) => {
  const paddings = {
    sm: { left: hasLeft ? "pl-9" : "pl-3", right: hasRight ? "pr-9" : "pr-3" },
    md: { left: hasLeft ? "pl-10" : "pl-3.5", right: hasRight ? "pr-10" : "pr-3.5" },
    lg: { left: hasLeft ? "pl-11" : "pl-4", right: hasRight ? "pr-11" : "pr-4" },
  };
  return `${paddings[size].left} ${paddings[size].right}`;
};

const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  error,
  sizeVariant = "md",
  className = "",
  LeftIcon,
  RightIcon,
  id,
  ...props
}, ref) => {
  const hasLeftIcon = !!LeftIcon;
  const hasRightIcon = !!RightIcon;
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-slate-700 cursor-pointer select-none">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {LeftIcon && (
          <div className="absolute left-3 text-slate-400 pointer-events-none">
            <LeftIcon className={`${sizeVariant === "sm" ? "w-4 h-4" : "w-5 h-5"}`} />
          </div>
        )}
        <input
          {...props}
          ref={ref}
          id={inputId}
          aria-invalid={!!error || undefined}
          className={[
            "w-full bg-white border rounded-xl transition-colors text-slate-900 placeholder:text-slate-400",
            "focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500",
            "disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed",
            sizeClasses[sizeVariant],
            getPaddingClasses(sizeVariant, hasLeftIcon, hasRightIcon),
            error ? "border-red-400 focus:border-red-500 focus:ring-red-500/15" : "border-slate-300",
            className,
          ].join(" ")}
        />
        {RightIcon && (
          <div className="absolute right-3 text-slate-400 pointer-events-none">
            <RightIcon className={`${sizeVariant === "sm" ? "w-4 h-4" : "w-5 h-5"}`} />
          </div>
        )}
      </div>
      {error && (
        <Text variant="xs" className="text-red-600 font-medium" >
          {error}
        </Text>
      )}
    </div>
  );
});

Input.displayName = "Input";
export default Input;
