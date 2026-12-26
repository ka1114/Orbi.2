import React from 'react';
import { ArrowUp } from 'lucide-react';
import { useRouter } from '../../context/RouterContext.tsx';
import { BrandLogo } from './BrandLogo.tsx';

export function OrbiFooter() {
  const { navigate } = useRouter();

  const linkClass =
    'text-xs text-[#D8C7F0] hover:text-white transition-colors text-left cursor-pointer';

  return (
    <footer className="bg-[#2B044F] text-white border-t border-white/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/15">
          <div className="space-y-3">
            <button type="button" onClick={() => navigate('/')} className="cursor-pointer">
              <BrandLogo variant="light" size="lg" />
            </button>
            <p className="text-xs text-[#D8C7F0] leading-relaxed max-w-xs">
              Ecosistema tecnológico para la educación jurídica, servicios legales virtuales y
              comunidad académica entre estudiantes y abogados.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A894D6]">
              Explora ORBI
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => navigate('/servicios-juridicos')}
                className={linkClass}
              >
                Servicios jurídicos
              </button>
              <button
                type="button"
                onClick={() => navigate('/solicitar-documento')}
                className={linkClass}
              >
                Solicitar documento
              </button>
              <button type="button" onClick={() => navigate('/comunidad')} className={linkClass}>
                Comunidad académica
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A894D6]">
              Profesionales y guía
            </p>
            <div className="flex flex-col gap-2">
              <button type="button" onClick={() => navigate('/profesores')} className={linkClass}>
                Profesores y mentores
              </button>
              <button type="button" onClick={() => navigate('/para-abogados')} className={linkClass}>
                Para abogados
              </button>
              <button type="button" onClick={() => navigate('/como-funciona')} className={linkClass}>
                Cómo funciona
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A894D6]">
              Acceso y paneles
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => navigate('/iniciar-sesion')}
                className={linkClass}
              >
                Iniciar sesión
              </button>
              <button type="button" onClick={() => navigate('/registro')} className={linkClass}>
                Crear cuenta
              </button>
              <button type="button" onClick={() => navigate('/estudiante')} className={linkClass}>
                Panel de estudiante
              </button>
              <button type="button" onClick={() => navigate('/abogado')} className={linkClass}>
                Panel de abogado
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#BFAEE0]">
          <p>© {new Date().getFullYear()} ORBI · Plataforma jurídica educativa.</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Subir al inicio de la página"
            className="inline-flex items-center gap-1.5 text-xs text-[#D8C7F0] hover:text-white transition-colors cursor-pointer"
          >
            Subir al inicio
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
