'use client';

import { FormEvent, useState } from 'react';
import AuthCard from '../../components/auth/AuthCard';
import { PremiumButton, PremiumNotice } from '../../components/ui';
import { register } from '../../modules/auth/authService';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (form.password !== form.confirm) {
      setError('Las contraseñas no coinciden');
      return;
    }
    try {
      setLoading(true);
      setError('');
      await register({ name: form.name, email: form.email, password: form.password });
      window.location.assign('/dashboard');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'No fue posible crear la cuenta');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title="Crea tu cuenta" subtitle="Empieza a construir un plan pensado para ti" footer={{ text: '¿Ya tienes cuenta?', label: 'Inicia sesión', href: '/login' }}>
      <form className="space-y-5" onSubmit={submit}>
        <Field label="Nombre completo" type="text" value={form.name} onChange={(name) => setForm({ ...form, name })} />
        <Field label="Correo electrónico" type="email" value={form.email} onChange={(email) => setForm({ ...form, email })} />
        <Field label="Contraseña" type="password" value={form.password} onChange={(password) => setForm({ ...form, password })} hint="Mínimo 8 caracteres, con mayúscula, minúscula y número." />
        <Field label="Confirmar contraseña" type="password" value={form.confirm} onChange={(confirm) => setForm({ ...form, confirm })} />
        {error && <PremiumNotice tone="danger">{error}</PremiumNotice>}
        <PremiumButton disabled={loading} className="w-full">
          {loading ? 'Creando cuenta…' : 'Crear cuenta'}
        </PremiumButton>
      </form>
    </AuthCard>
  );
}

function Field({ label, type, value, onChange, hint }: { label: string; type: string; value: string; onChange: (value: string) => void; hint?: string }) {
  return <label className="block text-sm font-medium text-slate-700">{label}<input required type={type} value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />{hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}</label>;
}
