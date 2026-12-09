'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser, updateProfile } from '../../modules/auth/authService';
import type { AuthUser, ProfileRequest } from '../../modules/auth/types';

const goals: Record<string, string> = {
  lose_weight: 'Bajar grasa',
  gain_muscle: 'Ganar músculo',
  maintain: 'Mantener mi peso',
  wellness: 'Mejorar mi bienestar',
};

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState<ProfileRequest>({});

  useEffect(() => {
    getCurrentUser()
      .then((current) => {
        setUser(current);
        setForm({
          name: current.name,
          phone: current.phone ?? '',
          location: current.location ?? '',
          fitnessGoal: current.fitnessGoal ?? '',
          activityLevel: current.activityLevel ?? '',
          age: current.age,
          heightCm: current.heightCm,
          weightKg: current.weightKg,
        });
      })
      .catch(() => router.replace('/login'))
      .finally(() => setLoading(false));
  }, [router]);

  async function save(event: FormEvent) {
    event.preventDefault();
    try {
      setSaving(true);
      const clean = Object.fromEntries(Object.entries(form).filter(([, value]) => value !== '' && value !== undefined));
      const updated = await updateProfile(clean);
      setUser(updated);
      setMessage('Tu perfil se guardó correctamente.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No fue posible guardar el perfil');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="min-h-[70vh] p-16 text-center text-slate-600">Cargando tu espacio…</div>;
  if (!user) return null;

  const profileComplete = Boolean(user.fitnessGoal && user.activityLevel && user.age && user.heightCm && user.weightKg);

  return (
    <div className="min-h-[75vh] bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 rounded-3xl bg-gradient-to-r from-blue-600 to-emerald-500 p-8 text-white shadow-lg">
          <p className="text-blue-100">Tu espacio personal</p>
          <h1 className="mt-1 text-4xl font-bold">Hola, {user.name.split(' ')[0]} 👋</h1>
          <p className="mt-3 max-w-xl text-blue-50">Completa tus datos para que NutriFit pueda adaptar las recomendaciones a tus objetivos.</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.4fr_0.8fr]">
          <form onSubmit={save} className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div><h2 className="text-2xl font-bold text-slate-900">Mi perfil de bienestar</h2><p className="text-sm text-slate-500">Esta información es privada y pertenece a tu cuenta.</p></div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${profileComplete ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{profileComplete ? 'Completo' : 'Pendiente'}</span>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <Input label="Nombre" value={form.name} onChange={(value) => setForm({ ...form, name: value })} />
              <Input label="Teléfono" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
              <Input label="Ciudad" value={form.location} onChange={(value) => setForm({ ...form, location: value })} />
              <Input label="Edad" type="number" value={form.age} onChange={(value) => setForm({ ...form, age: Number(value) })} />
              <Input label="Estatura (cm)" type="number" value={form.heightCm} onChange={(value) => setForm({ ...form, heightCm: Number(value) })} />
              <Input label="Peso actual (kg)" type="number" value={form.weightKg} onChange={(value) => setForm({ ...form, weightKg: Number(value) })} />
              <Select label="Objetivo principal" value={form.fitnessGoal} onChange={(fitnessGoal) => setForm({ ...form, fitnessGoal })} options={goals} />
              <Select label="Nivel de actividad" value={form.activityLevel} onChange={(activityLevel) => setForm({ ...form, activityLevel })} options={{ sedentary: 'Sedentario', light: 'Ligero', moderate: 'Moderado', active: 'Activo', very_active: 'Muy activo' }} />
            </div>
            {message && <p className="mt-5 rounded-xl bg-blue-50 p-3 text-sm text-blue-700">{message}</p>}
            <button disabled={saving} className="mt-6 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{saving ? 'Guardando…' : 'Guardar mi perfil'}</button>
          </form>

          <aside className="space-y-5">
            <Card href="/nutrition" icon="🍎" title="Plan nutricional" text={profileComplete ? 'Consulta tus calorías, macros y comidas sugeridas.' : 'Completa tu perfil para comenzar.'} />
            <Card href="/training" icon="💪" title="Entrenamiento" text="Consulta tu rutina semanal y ejercicios recomendados." />
            <Card href="/progress" icon="📈" title="Progreso" text="Registra medidas y revisa tu evolución semana a semana." />
            {user.role === 'Admin' && <button onClick={() => router.push('/admin/users')} className="w-full rounded-2xl bg-slate-900 p-4 font-semibold text-white hover:bg-slate-800">Abrir administración de usuarios</button>}
          </aside>
        </div>
      </div>
    </div>
  );
}

function Input({ label, value, onChange, type = 'text' }: { label: string; value: string | number | undefined; onChange: (value: string) => void; type?: string }) {
  return <label className="text-sm font-medium text-slate-700">{label}<input type={type} value={value ?? ''} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label>;
}

function Select({ label, value, onChange, options }: { label: string; value?: string; onChange: (value: string) => void; options: Record<string, string> }) {
  return <label className="text-sm font-medium text-slate-700">{label}<select value={value ?? ''} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900"><option value="">Selecciona una opción</option>{Object.entries(options).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select></label>;
}

function Card({ href, icon, title, text }: { href: string; icon: string; title: string; text: string }) {
  return <Link href={href} className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"><div className="text-2xl">{icon}</div><h3 className="mt-3 font-bold text-slate-900">{title}</h3><p className="mt-1 text-sm text-slate-600">{text}</p><span className="mt-4 inline-flex text-sm font-semibold text-blue-600">Abrir sección →</span></Link>;
}
