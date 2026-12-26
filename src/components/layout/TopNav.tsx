import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useRouter } from '../../context/RouterContext.tsx';
import { BrandLogo } from './BrandLogo.tsx';

const PUBLIC_NAV_LINKS = [
  { label: 'Servicios jurídicos', to: '/servicios-juridicos' },
  { label: 'Profesores', to: '/profesores' },
  { label: 'Comunidad', to: '/comunidad' },
  { label: 'Cómo funciona', to: '/como-funciona' },
  { label: 'Para abogados', to: '/para-abogados' },
];

const ALL_PUBLIC_MOBILE_LINKS = [
  { label: 'Inicio', to: '/' },
  { label: 'Servicios jurídicos', to: '/servicios-juridicos' },
  { label: 'Solicitar documento', to: '/solicitar-documento' },
  { label: 'Profesores', to: '/profesores' },
  { label: 'Comunidad', to: '/comunidad' },
  { label: 'Cómo funciona', to: '/como-funciona' },
  { label: 'Para abogados', to: '/para-abogados' },
];

export function TopNav() {
  const { user, signOutLocal } = useAuth();
  const { path, navigate } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isWorkspace =
    path === '/estudiante' ||
    path.startsWith('/estudiante/') ||
    path === '/abogado' ||
    path.startsWith('/abogado/');

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const go = (to: string) => {
    setMobileOpen(false);
    navigate(to);
  };

  if (isWorkspace) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 orbi-hero-gradient border-b border-white/10 text-white">
      <div className="max-w-[1280px] mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Left: Brand */}
        <button
          type="button"
          onClick={() => go('/')}
          className="inline-flex items-center cursor-pointer rounded-[4px]"
          aria-label="ORBI — Ir al inicio"
        >
          <BrandLogo variant="light" />
        </button>

        {/* Center: 5 concise public links */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Navegación principal">
          {PUBLIC_NAV_LINKS.map((item) => {
            const active =
              path === item.to ||
              (item.to === '/comunidad' && path.startsWith('/comunidad/'));
            return (
              <button
                key={item.to}
                type="button"
                onClick={() => go(item.to)}
                aria-current={active ? 'page' : undefined}
                className={`text-[13px] transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 border-b ${
                  active
                    ? 'text-white font-semibold border-white/85'
                    : 'text-white/82 hover:text-white border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Auth / Panel entry */}
        <div className="hidden lg:flex items-center gap-3">
          {user.isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={() => go(user.role === 'lawyer' ? '/abogado' : '/estudiante')}
                className="px-3.5 py-2 text-xs font-medium bg-white/10 hover:bg-white/18 text-white border border-white/25 rounded-[5px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {user.role === 'lawyer' ? 'Ir a mi panel abogado' : 'Ir a mi panel estudiante'}
              </button>
              <button
                type="button"
                onClick={() => {
                  signOutLocal();
                  go('/');
                }}
                className="text-xs text-white/85 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                Salir
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => go('/iniciar-sesion')}
                className="text-[13px] text-white/90 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer px-2 py-1.5"
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                onClick={() => go('/registro')}
                className="px-4 py-2 text-[13px] font-medium bg-white text-[#2B044F] hover:bg-[#F3ECFC] rounded-[5px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Registrarse
              </button>
            </>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
          aria-expanded={mobileOpen}
          aria-controls="orbi-mobile-nav"
          className="lg:hidden p-2 text-white/90 hover:text-white hover:bg-white/10 rounded-[5px] transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          id="orbi-mobile-nav"
          aria-label="Navegación móvil"
          className="lg:hidden bg-[#2B044F] border-t border-white/10 px-4 py-5 space-y-4 orbi-fade-in"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {ALL_PUBLIC_MOBILE_LINKS.map((item) => {
              const active =
                path === item.to ||
                (item.to === '/comunidad' && path.startsWith('/comunidad/'));
              return (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => go(item.to)}
                  aria-current={active ? 'page' : undefined}
                  className={`text-left px-3 py-2.5 text-[13.5px] rounded-[5px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-white/15 text-white font-semibold'
                      : 'text-white/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-white/10 space-y-2">
            {user.isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => go(user.role === 'lawyer' ? '/abogado' : '/estudiante')}
                  className="w-full py-2.5 text-sm font-medium bg-white text-[#2B044F] rounded-[5px] text-center cursor-pointer"
                >
                  {user.role === 'lawyer' ? 'Ir a mi panel abogado' : 'Ir a mi panel estudiante'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    signOutLocal();
                    go('/');
                  }}
                  className="w-full py-2.5 text-xs font-medium text-white/90 border border-white/25 rounded-[5px] text-center cursor-pointer"
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => go('/iniciar-sesion')}
                  className="py-2.5 text-xs font-medium text-white border border-white/30 rounded-[5px] text-center cursor-pointer"
                >
                  Iniciar sesión
                </button>
                <button
                  type="button"
                  onClick={() => go('/registro')}
                  className="py-2.5 text-xs font-medium bg-white text-[#2B044F] rounded-[5px] text-center cursor-pointer"
                >
                  Registrarse
                </button>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
