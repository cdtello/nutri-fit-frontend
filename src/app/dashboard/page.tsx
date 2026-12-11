'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser, updateProfile } from '../../modules/auth/authService';
import type { AuthUser, ProfileRequest } from '../../modules/auth/types';
import { PremiumBadge, PremiumButton, PremiumCard, PremiumIcon, PremiumNotice } from '../../components/ui';
import type { PremiumIconName } from '../../components/ui';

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
    <div className="premium-shell min-h-[75vh] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-6xl">
        <PremiumCard className="relative mb-8 overflow-hidden p-7 text-white sm:p-9">
          <div className="absolute -right-20 -top-28 size-72 rounded-full bg-blue-500/15 blur-3xl" />
          <div className="relative">
            <p className="premium-eyebrow">Tu espacio personal</p>
            <h1 className="mt-3 text-3xl font-black tracking-[-0.04em] sm:text-5xl">Hola, {user.name.split(' ')[0]}</h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">Completa tus datos para que NutriFit adapte cada recomendación a tu cuerpo, objetivo y ritmo.</p>
          </div>
        </PremiumCard>

        <div className="grid gap-8 lg:grid-cols-[1.4fr_0.8fr]">
          <form onSubmit={save} className="premium-card p-5 sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <div><h2 className="text-2xl font-bold text-slate-900">Mi perfil de bienestar</h2><p className="text-sm text-slate-500">Esta información es privada y pertenece a tu cuenta.</p></div>
              <PremiumBadge tone={profileComplete ? 'success' : 'warning'}>{profileComplete ? 'Completo' : 'Pendiente'}</PremiumBadge>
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
            {message && <PremiumNotice tone="info" className="mt-5">{message}</PremiumNotice>}
            <PremiumButton disabled={saving} icon="save" className="mt-6 w-full sm:w-auto">{saving ? 'Guardando…' : 'Guardar mi perfil'}</PremiumButton>
          </form>

          <aside className="space-y-5">
            <Card href="/nutrition" icon="apple" title="Plan nutricional" text={profileComplete ? 'Consulta tus calorías, macros y comidas sugeridas.' : 'Completa tu perfil para comenzar.'} />
            <Card href="/training" icon="dumbbell" title="Entrenamiento" text="Consulta tu rutina semanal y ejercicios recomendados." />
            <Card href="/progress" icon="chart" title="Progreso" text="Registra medidas y revisa tu evolución semana a semana." />
            {user.role === 'Admin' && <PremiumButton onClick={() => router.push('/admin/users')} variant="secondary" className="w-full">Abrir administración de usuarios</PremiumButton>}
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

function Card({ href, icon, title, text }: { href: string; icon: PremiumIconName; title: string; text: string }) {
  return <Link href={href} className="premium-panel group block rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-blue-400/30"><div className="grid size-10 place-items-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-300"><PremiumIcon name={icon} className="size-5" /></div><h3 className="mt-4 font-black text-white">{title}</h3><p className="mt-1 text-sm leading-relaxed text-slate-400">{text}</p><span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-blue-300">Abrir sección <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span></span></Link>;
}
