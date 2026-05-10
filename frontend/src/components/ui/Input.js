import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import clsx from "clsx";
import { forwardRef } from "react";
export const Input = forwardRef(({ label, error, className, ...rest }, ref) => (_jsxs("div", { className: "flex flex-col gap-1", children: [label && _jsx("label", { className: "text-sm font-medium text-slate-700", children: label }), _jsx("input", { ref: ref, className: clsx("h-10 rounded-md border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30", error && "border-red-500 focus:border-red-500 focus:ring-red-500/30", className), ...rest }), error && _jsx("span", { className: "text-xs text-red-600", children: error })] })));
Input.displayName = "Input";
