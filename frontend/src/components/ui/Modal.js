import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { X } from "lucide-react";
import { useEffect } from "react";
const sizes = { sm: "max-w-sm", md: "max-w-md", lg: "max-w-2xl", xl: "max-w-4xl" };
export function Modal({ open, onClose, title, children, size = "md" }) {
    useEffect(() => {
        const onEsc = (e) => e.key === "Escape" && onClose();
        if (open)
            document.addEventListener("keydown", onEsc);
        return () => document.removeEventListener("keydown", onEsc);
    }, [open, onClose]);
    if (!open)
        return null;
    return (_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4", onClick: onClose, children: _jsxs("div", { className: `w-full ${sizes[size]} rounded-lg bg-white shadow-xl`, onClick: (e) => e.stopPropagation(), children: [_jsxs("div", { className: "flex items-center justify-between border-b px-5 py-3", children: [_jsx("h3", { className: "text-base font-semibold", children: title }), _jsx("button", { onClick: onClose, className: "text-slate-500 hover:text-slate-900", children: _jsx(X, { size: 18 }) })] }), _jsx("div", { className: "p-5", children: children })] }) }));
}
