import Link from 'next/link';
import type { ReactNode } from 'react';

export default function WellnessLayout({ title, subtitle, icon, children }: { title: string; subtitle: string; icon: string; children: ReactNode }) {
  return (
    <div className="min-h-[75vh] bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <Link href="/dashboard" className="mb-6 inline-flex text-sm font-semibold text-blue-600 hover:text-blue-700">← Volver al dashboard</Link>
        <div className="mb-8 rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center gap-4"><span className="text-4xl">{icon}</span><div><h1 className="text-3xl font-bold text-slate-900">{title}</h1><p className="mt-1 text-slate-600">{subtitle}</p></div></div>
        </div>
        {children}
      </div>
    </div>
  );
}

export function LoadingPanel() {
  return <div className="rounded-3xl bg-white p-12 text-center text-slate-600 shadow-sm">Preparando tu información personalizada…</div>;
}

export function ErrorPanel({ message }: { message: string }) {
  return <div className="rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center"><p className="font-semibold text-amber-900">No podemos generar esta sección todavía</p><p className="mt-2 text-amber-800">{message}</p><Link href="/dashboard" className="mt-5 inline-flex rounded-xl bg-amber-900 px-5 py-3 font-semibold text-white">Completar mi perfil</Link></div>;
}
