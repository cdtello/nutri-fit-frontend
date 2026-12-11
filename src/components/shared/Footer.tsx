import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-[#050810] text-slate-400">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-md"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-300"><svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 13h4l2-6 4 11 2-5h4" strokeLinecap="round" strokeLinejoin="round" /></svg></span><div><p className="font-black tracking-tight text-white">NutriFit</p><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-blue-400">Performance system</p></div></div><p className="mt-4 text-sm leading-relaxed">Nutrición, entrenamiento y progreso integrados en una experiencia personal y medible.</p></div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-bold"><Link href="/dashboard" className="hover:text-white">Dashboard</Link><Link href="/nutrition" className="hover:text-white">Nutrición</Link><Link href="/training" className="hover:text-white">Entrenamiento</Link><Link href="/progress" className="hover:text-white">Progreso</Link></div>
      </div>
      <div className="border-t border-white/[0.05] px-6 py-5 text-center text-[11px] text-slate-600">© {new Date().getFullYear()} NutriFit. Diseñado para progresar.</div>
    </footer>
  );
}
