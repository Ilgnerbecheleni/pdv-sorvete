import { jsx as _jsx } from "react/jsx-runtime";
import clsx from "clsx";
import { forwardRef } from "react";
const variants = {
    primary: "bg-brand-600 hover:bg-brand-700 text-white shadow-sm",
    secondary: "bg-slate-200 hover:bg-slate-300 text-slate-900",
    danger: "bg-red-600 hover:bg-red-700 text-white",
    ghost: "bg-transparent hover:bg-slate-100 text-slate-700",
    success: "bg-emerald-600 hover:bg-emerald-700 text-white",
};
const sizes = {
    sm: "h-8 px-3 text-sm",
    md: "h-10 px-4 text-sm",
    lg: "h-12 px-6 text-base",
    xl: "h-14 px-8 text-lg font-semibold",
};
export const Button = forwardRef(({ variant = "primary", size = "md", loading, className, children, disabled, ...rest }, ref) => (_jsx("button", { ref: ref, disabled: disabled || loading, className: clsx("inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-brand-500/40", variants[variant], sizes[size], className), ...rest, children: loading ? "Carregando..." : children })));
Button.displayName = "Button";
