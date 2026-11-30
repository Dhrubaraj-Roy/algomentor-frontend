import React from "react";
import { AlertCircle } from "lucide-react";

/**
 * Shared labeled form input primitive with optional icon, right slot, and inline validation error.
 */
export default function Input({
  id,
  label,
  error = null,
  leftIcon: LeftIcon = null,
  rightElement = null,
  labelClassName = "text-gray-300 font-medium block",
  className = "",
  containerClassName = "space-y-1",
  ref,
  ...props
}) {
  return (
    <div className={containerClassName}>
      {label && (
        <label htmlFor={id} className={labelClassName}>
          {label}
        </label>
      )}
      <div className="relative">
        {LeftIcon && (
          <LeftIcon className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
        )}
        <input
          id={id}
          ref={ref}
          className={`w-full h-9 ${LeftIcon ? "pl-9" : "px-3"} ${
            rightElement ? "pr-9" : LeftIcon ? "pr-3" : ""
          } bg-panel-subtle border rounded-md text-white placeholder:text-gray-500 focus:outline-none transition-colors ${
            error ? "border-rose-500 focus:border-rose-500" : "border-border focus:border-brand"
          } ${className}`}
          {...props}
        />
        {rightElement}
      </div>
      {error && (
        <p className="text-[11px] text-hard flex items-center gap-1 mt-0.5">
          <AlertCircle className="w-3 h-3 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
