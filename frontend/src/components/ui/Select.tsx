import clsx from "clsx";
import { SelectHTMLAttributes, forwardRef } from "react";

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, Props>(({ label, error, className, children, ...rest }, ref) => (
  <div className="flex flex-col gap-1">
    {label && <label className="text-sm font-medium text-slate-700">{label}</label>}
    <select
      ref={ref}
      className={clsx(
        "h-10 rounded-md border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30",
        error && "border-red-500",
        className
      )}
      {...rest}
    >
      {children}
    </select>
    {error && <span className="text-xs text-red-600">{error}</span>}
  </div>
));
Select.displayName = "Select";
