import React, { useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  FileText,
  MonitorPlay,
  Scale,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { OrbiFooter } from '../../components/layout/OrbiFooter.tsx';
import {
  OrbiButton,
  OrbiEmptyState,
  OrbiFeedbackBanner,
  OrbiPageHeader,
  OrbiPanel,
} from '../../components/ui/OrbiPrimitives.tsx';
import { OrbitalAccentRings } from '../../components/visuals/OrbitalVisuals.tsx';
import { CommunitySpacesGrid } from '../community/CommunitySpacePages.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useRouter } from '../../context/RouterContext.tsx';
import {
  ORBI_DOCUMENT_TYPES,
  ORBI_HOW_IT_WORKS_STEPS,
  ORBI_LAWYER_BENEFITS,
  ORBI_LAWYER_FAQ,
  ORBI_LEGAL_SERVICE_CATEGORIES,
} from '../../data/orbiInstitutional.ts';
import { LEGAL_AREAS } from '../../lib/format.ts';
import { orbiDataService } from '../../services/orbiDataService.ts';

/* ------------------------------------------------------------------ */
/* 1. /profesores                                                      */
/* ------------------------------------------------------------------ */
export function ProfessorsPublicPage() {
  const { navigate } = useRouter();
  const { user, lawyerProfile } = useAuth();

  const hasSavedLawyerPreview =
    user.isAuthenticated &&
    user.role === 'lawyer' &&
    Boolean(
      lawyerProfile.headline.trim() ||
        lawyerProfile.avatarUrl ||
        lawyerProfile.introVideoUrl ||
        lawyerProfile.bio.trim() ||
        lawyerProfile.specialties.length > 0,
    );

  const previewName = user.fullName.trim() || 'Perfil profesional';
  const previewInitials = (() => {
    const parts = previewName.split(/\s+/).filter(Boolean);
    return parts.length > 1
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : parts[0].slice(0, 2).toUpperCase();
  })();

  const criteria = [
    {
      num: '01',
      title: 'Ejercicio y tarjeta profesional verificada',
      description:
        'Cada abogado que desee enseñar o asesorar en ORBI pasa por un proceso de revisión documental de identidad y tarjeta profesional vigente.',
    },
    {
      num: '02',
      title: 'Claridad pedagógica y enfoque práctico',
      description:
        'Priorizamos profesionales capaces de explicar instituciones jurídicas con rigor normativo, análisis jurisprudencial y casos aplicados.',
    },
    {
      num: '03',
      title: 'Uso del Aula Virtual ORBI',
      description:
        'Las sesiones se apoyan en pizarra jurídica interactiva, notas compartidas y trazabilidad de materiales de estudio.',
    },
  ];

  return (
    <div className="bg-white min-h-screen flex flex-col justify-between">
      <div>
        <section className="orbi-lavender-wash border-b border-[#EFE9F8] py-14 px-4 sm:px-6">
          <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-[13px] font-medium uppercase tracking-[0.16em] text-[#8B6CE8]">
                Profesores y mentores
              </p>
              <h1 className="font-display text-[34px] sm:text-[44px] font-semibold tracking-[-0.025em] leading-[1.1] text-[#1A0B2E] text-balance">
                Estándares profesionales para enseñar Derecho en ORBI.
              </h1>
              <p className="text-base sm:text-[17px] text-[#4E455F] leading-[1.68]">
                Conoce los criterios de verificación y calidad pedagógica con los que incorporaremos
                a los abogados especialistas de la plataforma.
              </p>
              <div className="pt-1 flex flex-wrap gap-3">
                <OrbiButton onClick={() => navigate('/registro?rol=abogado')}>
                  Registrar perfil profesional
                  <ArrowRight className="w-4 h-4" />
                </OrbiButton>
                <OrbiButton variant="secondary" onClick={() => navigate('/para-abogados')}>
                  Ver beneficios para abogados
                </OrbiButton>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div
                className="hidden sm:block absolute -bottom-4 -right-4 left-6 top-6 bg-[#43076E] rounded-[4px]"
                aria-hidden="true"
              />
              <div className="relative overflow-hidden rounded-[4px] border border-[#E6DDF5] orbi-editorial-shadow aspect-[16/10]">
                <img
                  src="/assets/aistudio/abogado-1_954ebfef.jpg"
                  alt="Abogada en ejercicio preparando orientación jurídica"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-14 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-3 border-t border-b border-[#E6DDF5] divide-y md:divide-y-0 md:divide-x divide-[#E6DDF5]">
            {criteria.map((item) => (
              <div key={item.title} className="py-6 md:px-7 first:md:pl-0 last:md:pr-0 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-[#8B6CE8]">{item.num}</span>
                  <ShieldCheck className="w-4 h-4 text-[#55087C]" strokeWidth={1.7} />
                </div>
                <h2 className="font-display text-[22px] sm:text-[24px] font-semibold text-[#1A0B2E] leading-[1.2] tracking-[-0.018em]">
                  {item.title}
                </h2>
                <p className="text-[15px] text-[#4E455F] leading-[1.65]">{item.description}</p>
              </div>
            ))}
          </div>

          {hasSavedLawyerPreview && (
            <OrbiPanel
              kicker="Vista previa de tu perfil guardado"
              title={previewName}
              action={
                <OrbiButton
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate('/abogado/perfil')}
                >
                  Editar perfil
                </OrbiButton>
              }
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className={`${lawyerProfile.introVideoUrl ? 'lg:col-span-6' : 'lg:col-span-12'} space-y-4`}>
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-full overflow-hidden border border-[#DFD4F2] bg-[#F3ECFC] text-[#43076E] flex items-center justify-center shrink-0">
                      {lawyerProfile.avatarUrl ? (
                        <img
                          src={lawyerProfile.avatarUrl}
                          alt={`Fotografía de ${previewName}`}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <span className="font-display text-[24px] font-semibold select-none">
                          {previewInitials}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <p className="font-display text-[22px] font-semibold text-[#1A0B2E] leading-tight">
                        {lawyerProfile.headline.trim() || 'Abogado / Profesor en ORBI'}
                      </p>
                      {lawyerProfile.specialties.length > 0 && (
                        <p className="text-sm font-medium text-[#55087C]">
                          {lawyerProfile.specialties.join(' · ')}
                        </p>
                      )}
                    </div>
                  </div>

                  {lawyerProfile.bio.trim() && (
                    <p className="text-[16px] text-[#4E455F] leading-[1.6]">
                      {lawyerProfile.bio}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-[15px] text-[#4E455F] pt-2 border-t border-[#EFE9F8]">
                    {lawyerProfile.education.trim() && (
                      <span>
                        <strong className="text-[#1A0B2E]">Formación:</strong>{' '}
                        {lawyerProfile.education}
                      </span>
                    )}
                    {lawyerProfile.experienceYears.trim() && (
                      <span>
                        <strong className="text-[#1A0B2E]">Experiencia:</strong>{' '}
                        {lawyerProfile.experienceYears}
                      </span>
                    )}
                    {lawyerProfile.hourlyRateLabel.trim() && (
                      <span>
                        <strong className="text-[#1A0B2E]">Tarifa:</strong>{' '}
                        {lawyerProfile.hourlyRateLabel}
                      </span>
                    )}
                  </div>
                </div>

                {lawyerProfile.introVideoUrl && (
                  <div className="lg:col-span-6 space-y-2">
                    <p className="text-[15px] font-semibold text-[#1A0B2E]">Video de presentación</p>
                    <div className="overflow-hidden rounded-lg border border-[#E2D8F2] bg-[#160728]">
                      <video
                        key={lawyerProfile.introVideoUrl}
                        src={lawyerProfile.introVideoUrl}
                        controls
                        preload="metadata"
                        playsInline
                        className="w-full max-h-[320px] object-contain bg-[#160728]"
                      />
                    </div>
                  </div>
                )}
              </div>
            </OrbiPanel>
          )}

          <OrbiEmptyState
            visualVariant="pillar"
            icon={<Users className="w-4 h-4" />}
            title="Estamos preparando nuestro directorio de profesionales"
            description="Próximamente podrás encontrar abogados especializados en diferentes áreas del derecho, revisar su trayectoria verificada y agendar sesiones."
            action={
              <OrbiButton onClick={() => navigate('/para-abogados')}>
                Quiero postularme como profesor
              </OrbiButton>
            }
          />
        </div>
      </div>

      <OrbiFooter />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. /como-funciona                                                   */
/* ------------------------------------------------------------------ */
export function HowItWorksPage() {
  const { navigate } = useRouter();

  return (
    <div className="bg-[#FCF9FE] min-h-screen flex flex-col justify-between">
      <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-12 space-y-12">
        <OrbiPageHeader
          kicker="Guía de funcionamiento"
          title="Cómo funciona ORBI para estudiantes y abogados"
          subtitle="Un flujo claro desde el registro hasta las clases virtuales, solicitudes jurídicas y espacios académicos."
          actions={
            <>
              <OrbiButton onClick={() => navigate('/registro')}>Crear cuenta</OrbiButton>
              <OrbiButton variant="secondary" onClick={() => navigate('/estudiante/aula')}>
                Probar aula virtual (vista estudiante)
              </OrbiButton>
            </>
          }
        />

        {/* Ruta Estudiantes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white border border-[#E6DDF5] rounded-[6px] p-6 sm:p-8">
          <div className="lg:col-span-5 overflow-hidden rounded-[4px] border border-[#E6DDF5] aspect-[4/3]">
            <img
              src="/assets/aistudio/estudiante_85be92b3.jpg"
              alt="Estudiante utilizando la plataforma ORBI"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="lg:col-span-7 space-y-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#8B6CE8]">
                Ruta de aprendizaje
              </p>
              <h2 className="font-display text-[26px] sm:text-[32px] font-semibold tracking-[-0.022em] text-[#1A0B2E] leading-[1.14]">
                Para estudiantes de Derecho
              </h2>
            </div>

            <div className="space-y-4">
              {ORBI_HOW_IT_WORKS_STEPS.students.map((step) => (
                <div
                  key={step.step}
                  className="flex gap-4 pb-4 border-b border-[#EFE9F8] last:border-b-0 last:pb-0"
                >
                  <span className="font-mono text-xs font-semibold text-[#55087C] bg-[#F3ECFC] border border-[#E6DDF5] w-8 h-8 rounded-[4px] flex items-center justify-center shrink-0">
                    {step.step}
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-[#1A0B2E]">{step.title}</h3>
                    <p className="text-sm text-[#5B526B] leading-relaxed">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <OrbiButton onClick={() => navigate('/estudiante')}>
              Ir al panel de estudiante
              <ArrowRight className="w-4 h-4" />
            </OrbiButton>
          </div>
        </div>

        {/* Ruta Abogados */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white border border-[#E6DDF5] rounded-[6px] p-6 sm:p-8">
          <div className="lg:col-span-7 space-y-5 order-2 lg:order-1">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#8B6CE8]">
                Ruta profesional
              </p>
              <h2 className="font-display text-[26px] sm:text-[32px] font-semibold tracking-[-0.022em] text-[#1A0B2E] leading-[1.14]">
                Para abogados y profesores
              </h2>
            </div>

            <div className="space-y-4">
              {ORBI_HOW_IT_WORKS_STEPS.lawyers.map((step) => (
                <div
                  key={step.step}
                  className="flex gap-4 pb-4 border-b border-[#EFE9F8] last:border-b-0 last:pb-0"
                >
                  <span className="font-mono text-xs font-semibold text-white bg-[#43076E] w-8 h-8 rounded-[4px] flex items-center justify-center shrink-0">
                    {step.step}
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-[#1A0B2E]">{step.title}</h3>
                    <p className="text-sm text-[#5B526B] leading-relaxed">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <OrbiButton variant="secondary" onClick={() => navigate('/abogado')}>
              Ir al panel de abogado
              <ArrowRight className="w-4 h-4" />
            </OrbiButton>
          </div>

          <div className="lg:col-span-5 overflow-hidden rounded-[4px] border border-[#E6DDF5] aspect-[4/3] order-1 lg:order-2">
            <img
              src="/assets/aistudio/servicio-contratar_6058b3bc.jpg"
              alt="Abogado brindando asesoría jurídica especializada"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>

        <OrbiPanel className="bg-[#2B044F] text-white border-[#2B044F] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#F5D0FE]">
              <MonitorPlay className="w-4 h-4" />
              Aula Virtual ORBI
            </div>
            <h2 className="font-display text-[26px] sm:text-[32px] font-semibold tracking-[-0.022em] text-white leading-[1.14]">
              Pizarra jurídica interactiva lista para explorar
            </h2>
            <p className="text-[15.5px] sm:text-base text-[#E6DDF5] leading-[1.68]">
              Puedes ingresar desde ahora al entorno del aula virtual para probar el lienzo de
              esquemas procesales, anotaciones y exportación en PNG.
            </p>
          </div>
          <OrbiButton variant="white" onClick={() => navigate('/estudiante/aula')}>
            Abrir aula virtual
            <ArrowRight className="w-4 h-4" />
          </OrbiButton>
        </OrbiPanel>
      </div>

      <OrbiFooter />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. /para-abogados                                                   */
/* ------------------------------------------------------------------ */
export function ForLawyersPage() {
  const { navigate } = useRouter();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="bg-white min-h-screen flex flex-col justify-between">
      <div>
        {/* Hero con retrato profesional servicios_f2512a09.jpg */}
        <section className="orbi-hero-gradient text-white py-16 sm:py-20 px-4 sm:px-6 overflow-hidden relative">
          <div className="pointer-events-none absolute -right-16 top-10 w-[420px] h-[420px] opacity-30">
            <OrbitalAccentRings tone="dark" className="w-full h-full" />
          </div>

          <div className="relative max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-[13px] font-medium uppercase tracking-[0.16em] text-[#D8C7F0]">
                Para abogados
              </p>
              <h1 className="font-display text-[36px] sm:text-[48px] font-semibold tracking-[-0.028em] leading-[1.08] text-balance">
                Comparte tu conocimiento jurídico desde cualquier lugar.
              </h1>
              <p className="text-base sm:text-[17px] text-[#E6DDF5] max-w-xl leading-[1.68]">
                Imparte clases virtuales, brinda asesorías jurídicas, acompaña a estudiantes y
                estructura tus servicios con total autonomía sobre tu agenda y tarifas.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                {ORBI_HOW_IT_WORKS_STEPS.lawyers.map((item) => (
                  <div
                    key={item.step}
                    className="p-4 rounded-[5px] bg-white/8 border border-white/15 space-y-1.5"
                  >
                    <span className="font-mono text-[13px] text-[#F5D0FE]">{item.step}</span>
                    <p className="text-[13.5px] font-medium text-white leading-snug">{item.title}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <OrbiButton variant="fuchsia" onClick={() => navigate('/registro?rol=abogado')}>
                  Crear perfil de abogado
                  <ArrowRight className="w-4 h-4" />
                </OrbiButton>
                <OrbiButton variant="outlineWhite" onClick={() => navigate('/abogado')}>
                  Explorar panel de abogado
                </OrbiButton>
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[540px]">
                <div
                  className="hidden sm:block absolute -inset-3 border border-white/20 rounded-[8px] rotate-1 pointer-events-none"
                  aria-hidden="true"
                />
                <div className="relative rounded-[6px] overflow-hidden border border-white/25 orbi-deep-shadow aspect-[16/10]">
                  <img
                    src="/assets/aistudio/servicios_f2512a09.jpg"
                    alt="Abogado y profesor en ORBI"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Beneficios */}
        <section className="py-16 px-4 sm:px-6 bg-white border-b border-[#EFE9F8]">
          <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-[#E6DDF5]">
            {ORBI_LAWYER_BENEFITS.map((benefit) => (
              <div
                key={benefit.title}
                className="pt-6 md:pt-0 md:px-6 first:md:pl-0 last:md:pr-0 space-y-2"
              >
                <h2 className="font-display text-[22px] font-semibold text-[#1A0B2E] leading-[1.22] tracking-[-0.016em]">
                  {benefit.title}
                </h2>
                <p className="text-[15px] text-[#4E455F] leading-[1.65]">{benefit.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Capacidades con fotografía abogado-1_954ebfef.jpg */}
        <section className="py-16 px-4 sm:px-6 bg-[#FCF9FE]">
          <div className="max-w-[1160px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <h2 className="font-display text-[32px] sm:text-[40px] font-semibold tracking-[-0.024em] leading-[1.12] text-[#1A0B2E]">
                Lo que puedes estructurar en ORBI.
              </h2>
              <p className="text-base text-[#4E455F] leading-[1.68]">
                Elige las modalidades que mejor se adapten a tu práctica y experiencia jurídica.
              </p>
              <ul className="space-y-3 text-sm text-[#1A0B2E]">
                {[
                  'Dictar clases virtuales individuales o grupales por área del Derecho.',
                  'Atender asesorías jurídicas sobre consultas específicas.',
                  'Ofrecer mentorías prácticas a estudiantes avanzados o colegas.',
                  'Redactar y revisar minutas, derechos de petición y conceptos jurídicos.',
                  'Dirigir círculos de estudio, talleres y seminarios académicos.',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#55087C] mt-0.5 shrink-0" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2 flex flex-wrap gap-3">
                <OrbiButton onClick={() => navigate('/registro?rol=abogado')}>
                  Registrarme como abogado
                </OrbiButton>
                <OrbiButton variant="secondary" onClick={() => navigate('/iniciar-sesion?rol=abogado')}>
                  Iniciar sesión
                </OrbiButton>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div
                className="hidden sm:block absolute -top-4 -right-4 left-8 bottom-6 bg-[#F3ECFC] border border-[#E6DDF5] rounded-[4px]"
                aria-hidden="true"
              />
              <div className="relative overflow-hidden rounded-[4px] border border-[#E6DDF5] orbi-editorial-shadow aspect-[16/10]">
                <img
                  src="/assets/aistudio/abogado-1_954ebfef.jpg"
                  alt="Abogada preparando sesiones y documentación en su despacho"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16 px-4 sm:px-6 bg-white">
          <div className="max-w-[820px] mx-auto space-y-6">
            <h2 className="font-display text-[32px] sm:text-[38px] font-semibold tracking-[-0.024em] text-[#1A0B2E] text-center leading-[1.12]">
              Preguntas frecuentes para abogados.
            </h2>
            <div className="divide-y divide-[#E6DDF5] border-t border-b border-[#E6DDF5]">
              {ORBI_LAWYER_FAQ.map((item, idx) => {
                const isOpen = openFaq === idx;
                const panelId = `lawyer-faq-panel-${idx}`;
                return (
                  <div key={item.question} className="py-4">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 text-left cursor-pointer rounded-[4px] py-0.5"
                    >
                      <span className="text-sm sm:text-[15px] font-medium text-[#1A0B2E]">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#55087C] shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p id={panelId} className="mt-2.5 text-sm sm:text-[14.5px] text-[#5B526B] leading-relaxed">
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      <OrbiFooter />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. /comunidad                                                       */
/* ------------------------------------------------------------------ */
export function CommunityPublicPage() {
  const { navigate } = useRouter();
  const community = orbiDataService.getCommunitySpaces();

  return (
    <div className="bg-[#FCF9FE] min-h-screen flex flex-col justify-between">
      <div>
        <section className="bg-[#2B044F] text-white py-14 px-4 sm:px-6 relative overflow-hidden">
          <div className="pointer-events-none absolute right-[-6%] top-[-20%] w-[360px] h-[360px] opacity-25">
            <OrbitalAccentRings tone="dark" className="w-full h-full" />
          </div>

          <div className="relative max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-[13px] font-medium uppercase tracking-[0.16em] text-[#F5D0FE]">
                Comunidad ORBI
              </p>
              <h1 className="font-display text-[34px] sm:text-[46px] font-semibold tracking-[-0.026em] leading-[1.08] text-balance">
                Espacios de aprendizaje, diálogo y colaboración jurídica.
              </h1>
              <p className="text-base sm:text-[17px] text-[#E6DDF5] max-w-xl leading-[1.68]">
                Conectamos a estudiantes y profesionales del Derecho mediante ocho formatos
                académicos previstos para la apertura de la Comunidad ORBI.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <OrbiButton variant="white" onClick={() => navigate('/registro')}>
                  Crear cuenta anticipada
                </OrbiButton>
                <OrbiButton variant="outlineWhite" onClick={() => navigate('/para-abogados')}>
                  Conocer perfil para docentes
                </OrbiButton>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-[4px] border border-white/15 orbi-deep-shadow aspect-[4/3]">
                <img
                  src="/assets/aistudio/servicio-comunidad_80ed85f4.jpg"
                  alt="Taller y seminario colaborativo en comunidad académica"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-12 space-y-10">
          <OrbiEmptyState
            visualVariant="prism"
            icon={<Users className="w-4 h-4" />}
            title="Comunidad académica en construcción"
            description={community.emptyMessage}
            action={
              <OrbiButton onClick={() => navigate('/como-funciona')}>
                Cómo funcionará ORBI
              </OrbiButton>
            }
          />

          <div className="space-y-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#8B6CE8]">
                Ocho espacios dedicados
              </p>
              <h2 className="font-display text-[28px] sm:text-[34px] font-semibold tracking-[-0.024em] leading-[1.14] text-[#1A0B2E]">
                Ocho maneras de compartir conocimiento jurídico
              </h2>
            </div>

            <CommunitySpacesGrid basePath="/comunidad" onNavigate={navigate} />
          </div>
        </div>
      </div>

      <OrbiFooter />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. /servicios-juridicos                                             */
/* ------------------------------------------------------------------ */
export function LegalServicesPublicPage() {
  const { navigate, search } = useRouter();
  const focusedArea = new URLSearchParams(search).get('area');

  return (
    <div className="bg-white min-h-screen flex flex-col justify-between">
      <div>
        <section className="orbi-hero-gradient text-white py-16 px-4 sm:px-6 overflow-hidden relative">
          <div className="pointer-events-none absolute -left-20 top-0 w-96 h-96 opacity-25">
            <OrbitalAccentRings tone="dark" className="w-full h-full" />
          </div>

          <div className="relative max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-[13px] font-medium uppercase tracking-[0.16em] text-[#D8C7F0]">
                Servicios de ORBI
              </p>
              <h1 className="font-display text-[36px] sm:text-[48px] font-semibold tracking-[-0.028em] leading-[1.08] text-balance">
                Orientación jurídica y formación en un solo lugar.
              </h1>
              <p className="text-base sm:text-[17px] text-[#E6DDF5] max-w-xl leading-[1.68]">
                Consultas puntuales, mentorías prácticas, tutorías y documentos jurídicos en un
                flujo claro y profesional.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <OrbiButton variant="white" onClick={() => navigate('/solicitar-documento')}>
                  Solicitar un documento
                  <ArrowRight className="w-4 h-4" />
                </OrbiButton>
                <OrbiButton variant="outlineWhite" onClick={() => navigate('/como-funciona')}>
                  Cómo funciona
                </OrbiButton>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-[6px] border border-white/20 orbi-deep-shadow aspect-[16/10]">
                <img
                  src="/assets/aistudio/servicio-contratar_6058b3bc.jpg"
                  alt="Orientación jurídica personalizada con abogado"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 px-4 sm:px-6 bg-[#FCF9FE]">
          <div className="max-w-[1160px] mx-auto space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2 max-w-xl">
                <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-[#8B6CE8]">
                  Catálogo de servicios
                </p>
                <h2 className="font-display text-[32px] sm:text-[40px] font-semibold tracking-[-0.024em] leading-[1.12] text-[#1A0B2E]">
                  Líneas de atención disponibles en la arquitectura ORBI
                </h2>
              </div>
              {focusedArea && (
                <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#F3ECFC] border border-[#E6DDF5] rounded-[5px] text-xs text-[#43076E]">
                  <span>
                    Área seleccionada: <strong>{focusedArea}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('/servicios-juridicos')}
                    className="underline underline-offset-2 hover:text-[#C026D3] cursor-pointer"
                  >
                    Quitar
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {ORBI_LEGAL_SERVICE_CATEGORIES.map((srv) => (
                <OrbiPanel key={srv.id} className="p-7 flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium uppercase tracking-[0.1em] text-[#55087C]">
                        {srv.audience}
                      </span>
                      <Briefcase className="w-4 h-4 text-[#8B6CE8]" />
                    </div>
                    <h3 className="font-display text-[23px] sm:text-[26px] font-semibold tracking-[-0.018em] leading-[1.18] text-[#1A0B2E]">
                      {srv.title}
                    </h3>
                    <p className="text-[15.5px] sm:text-base text-[#4E455F] leading-[1.68]">
                      {srv.summary}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {srv.deliverables.map((item) => (
                        <span
                          key={item}
                          className="px-2.5 py-1 text-xs bg-[#F3ECFC] text-[#43076E] border border-[#E6DDF5] rounded-[4px]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#EFE9F8] flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          srv.id === 'documentos-minutas'
                            ? '/solicitar-documento'
                            : '/profesores',
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#43076E] hover:text-[#C026D3] transition-colors cursor-pointer"
                    >
                      {srv.id === 'documentos-minutas'
                        ? 'Ir al formulario de solicitud'
                        : 'Ver criterios y apertura'}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </OrbiPanel>
              ))}
            </div>
          </div>
        </section>
      </div>

      <OrbiFooter />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 7. /solicitar-documento                                             */
/* ------------------------------------------------------------------ */
export function RequestDocumentPage() {
  const { addDocumentRequest, user } = useAuth();
  const { navigate } = useRouter();

  const [documentType, setDocumentType] = useState(ORBI_DOCUMENT_TYPES[0].title);
  const [area, setArea] = useState('Derecho Constitucional');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [contactEmail, setContactEmail] = useState(user.email || '');
  const [urgency, setUrgency] = useState<'Normal' | 'Prioritaria'>('Normal');
  const [error, setError] = useState('');
  const [submittedTitle, setSubmittedTitle] = useState<string | null>(null);

  const selectedOption =
    ORBI_DOCUMENT_TYPES.find((item) => item.title === documentType) ?? ORBI_DOCUMENT_TYPES[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !summary.trim() || !contactEmail.trim()) {
      setError('Completa el asunto, la descripción del requerimiento y tu correo de contacto.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setError('Ingresa un correo electrónico válido para poder identificar tu solicitud.');
      return;
    }
    if (summary.trim().length < 15) {
      setError('Agrega al menos 15 caracteres en la descripción para contextualizar tu solicitud.');
      return;
    }

    addDocumentRequest({
      documentType,
      area,
      title: title.trim(),
      summary: summary.trim(),
      contactEmail: contactEmail.trim(),
      urgency,
    });

    setSubmittedTitle(title.trim());
    setTitle('');
    setSummary('');
  };

  return (
    <div className="bg-[#FCF9FE] min-h-screen flex flex-col justify-between">
      <div className="max-w-[1160px] w-full mx-auto px-4 sm:px-6 py-12 space-y-8">
        <OrbiPageHeader
          kicker="Documentos jurídicos"
          title="Solicitar elaboración o revisión de un documento"
          subtitle="Completa los datos esenciales de tu requerimiento. Los campos con * son obligatorios y tu borrador se guarda en el panel de documentos."
          actions={
            <OrbiButton variant="secondary" onClick={() => navigate('/estudiante/documentos')}>
              Ver mis solicitudes
            </OrbiButton>
          }
        />

        {submittedTitle && (
          <OrbiFeedbackBanner
            tone="success"
            title={`Solicitud registrada: ${submittedTitle}`}
            description="Guardada temporalmente en tu sesión. Puedes revisarla o gestionarla en tu panel de documentos."
            action={
              <OrbiButton size="sm" onClick={() => navigate('/estudiante/documentos')}>
                Abrir mis documentos
              </OrbiButton>
            }
            onDismiss={() => setSubmittedTitle(null)}
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <OrbiPanel className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="doc-type" className="text-xs font-medium text-[#1A0B2E]">
                    Tipo de documento
                  </label>
                  <select
                    id="doc-type"
                    value={documentType}
                    onChange={(e) => {
                      const nextType = e.target.value;
                      setDocumentType(nextType);
                      const match = ORBI_DOCUMENT_TYPES.find((d) => d.title === nextType);
                      if (match) setArea(match.area);
                    }}
                    className="orbi-input w-full px-3 py-2.5 text-sm text-[#1A0B2E]"
                  >
                    {ORBI_DOCUMENT_TYPES.map((item) => (
                      <option key={item.id} value={item.title}>
                        {item.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="doc-area" className="text-xs font-medium text-[#1A0B2E]">
                    Área jurídica
                  </label>
                  <select
                    id="doc-area"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="orbi-input w-full px-3 py-2.5 text-sm text-[#1A0B2E]"
                  >
                    {LEGAL_AREAS.filter((a) => a !== 'Todas').map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="doc-title" className="text-xs font-medium text-[#1A0B2E]">
                  Asunto o título de la solicitud *
                </label>
                <input
                  id="doc-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. Derecho de petición por entrega de historia clínica"
                  className="orbi-input w-full px-3.5 py-2.5 text-sm text-[#1A0B2E]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="doc-summary" className="text-xs font-medium text-[#1A0B2E]">
                  Contexto, hechos y objetivo del documento *
                </label>
                <textarea
                  id="doc-summary"
                  rows={5}
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Describe brevemente los hechos relevantes, partes involucradas y finalidad del escrito..."
                  className="orbi-input w-full px-3.5 py-2.5 text-sm text-[#1A0B2E]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="doc-email" className="text-xs font-medium text-[#1A0B2E]">
                    Correo de contacto *
                  </label>
                  <input
                    id="doc-email"
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="correo@ejemplo.com"
                    className="orbi-input w-full px-3.5 py-2.5 text-sm text-[#1A0B2E]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="doc-urgency" className="text-xs font-medium text-[#1A0B2E]">
                    Prioridad estimada
                  </label>
                  <select
                    id="doc-urgency"
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as 'Normal' | 'Prioritaria')}
                    className="orbi-input w-full px-3 py-2.5 text-sm text-[#1A0B2E]"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Prioritaria">Prioritaria</option>
                  </select>
                </div>
              </div>

              {error && (
                <OrbiFeedbackBanner
                  tone="error"
                  title="Faltan datos para registrar la solicitud"
                  description={error}
                  onDismiss={() => setError('')}
                />
              )}

              <div className="pt-2 flex flex-wrap gap-3">
                <OrbiButton type="submit">
                  <FileText className="w-4 h-4" />
                  Registrar solicitud
                </OrbiButton>
                <OrbiButton
                  type="button"
                  variant="secondary"
                  onClick={() => navigate('/servicios-juridicos')}
                >
                  Volver a servicios
                </OrbiButton>
              </div>
            </form>
          </OrbiPanel>

          <div className="lg:col-span-5 space-y-5">
            <div className="overflow-hidden rounded-[5px] border border-[#E6DDF5] bg-white">
              <div className="aspect-[16/9] overflow-hidden">
                <img
                  src="/assets/aistudio/abogado-1_954ebfef.jpg"
                  alt="Redacción y revisión de documentos legales"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="p-5 space-y-2">
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#8B6CE8]">
                  Guía del formato
                </p>
                <h2 className="font-display text-[21px] sm:text-[23px] font-medium leading-[1.22] tracking-[-0.015em] text-[#1A0B2E]">
                  {selectedOption.title}
                </h2>
                <p className="text-[14.5px] text-[#4E455F] leading-[1.6]">
                  {selectedOption.description}
                </p>
                <div className="pt-2 border-t border-[#EFE9F8] space-y-1.5 text-xs text-[#5B526B]">
                  {selectedOption.suggestedFields.map((field) => (
                    <div key={field} className="flex items-center gap-2">
                      <Scale className="w-3.5 h-3.5 text-[#8B6CE8]" />
                      <span>{field}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <OrbiPanel kicker="Resumen previo" title="Vista de la solicitud" className="space-y-2.5">
              <div className="text-xs space-y-1.5 text-[#5B526B]">
                <p>
                  <strong className="text-[#1A0B2E]">Tipo:</strong> {documentType}
                </p>
                <p>
                  <strong className="text-[#1A0B2E]">Área:</strong> {area}
                </p>
                <p>
                  <strong className="text-[#1A0B2E]">Asunto:</strong>{' '}
                  {title.trim() || 'Pendiente de completar'}
                </p>
                <p>
                  <strong className="text-[#1A0B2E]">Prioridad:</strong> {urgency}
                </p>
              </div>
            </OrbiPanel>
          </div>
        </div>
      </div>

      <OrbiFooter />
    </div>
  );
}
