import { jsx as _jsx } from "react/jsx-runtime";
import clsx from "clsx";
const tones = {
    neutral: "bg-slate-100 text-slate-700",
    success: "bg-emerald-100 text-emerald-700",
    warning: "bg-amber-100 text-amber-700",
    danger: "bg-red-100 text-red-700",
    info: "bg-sky-100 text-sky-700",
};
export function Badge({ tone = "neutral", children, className }) {
    return _jsx("span", { className: clsx("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", tones[tone], className), children: children });
}
