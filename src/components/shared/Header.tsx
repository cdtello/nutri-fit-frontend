'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser, logout } from '../../modules/auth/authService';
import type { AuthUser } from '../../modules/auth/types';

/**
 * Componente Header/Navbar principal de la aplicación
 * Layout component que se usa en todas las páginas
 */
export default function Header() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const navigationLinks = [
    { href: "/", label: "Inicio", icon: "🏠" },
    { href: "/dashboard", label: "Dashboard", icon: "📊" },
    ...(user ? [
      { href: "/nutrition", label: "Nutrición", icon: "🍎" },
      { href: "/training", label: "Entrenamiento", icon: "💪" },
      { href: "/progress", label: "Progreso", icon: "📈" },
    ] : []),
    ...(user?.role === 'Admin' ? [{ href: "/admin/users", label: "Usuarios", icon: "🛡️" }] : []),
  ];

  useEffect(() => {
    getCurrentUser().then(setUser).catch(() => setUser(null));
  }, []);

  async function signOut() {
    await logout();
    setUser(null);
    router.push('/');
    router.refresh();
  }

  return (
    <header className="bg-white shadow-md border-b border-gray-100 sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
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

          {/* User Actions */}
          <div className="flex items-center gap-4">
            {user ? <><div className="hidden text-right md:block"><p className="text-sm font-semibold text-slate-800">{user.name}</p><p className="text-xs text-slate-500">{user.role}</p></div><div className="w-9 h-9 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">{user.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</div><button onClick={signOut} className="text-sm font-medium text-slate-600 hover:text-red-600">Salir</button></> : <><Link href="/login" className="text-sm font-semibold text-slate-700 hover:text-blue-600">Ingresar</Link><Link href="/register" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Registrarme</Link></>}
            
            {/* Mobile Menu Button */}
            <button className="md:hidden text-gray-600 hover:text-blue-600 transition-colors">
              ☰
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden mt-4 pt-4 border-t border-gray-100">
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
          </div>
        </div>
      </nav>
    </header>
  );
}
