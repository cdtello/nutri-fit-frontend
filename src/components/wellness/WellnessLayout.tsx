import Link from "next/link";
import type { ReactNode } from "react";

export default function WellnessLayout({ title, subtitle, children }: { title: string; subtitle: string; icon: string; children: ReactNode }) {
  return (
    <div className="premium-shell overflow-x-hidden px-3 py-6 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-6xl">
        <Link href="/dashboard" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-blue-300">
          <ArrowLeftIcon /> Dashboard
        </Link>
        <div className="premium-panel relative mb-6 overflow-hidden rounded-3xl p-5 sm:mb-8 sm:rounded-[2rem] sm:p-8">
          <div className="absolute -right-16 -top-24 size-64 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="relative flex items-start gap-3 sm:items-center sm:gap-5">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-blue-300 shadow-[0_0_32px_rgba(59,130,246,0.12)] sm:size-14"><PulseIcon /></span>
            <div className="min-w-0">
              <p className="premium-eyebrow">NutriFit performance</p>
              <h1 className="mt-2 text-2xl font-black tracking-[-0.03em] text-white sm:text-4xl">{title}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">{subtitle}</p>
            </div>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}

export function LoadingPanel() {
  return <div className="premium-panel rounded-3xl p-12 text-center text-slate-400"><span className="mx-auto block size-8 animate-pulse rounded-full border-2 border-blue-400/20 border-t-blue-400" /><p className="mt-4 font-semibold">Preparando tu información personalizada…</p></div>;
}

export function ErrorPanel({ message }: { message: string }) {
  return <div className="rounded-3xl border border-rose-400/20 bg-rose-500/5 p-8 text-center"><p className="font-bold text-rose-200">No podemos generar esta sección todavía</p><p className="mt-2 text-sm text-slate-400">{message}</p><Link href="/dashboard" className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-500">Completar mi perfil</Link></div>;
}

function ArrowLeftIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 18-6-6 6-6" /></svg>; }
function PulseIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 12h4l2.2-5 4.1 10 2.1-5H21" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
