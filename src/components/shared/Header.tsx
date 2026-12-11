"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getCurrentUser, logout } from "../../modules/auth/authService";
import type { AuthUser } from "../../modules/auth/types";

type IconName = "home" | "dashboard" | "nutrition" | "training" | "progress" | "users";

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigationLinks: Array<{ href: string; label: string; icon: IconName }> = [
    { href: "/", label: "Inicio", icon: "home" },
    { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
    ...(user ? [
      { href: "/nutrition", label: "Nutrición", icon: "nutrition" as const },
      { href: "/training", label: "Entrenamiento", icon: "training" as const },
      { href: "/progress", label: "Progreso", icon: "progress" as const },
    ] : []),
    ...(user?.role === "Admin" ? [{ href: "/admin/users", label: "Usuarios", icon: "users" as const }] : []),
  ];

  useEffect(() => { getCurrentUser().then(setUser).catch(() => setUser(null)); }, []);
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  async function signOut() {
    await logout();
    setUser(null);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#070b14]/90 backdrop-blur-xl">
      <nav className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="group flex items-center gap-3" aria-label="NutriFit, inicio">
            <BrandMark />
            <div>
              <p className="text-base font-black tracking-[-0.03em] text-white sm:text-lg">NutriFit</p>
              <p className="hidden text-[9px] font-bold uppercase tracking-[0.2em] text-blue-400 sm:block">Performance system</p>
            </div>
          </Link>

          <div className="hidden items-center gap-1 rounded-2xl border border-white/[0.07] bg-white/[0.035] p-1 md:flex">
            {navigationLinks.map((link) => {
              const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return <Link key={link.href} href={link.href} aria-current={active ? "page" : undefined} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition ${active ? "bg-blue-500/15 text-blue-200 shadow-[inset_0_0_0_1px_rgba(96,165,250,0.16)]" : "text-slate-400 hover:bg-white/[0.05] hover:text-white"}`}><NavIcon name={link.icon} />{link.label}</Link>;
            })}
          </div>

          <div className="flex items-center gap-2">
            {user ? <>
              <div className="hidden text-right lg:block"><p className="text-xs font-bold text-slate-200">{user.name}</p><p className="text-[10px] uppercase tracking-wide text-slate-500">{user.role}</p></div>
              <span className="grid size-9 place-items-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-xs font-black text-blue-200">{initials(user.name)}</span>
              <button onClick={signOut} className="hidden rounded-xl px-3 py-2 text-xs font-bold text-slate-400 hover:bg-rose-500/10 hover:text-rose-300 md:block">Salir</button>
            </> : <div className="hidden items-center gap-2 md:flex"><Link href="/login" className="rounded-xl px-4 py-2 text-sm font-bold text-slate-300 hover:bg-white/5">Ingresar</Link><Link href="/register" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-black text-white shadow-lg shadow-blue-950/30 hover:bg-blue-500">Crear cuenta</Link></div>}
            <button type="button" aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"} aria-expanded={mobileOpen} aria-controls="mobile-navigation" onClick={() => setMobileOpen((current) => !current)} className="grid size-10 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-slate-300 md:hidden"><MenuIcon open={mobileOpen} /></button>
          </div>
        </div>

        {mobileOpen && <div id="mobile-navigation" className="mt-3 rounded-2xl border border-white/[0.08] bg-[#101722] p-2 shadow-2xl md:hidden">
          <div className="grid gap-1">{navigationLinks.map((link) => { const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href); return <Link key={link.href} href={link.href} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold ${active ? "bg-blue-500/15 text-blue-200" : "text-slate-400"}`}><NavIcon name={link.icon} />{link.label}</Link>; })}</div>
          <div className="mt-2 border-t border-white/[0.07] pt-2">{user ? <button onClick={signOut} className="w-full rounded-xl px-4 py-3 text-left text-sm font-bold text-rose-300 hover:bg-rose-500/10">Salir de la cuenta</button> : <div className="grid grid-cols-2 gap-2"><Link href="/login" className="rounded-xl border border-white/10 px-4 py-3 text-center text-sm font-bold text-slate-300">Ingresar</Link><Link href="/register" className="rounded-xl bg-blue-600 px-4 py-3 text-center text-sm font-black text-white">Crear cuenta</Link></div>}</div>
        </div>}
      </nav>
    </header>
  );
}

function initials(name: string) { return name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase(); }
function BrandMark() { return <span className="grid size-10 place-items-center rounded-2xl border border-blue-400/20 bg-gradient-to-br from-blue-500/25 to-blue-500/5 text-blue-300 shadow-[0_0_30px_rgba(59,130,246,0.14)]"><svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 13h4l2-6 4 11 2-5h4" strokeLinecap="round" strokeLinejoin="round" /></svg></span>; }
function MenuIcon({ open }: { open: boolean }) { return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">{open ? <><path d="m6 6 12 12" /><path d="M18 6 6 18" /></> : <><path d="M5 7h14" /><path d="M5 12h14" /><path d="M5 17h14" /></>}</svg>; }
function NavIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, React.ReactNode> = {
    home: <><path d="m4 11 8-7 8 7" /><path d="M6 10v9h12v-9" /></>,
    dashboard: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
    nutrition: <><path d="M12 7c-3-3-8-1-8 4 0 5 4 9 8 9s8-4 8-9c0-5-5-7-8-4Z" /><path d="M12 7c0-2 1-4 4-4" /></>,
    training: <><path d="M6 9v6M18 9v6M3 10v4M21 10v4M6 12h12" /></>,
    progress: <><path d="M4 19V5" /><path d="M4 19h16" /><path d="m7 15 4-4 3 2 5-6" /></>,
    users: <><circle cx="9" cy="8" r="3" /><path d="M4 20c0-4 2-6 5-6s5 2 5 6" /><path d="M16 5c2 0 4 2 4 4s-2 4-4 4" /></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
