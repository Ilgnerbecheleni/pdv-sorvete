import clsx from "clsx";
import { InputHTMLAttributes, forwardRef } from "react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, Props>(({ label, error, className, ...rest }, ref) => (
  <div className="flex flex-col gap-1">
    {label && <label className="text-sm font-medium text-slate-700">{label}</label>}
    <input
      ref={ref}
      className={clsx(
        "h-10 rounded-md border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30",
        error && "border-red-500 focus:border-red-500 focus:ring-red-500/30",
        className
      )}
      {...rest}
    />
    {error && <span className="text-xs text-red-600">{error}</span>}
  </div>
));
Input.displayName = "Input";
