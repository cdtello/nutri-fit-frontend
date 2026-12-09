'use client';

import { FormEvent, useState } from 'react';
import AuthCard from '../../components/auth/AuthCard';
import { login } from '../../modules/auth/authService';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    try {
      setLoading(true);
      setError('');
      const user = await login({ email, password });
      window.location.assign(user.role === 'Admin' ? '/admin/users' : '/dashboard');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'No fue posible iniciar sesión');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title="Bienvenido de nuevo" subtitle="Ingresa para continuar con tu progreso" footer={{ text: '¿Aún no tienes cuenta?', label: 'Regístrate', href: '/register' }}>
      <form className="space-y-5" onSubmit={submit}>
        <label className="block text-sm font-medium text-slate-700">Correo electrónico<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label>
        <label className="block text-sm font-medium text-slate-700">Contraseña<input required type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label>
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button disabled={loading} className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{loading ? 'Ingresando…' : 'Iniciar sesión'}</button>
      </form>
    </AuthCard>
  );
}
