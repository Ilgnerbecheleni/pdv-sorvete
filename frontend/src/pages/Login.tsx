import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useState } from "react";
import { LoginInput, loginSchema } from "@/schemas";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/stores/auth";

export default function LoginPage() {
  const { register, handleSubmit, formState: { errors } } = useForm<LoginInput>({
    defaultValues: { email: "admin@pdv.com", senha: "123456" },
  });
  const navigate = useNavigate();
  const login = useAuth((s) => s.login);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (values: LoginInput) => {
    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) return;
    setLoading(true);
    try {
      await login(values.email, values.senha);
      toast.success("Bem-vindo!");
      navigate("/dashboard");
    } catch (err: any) {
      toast.error(err.message || "Falha no login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-600 to-brand-700 p-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-brand-700">PDV System</h1>
          <p className="text-sm text-slate-500">Acesse sua conta</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Input label="E-mail" type="email" {...register("email")} error={errors.email?.message} />
          <Input label="Senha" type="password" {...register("senha")} error={errors.senha?.message} />
          <Button type="submit" size="lg" loading={loading}>Entrar</Button>
          <p className="text-center text-xs text-slate-400">admin@pdv.com / 123456</p>
        </form>
      </div>
    </div>
  );
}
