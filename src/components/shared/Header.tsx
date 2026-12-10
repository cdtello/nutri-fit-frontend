"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getCurrentUser, logout } from "../../modules/auth/authService";
import type { AuthUser } from "../../modules/auth/types";

/**
 * Componente Header/Navbar principal de la aplicación
 * Layout component que se usa en todas las páginas
 */
export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigationLinks = [
    { href: "/", label: "Inicio", icon: "🏠" },
    { href: "/dashboard", label: "Dashboard", icon: "📊" },
    ...(user
      ? [
          { href: "/nutrition", label: "Nutrición", icon: "🍎" },
          { href: "/training", label: "Entrenamiento", icon: "💪" },
          { href: "/progress", label: "Progreso", icon: "📈" },
        ]
      : []),
    ...(user?.role === "Admin"
      ? [{ href: "/admin/users", label: "Usuarios", icon: "🛡️" }]
      : []),
  ];

  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  async function signOut() {
    await logout();
    setUser(null);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 shadow-md backdrop-blur">
      <nav className="mx-auto max-w-7xl px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <div className="text-2xl">🥗</div>
            <div className="text-xl font-bold">
              <span className="text-blue-600">Nutri</span>
              <span className="text-green-600">Fit</span>
            </div>
          </Link>

          {/* Main Navigation - Desktop */}
          <div className="hidden md:flex items-center gap-8">
            {navigationLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-gray-600 hover:text-blue-600 transition-colors font-medium"
              >
                {link.icon} {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-4 md:flex">
              {user ? (
                <>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-800">
                      {user.name}
                    </p>
                    <p className="text-xs text-slate-500">{user.role}</p>
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500 text-sm font-semibold text-white">
                    {user.name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <button
                    onClick={signOut}
                    className="text-sm font-medium text-slate-600 hover:text-red-600"
                  >
                    Salir
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="text-sm font-semibold text-slate-700 hover:text-blue-600"
                  >
                    Ingresar
                  </Link>
                  <Link
                    href="/register"
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Registrarme
                  </Link>
                </>
              )}
            </div>
            {user && (
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500 text-xs font-bold text-white md:hidden">
                {user.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
            )}
            <button
              type="button"
              aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMobileOpen((current) => !current)}
              className="grid h-10 w-10 place-items-center rounded-xl text-xl text-gray-600 transition-colors hover:bg-blue-50 hover:text-blue-600 md:hidden"
            >
              {mobileOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileOpen && (
          <div
            id="mobile-navigation"
            className="mt-3 border-t border-gray-100 pt-3 md:hidden"
          >
            <div className="flex flex-col gap-3">
              {navigationLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-gray-600 hover:text-blue-600 transition-colors font-medium py-2"
                >
                  {link.icon} {link.label}
                </Link>
              ))}
              <div className="mt-1 flex gap-2 border-t border-slate-100 pt-3">
                {user ? (
                  <button
                    onClick={signOut}
                    className="w-full rounded-xl bg-slate-100 px-4 py-3 text-left text-sm font-bold text-rose-700"
                  >
                    Salir de la cuenta
                  </button>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-center text-sm font-bold text-slate-700"
                    >
                      Ingresar
                    </Link>
                    <Link
                      href="/register"
                      className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-center text-sm font-bold text-white"
                    >
                      Registrarme
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
