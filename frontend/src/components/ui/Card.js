import { jsx as _jsx } from "react/jsx-runtime";
import clsx from "clsx";
export function Card({ children, className }) {
    return _jsx("div", { className: clsx("rounded-lg border border-slate-200 bg-white shadow-sm", className), children: children });
}
