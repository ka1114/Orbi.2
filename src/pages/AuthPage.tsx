import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Eye, EyeOff, Scale } from 'lucide-react';
import { OrbiFooter } from '../components/layout/OrbiFooter.tsx';
import { OrbiButton, OrbiFeedbackBanner, OrbiPanel } from '../components/ui/OrbiPrimitives.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import type { UserRole } from '../types/orbi.ts';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, signInLocal } = useAuth();
  const { navigate, search } = useRouter();

  const [role, setRole] = useState<UserRole>('student');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(search);
    const qRole = params.get('rol');
    if (qRole === 'abogado') setRole('lawyer');
    if (qRole === 'estudiante') setRole('student');
  }, [search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'register' && !fullName.trim()) {
      setError('Escribe tu nombre completo para identificar tu espacio.');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Ingresa un correo electrónico válido (por ejemplo, nombre@correo.com).');
      return;
    }
    if (password.trim().length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    const resolvedRole = signInLocal({
      email: email.trim(),
      fullName: fullName.trim() || email.split('@')[0],
      role,
      intent: mode,
    });

    navigate(resolvedRole === 'lawyer' ? '/abogado' : '/estudiante');
  };

  return (
    <div className="min-h-screen bg-[#FCF9FE] flex flex-col justify-between">
      <div className="max-w-[1060px] w-full mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Brand Visual Side con pieza gráfica oficial ORBI */}
        <div className="lg:col-span-5 relative rounded-[6px] overflow-hidden text-white flex flex-col justify-between p-8 orbi-editorial-shadow">
          <img
            src="/assets/aistudio/WhatsApp_Image_2026-11-17_at_2.32.28_PM_2ab24c8f.jpeg"
            alt="Identidad oficial ORBI"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#21033D]/85 via-[#2B044F]/55 to-[#18022E]/92"
            aria-hidden="true"
          />

          <div className="relative space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#F5D0FE]">
              Acceso a ORBI
            </p>
            <h1 className="font-display text-[32px] sm:text-[36px] font-semibold tracking-[-0.024em] leading-[1.12]">
              {mode === 'login'
                ? 'Ingresa a tu espacio académico o profesional.'
                : 'Crea tu cuenta y explora la plataforma.'}
            </h1>
            <p className="text-sm text-[#EFE9F8] leading-relaxed">
              Accede al panel de estudiante o al panel de abogado. Los cambios realizados se
              guardan temporalmente en tu navegador mientras se habilita el acceso definitivo.
            </p>
          </div>

          <div className="relative pt-6 border-t border-white/20 space-y-2.5 mt-12">
            {user.isAuthenticated ? (
              <>
                <p className="text-xs text-[#E6DDF5]">
                  Ya iniciaste sesión como{' '}
                  <strong>{user.role === 'lawyer' ? 'Abogado / Profesor' : 'Estudiante'}</strong>.
                </p>
                <OrbiButton
                  type="button"
                  size="sm"
                  variant="outlineWhite"
                  onClick={() => navigate(user.role === 'lawyer' ? '/abogado' : '/estudiante')}
                >
                  Ir a mi panel
                  <ArrowRight className="w-3.5 h-3.5" />
                </OrbiButton>
              </>
            ) : (
              <p className="text-xs text-[#E6DDF5] leading-relaxed">
                Cada cuenta accede exclusivamente al espacio correspondiente a su perfil:
                Estudiante o Abogado / Profesor.
              </p>
            )}
          </div>
        </div>

        {/* Form Side */}
        <OrbiPanel className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFE9F8] pb-4">
              <div>
                <h2 className="font-display text-[26px] font-semibold tracking-[-0.02em] leading-[1.18] text-[#1A0B2E]">
                  {mode === 'login' ? 'Iniciar sesión' : 'Registro de usuario'}
                </h2>
                <p className="text-xs text-[#5B526B] mt-1">
                  Elige el perfil con el que deseas ingresar. Los campos con * son obligatorios.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate(mode === 'login' ? '/registro' : '/iniciar-sesion')}
                className="text-xs font-medium text-[#43076E] hover:text-[#C026D3] underline underline-offset-2 transition-colors cursor-pointer"
              >
                {mode === 'login' ? '¿No tienes cuenta? Regístrate' : 'Ya tengo cuenta'}
              </button>
            </div>

            <fieldset className="space-y-2">
              <legend className="text-xs font-medium text-[#1A0B2E]">Tipo de perfil *</legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  aria-pressed={role === 'student'}
                  onClick={() => setRole('student')}
                  className={`p-3.5 rounded-[5px] border text-left transition-colors cursor-pointer ${
                    role === 'student'
                      ? 'bg-[#F3ECFC] border-[#43076E] text-[#1A0B2E]'
                      : 'bg-white border-[#E6DDF5] text-[#5B526B] hover:border-[#8B6CE8]'
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-[#55087C] mb-1.5" />
                  <p className="text-xs font-semibold">Estudiante</p>
                  <p className="text-[11px] text-[#5B526B]">Clases, aula virtual y documentos</p>
                </button>

                <button
                  type="button"
                  aria-pressed={role === 'lawyer'}
                  onClick={() => setRole('lawyer')}
                  className={`p-3.5 rounded-[5px] border text-left transition-colors cursor-pointer ${
                    role === 'lawyer'
                      ? 'bg-[#F3ECFC] border-[#43076E] text-[#1A0B2E]'
                      : 'bg-white border-[#E6DDF5] text-[#5B526B] hover:border-[#8B6CE8]'
                  }`}
                >
                  <Scale className="w-4 h-4 text-[#55087C] mb-1.5" />
                  <p className="text-xs font-semibold">Abogado / Profesor</p>
                  <p className="text-[11px] text-[#5B526B]">Agenda, perfil y servicios</p>
                </button>
              </div>
            </fieldset>

            {mode === 'register' && (
              <div className="space-y-1.5">
                <label htmlFor="auth-fullname" className="text-xs font-medium text-[#1A0B2E]">
                  Nombre completo *
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Tu nombre y apellido"
                  className="orbi-input w-full px-3.5 py-2.5 text-sm text-[#1A0B2E]"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="text-xs font-medium text-[#1A0B2E]">
                Correo electrónico *
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@correo.com"
                className="orbi-input w-full px-3.5 py-2.5 text-sm text-[#1A0B2E]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="auth-password" className="text-xs font-medium text-[#1A0B2E]">
                Contraseña *
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="orbi-input w-full pl-3.5 pr-10 py-2.5 text-sm text-[#1A0B2E]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6E6480] hover:text-[#43076E] rounded-[4px] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-[#6E6480]">
                Al continuar ingresarás directamente al panel de{' '}
                {role === 'lawyer' ? 'abogado y profesor' : 'estudiante'}.
              </p>
            </div>

            {error && (
              <OrbiFeedbackBanner
                tone="error"
                title="Revisa los datos del formulario"
                description={error}
                onDismiss={() => setError('')}
              />
            )}

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <OrbiButton type="submit" className="w-full sm:w-auto">
                {mode === 'login' ? 'Ingresar al panel' : 'Crear cuenta y entrar'}
                <ArrowRight className="w-4 h-4" />
              </OrbiButton>
              <OrbiButton type="button" variant="secondary" onClick={() => navigate('/')}>
                Volver al sitio
              </OrbiButton>
            </div>
          </form>
        </OrbiPanel>
      </div>

      <OrbiFooter />
    </div>
  );
}
