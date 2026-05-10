import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useState } from "react";
import { loginSchema } from "@/schemas";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/stores/auth";
export default function LoginPage() {
    const { register, handleSubmit, formState: { errors } } = useForm({
        defaultValues: { email: "admin@pdv.com", senha: "123456" },
    });
    const navigate = useNavigate();
    const login = useAuth((s) => s.login);
    const [loading, setLoading] = useState(false);
    const onSubmit = async (values) => {
        const parsed = loginSchema.safeParse(values);
        if (!parsed.success)
            return;
        setLoading(true);
        try {
            await login(values.email, values.senha);
            toast.success("Bem-vindo!");
            navigate("/dashboard");
        }
        catch (err) {
            toast.error(err.message || "Falha no login");
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-600 to-brand-700 p-4", children: _jsxs("div", { className: "w-full max-w-sm rounded-xl bg-white p-8 shadow-2xl", children: [_jsxs("div", { className: "mb-6 text-center", children: [_jsx("h1", { className: "text-2xl font-bold text-brand-700", children: "PDV System" }), _jsx("p", { className: "text-sm text-slate-500", children: "Acesse sua conta" })] }), _jsxs("form", { onSubmit: handleSubmit(onSubmit), className: "flex flex-col gap-4", children: [_jsx(Input, { label: "E-mail", type: "email", ...register("email"), error: errors.email?.message }), _jsx(Input, { label: "Senha", type: "password", ...register("senha"), error: errors.senha?.message }), _jsx(Button, { type: "submit", size: "lg", loading: loading, children: "Entrar" }), _jsx("p", { className: "text-center text-xs text-slate-400", children: "admin@pdv.com / 123456" })] })] }) }));
}
