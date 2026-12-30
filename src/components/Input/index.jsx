import React from "react";
import { AlertCircle } from "lucide-react";
import { getInputFieldClasses, INPUT_ERROR_CLASSES, INPUT_LEFT_ICON_CLASSES } from "./styles";

/**
 * Shared labeled form input primitive with optional icon, right slot, and inline validation error.
 */
export default function Input({
  id,
  label,
  error = null,
  leftIcon: LeftIcon = null,
  rightElement = null,
  labelClassName = "text-primary font-medium block",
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
        {LeftIcon && <LeftIcon className={INPUT_LEFT_ICON_CLASSES} />}
        <input
          id={id}
          ref={ref}
          className={getInputFieldClasses({
            hasLeftIcon: Boolean(LeftIcon),
            hasRightElement: Boolean(rightElement),
            hasError: Boolean(error),
            className,
          })}
          {...props}
        />
        {rightElement}
      </div>
      {error && (
        <p className={INPUT_ERROR_CLASSES}>
          <AlertCircle className="w-3 h-3 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
