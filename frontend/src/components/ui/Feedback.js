import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Loader2 } from "lucide-react";
export function Loading({ label = "Carregando..." }) {
    return (_jsxs("div", { className: "flex items-center justify-center gap-2 py-10 text-slate-500", children: [_jsx(Loader2, { className: "animate-spin", size: 18 }), _jsx("span", { className: "text-sm", children: label })] }));
}
export function EmptyState({ title, description }) {
    return (_jsxs("div", { className: "flex flex-col items-center justify-center gap-1 py-12 text-center text-slate-500", children: [_jsx("p", { className: "text-sm font-medium", children: title }), description && _jsx("p", { className: "text-xs", children: description })] }));
}
