import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Modal } from "./Modal";
import { Button } from "./Button";
export function ConfirmDialog({ open, title = "Confirmar ação", message, confirmLabel = "Confirmar", cancelLabel = "Cancelar", variant = "danger", onConfirm, onClose, }) {
    return (_jsxs(Modal, { open: open, onClose: onClose, title: title, size: "sm", children: [_jsx("p", { className: "text-sm text-slate-700", children: message }), _jsxs("div", { className: "mt-5 flex justify-end gap-2", children: [_jsx(Button, { variant: "secondary", onClick: onClose, children: cancelLabel }), _jsx(Button, { variant: variant, onClick: () => { onConfirm(); onClose(); }, children: confirmLabel })] })] }));
}
