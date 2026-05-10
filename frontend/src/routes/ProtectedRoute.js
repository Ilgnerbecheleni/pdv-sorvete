import { jsx as _jsx } from "react/jsx-runtime";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/stores/auth";
export function ProtectedRoute() {
    const token = useAuth((s) => s.token);
    if (!token)
        return _jsx(Navigate, { to: "/login", replace: true });
    return _jsx(Outlet, {});
}
