import React, { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { OrbiFooter } from '../../components/layout/OrbiFooter.tsx';
import { OrbiButton } from '../../components/ui/OrbiPrimitives.tsx';
import { OrbiTopicsOrbit } from '../../components/visuals/OrbiTopicsOrbit.tsx';
import { OrbitalAccentRings, OrbitalHeroScene } from '../../components/visuals/OrbitalVisuals.tsx';
import { useRouter } from '../../context/RouterContext.tsx';
import {
  ORBI_COMMUNITY_FORMATS,
  ORBI_FAQ,
  ORBI_INTERACTIVE_TOPICS,
} from '../../data/orbiInstitutional.ts';

export function LandingPage() {
  const { navigate } = useRouter();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="bg-white text-[#1A0B2E]">
      {/* 1. HERO ORBI — Composición equilibrada con sistema orbital 3D animado */}
      <section className="relative orbi-hero-gradient text-white pt-12 pb-16 sm:pt-16 sm:pb-24 px-4 sm:px-6 overflow-hidden">
        <div className="relative max-w-[1260px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Columna de texto principal */}
          <div className="lg:col-span-6 space-y-6 orbi-fade-in">
            <p className="text-[13px] font-medium uppercase tracking-[0.18em] text-[#D8C7F0]">
              Ecosistema jurídico digital
            </p>

            <h1 className="font-display text-[38px] sm:text-[50px] lg:text-[58px] font-semibold tracking-[-0.028em] leading-[1.08] max-w-2xl text-balance">
              El conocimiento jurídico nos conecta.
            </h1>

            <p className="text-base sm:text-[17px] text-[#E6DDF5] max-w-xl leading-[1.68]">
              Formación académica en Derecho, orientación jurídica especializada y espacios
              colaborativos entre estudiantes y profesionales.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <OrbiButton variant="white" onClick={() => navigate('/servicios-juridicos')}>
                Servicios jurídicos
                <ArrowRight className="w-4 h-4" />
              </OrbiButton>
              <OrbiButton variant="outlineWhite" onClick={() => navigate('/como-funciona')}>
                Cómo funciona
              </OrbiButton>
            </div>

            <div className="pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-[#D8C7F0]">
              <span>Educación jurídica</span>
              <span aria-hidden="true" className="text-white/35">·</span>
              <span>Servicios especializados</span>
              <span aria-hidden="true" className="text-white/35">·</span>
              <span>Comunidad académica</span>
            </div>
          </div>

          {/* Sistema orbital 3D animado con el logotipo oficial de ORBI en el centro */}
          <div className="lg:col-span-6 flex items-center justify-center lg:justify-end">
            <OrbitalHeroScene />
          </div>
        </div>
      </section>

      {/* 2. PILAR 01 — EDUCACIÓN JURÍDICA (Composición editorial imagen izquierda + texto derecha) */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 bg-white border-b border-[#EFE9F8]">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7 relative">
            {/* Bloque arquitectónico de profundidad lila detrás de la foto */}
            <div
              className="hidden sm:block absolute -top-4 -left-4 right-8 bottom-6 bg-[#F3ECFC] border border-[#E6DDF5] rounded-[4px]"
              aria-hidden="true"
            />
            <div className="relative orbi-media-zoom overflow-hidden rounded-[4px] border border-[#E6DDF5] orbi-editorial-shadow aspect-[16/10]">
              <img
                src="/assets/aistudio/estudiante_85be92b3.jpg"
                alt="Estudiante conectado a clases jurídicas virtuales"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-3 text-[13px] uppercase tracking-[0.14em]">
              <span className="font-mono font-medium text-[#8B6CE8]">01</span>
              <span className="h-px w-6 bg-[#DFD5F0]" aria-hidden="true" />
              <span className="font-medium text-[#55087C]">Aprender</span>
            </div>

            <h2 className="font-display text-[32px] sm:text-[42px] font-semibold tracking-[-0.024em] leading-[1.12] text-[#1A0B2E] text-balance">
              Educación Jurídica
            </h2>

            <p className="text-base sm:text-[17px] text-[#4E455F] leading-[1.68]">
              Clases virtuales y tutorías en distintas ramas del Derecho, con acompañamiento cercano
              y herramientas prácticas para estudiar mejor.
            </p>

            <div className="pt-3 border-t border-[#EFE9F8] space-y-2.5 text-[15px] leading-[1.6] text-[#3B0663]">
              <p>01. Sesiones individuales y módulos por materia</p>
              <p>02. Aula virtual con pizarra jurídica interactiva</p>
              <p>03. Notas descargables para tu seguimiento</p>
            </div>

            <div className="pt-2">
              <OrbiButton onClick={() => navigate('/profesores')}>
                Conocer profesores
                <ArrowRight className="w-4 h-4" />
              </OrbiButton>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PILAR 02 — SERVICIOS JURÍDICOS ESPECIALIZADOS (Texto izquierda + composición en capas derecha) */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 orbi-lavender-wash border-b border-[#EFE9F8] overflow-hidden">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5 space-y-5 order-2 lg:order-1">
            <div className="flex items-center gap-3 text-[13px] uppercase tracking-[0.14em]">
              <span className="font-mono font-medium text-[#8B6CE8]">02</span>
              <span className="h-px w-6 bg-[#DFD5F0]" aria-hidden="true" />
              <span className="font-medium text-[#55087C]">Orientación</span>
            </div>

            <h2 className="font-display text-[32px] sm:text-[42px] font-semibold tracking-[-0.024em] leading-[1.12] text-[#1A0B2E] text-balance">
              Servicios Jurídicos Especializados
            </h2>

            <p className="text-base sm:text-[17px] text-[#4E455F] leading-[1.68]">
              Consultas puntuales, mentorías prácticas y redacción ordenada de documentos legales
              en un solo espacio.
            </p>

            <div className="divide-y divide-[#E6DDF5] border-t border-b border-[#E6DDF5]">
              {[
                {
                  title: 'Asesorías jurídicas virtuales',
                  detail: 'Orientación clara y ruta normativa para tu caso.',
                },
                {
                  title: 'Mentorías prácticas',
                  detail: 'Acompañamiento para litigio y ejercicio profesional.',
                },
                {
                  title: 'Redacción y revisión documental',
                  detail: 'Peticiones, minutas contractuales y conceptos escritos.',
                },
              ].map((item) => (
                <div key={item.title} className="py-4 space-y-1">
                  <p className="text-[15.5px] font-semibold text-[#1A0B2E]">{item.title}</p>
                  <p className="text-[15px] text-[#4E455F] leading-[1.6]">{item.detail}</p>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <OrbiButton onClick={() => navigate('/servicios-juridicos')}>
                Ver servicios jurídicos
                <ArrowRight className="w-4 h-4" />
              </OrbiButton>
              <OrbiButton variant="secondary" onClick={() => navigate('/solicitar-documento')}>
                Solicitar documento
              </OrbiButton>
            </div>
          </div>

          {/* Composición fotográfica en dos planos con conexión orbital */}
          <div className="lg:col-span-7 relative order-1 lg:order-2 pb-6 sm:pb-12">
            <div className="pointer-events-none absolute -top-10 -right-10 w-[300px] h-[300px] opacity-55">
              <OrbitalAccentRings tone="light" className="w-full h-full" />
            </div>

            <div className="relative orbi-media-zoom overflow-hidden rounded-[6px] border border-[#E6DDF5] orbi-editorial-shadow aspect-[16/10] sm:w-[90%]">
              <img
                src="/assets/aistudio/servicio-contratar_6058b3bc.jpg"
                alt="Asesoría jurídica profesional en escritorio legal"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="relative sm:absolute sm:right-0 sm:bottom-0 mt-4 sm:mt-0 w-full sm:w-[46%] bg-white p-1.5 rounded-[5px] border border-[#E6DDF5] orbi-editorial-shadow">
              <div className="aspect-[16/10] overflow-hidden rounded-[3px]">
                <img
                  src="/assets/aistudio/abogado-1_954ebfef.jpg"
                  alt="Abogada preparando documentación jurídica"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <p className="px-2 pt-2 pb-1 text-[11px] font-medium text-[#43076E]">
                Consultoría, mentoría y minutas
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PILAR 03 — COMUNIDAD ACADÉMICA ORBI (Sección oscura de contraste con recorte vertical) */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 bg-[#2B044F] text-white relative overflow-hidden">
        <div
          className="pointer-events-none absolute -left-24 bottom-0 w-[420px] h-[420px] opacity-25"
          aria-hidden="true"
        >
          <OrbitalAccentRings tone="dark" className="w-full h-full" />
        </div>

        <div className="relative max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[3px] border border-white/15 orbi-deep-shadow aspect-[4/5] max-w-[420px] mx-auto lg:mx-0">
              <img
                src="/assets/aistudio/servicio-comunidad_80ed85f4.jpg"
                alt="Participantes en taller y espacio de estudio colaborativo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#1A0330]/85 via-[#2B044F]/20 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute bottom-5 left-5 right-5 space-y-1.5">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#F5D0FE]">
                  Comunidad en construcción
                </p>
                <p className="text-[13.5px] text-white/90 leading-relaxed">
                  Espacios académicos diseñados para el intercambio riguroso cuando se incorporen
                  los primeros miembros.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-3 text-[13px] uppercase tracking-[0.14em]">
              <span className="font-mono font-medium text-[#F0ABFC]">03</span>
              <span className="h-px w-6 bg-white/25" aria-hidden="true" />
              <span className="font-medium text-[#D8C7F0]">Compartir</span>
            </div>

            <h2 className="font-display text-[32px] sm:text-[42px] font-semibold tracking-[-0.024em] leading-[1.12] text-white text-balance">
              Comunidad Académica ORBI
            </h2>

            <p className="text-base sm:text-[17px] text-[#E6DDF5] leading-[1.68] max-w-2xl">
              Espacios de estudio y debate jurídico guiados por especialistas. Actualmente estamos
              preparando su apertura.
            </p>

            {/* Rejilla editorial limpia con divisores finos para los 8 formatos previstos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-white/15">
              {ORBI_COMMUNITY_FORMATS.map((format, idx) => (
                <div
                  key={format.id}
                  className="py-4 sm:pr-6 border-b border-white/10 space-y-1.5"
                >
                  <p className="text-[15.5px] font-medium text-white">
                    <span className="font-mono text-[13px] text-[#D8C7F0] mr-2">0{idx + 1}.</span>
                    {format.title}
                  </p>
                  <p className="text-[15px] text-[#E2D6F4] leading-[1.6]">{format.description}</p>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <OrbiButton variant="white" onClick={() => navigate('/comunidad')}>
                Explorar formatos de comunidad
                <ArrowRight className="w-4 h-4" />
              </OrbiButton>
            </div>
          </div>
        </div>
      </section>

      {/* 5. ÁREAS Y FORMATOS INTERACTIVOS */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 bg-[#FCF9FE] border-b border-[#EFE9F8] overflow-hidden">
        <div className="max-w-[1260px] mx-auto text-center space-y-6 sm:space-y-8">
          <div className="space-y-2.5 max-w-2xl mx-auto">
            <p className="text-[13px] font-medium uppercase tracking-[0.16em] text-[#8B6CE8]">
              Todo en un solo lugar
            </p>
            <h2 className="font-display text-[32px] sm:text-[42px] font-semibold tracking-[-0.024em] leading-[1.12] text-[#1A0B2E]">
              Clases, asesorías y{' '}
              <span className="font-semibold text-[#7A35B8]">comunidad jurídica.</span>
            </h2>
          </div>

          <OrbiTopicsOrbit topics={ORBI_INTERACTIVE_TOPICS} onNavigate={navigate} />
        </div>
      </section>

      {/* 6. ELIGE CÓMO QUIERES EMPEZAR — Paneles duales con fotografía integrada */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 bg-white">
        <div className="max-w-[1180px] mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <p className="text-[13px] font-medium uppercase tracking-[0.16em] text-[#8B6CE8]">
                Empieza en ORBI
              </p>
              <h2 className="font-display text-[34px] sm:text-[42px] font-semibold tracking-[-0.024em] leading-[1.1] text-[#1A0B2E]">
                Elige cómo quieres empezar.
              </h2>
            </div>
            <p className="text-base sm:text-[17px] text-[#4E455F] leading-[1.65] max-w-md">
              Recorre el panel de estudiante o conoce las herramientas preparadas para abogados y
              docentes.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
            {/* Tarjeta Estudiantes */}
            <div className="bg-[#F3ECFC] border border-[#E6DDF5] rounded-[6px] overflow-hidden flex flex-col justify-between">
              <div className="p-6 sm:p-8 pb-0">
                <div className="overflow-hidden rounded-[4px] border border-[#E6DDF5] aspect-[16/9]">
                  <img
                    src="/assets/aistudio/estudiante_85be92b3.jpg"
                    alt="Estudiante de Derecho trabajando en su computador"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              <div className="p-7 sm:p-9 space-y-6">
                <div className="space-y-3.5">
                  <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-[#55087C]">
                    Para estudiantes y aprendices
                  </p>
                  <h3 className="font-display text-[26px] sm:text-[30px] font-semibold tracking-[-0.02em] leading-[1.16] text-[#1A0B2E]">
                    Organiza tu aprendizaje jurídico y tus solicitudes
                  </h3>
                  <p className="text-[15.5px] sm:text-base text-[#433659] leading-[1.68]">
                    Explora las áreas jurídicas, prueba la pizarra del aula virtual y estructura tus
                    solicitudes de documentos.
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E0D2F6] space-y-2.5 text-[15px] leading-[1.55] text-[#2B044F]">
                  <p>· Aula virtual con pizarra jurídica interactiva</p>
                  <p>· Formulario de solicitud de documentos jurídicos</p>
                  <p>· Espacios preparados para clases, comunidad y mensajería</p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <OrbiButton onClick={() => navigate('/registro?rol=estudiante')}>
                    Registrarme como estudiante
                    <ArrowRight className="w-4 h-4" />
                  </OrbiButton>
                  <OrbiButton variant="secondary" onClick={() => navigate('/estudiante')}>
                    Ver vista previa del panel
                  </OrbiButton>
                </div>
              </div>
            </div>

            {/* Tarjeta Abogados */}
            <div className="bg-[#43076E] text-white border border-[#2B044F] rounded-[6px] overflow-hidden flex flex-col justify-between">
              <div className="p-6 sm:p-8 pb-0">
                <div className="overflow-hidden rounded-[4px] border border-white/15 aspect-[16/9]">
                  <img
                    src="/assets/aistudio/servicios_f2512a09.jpg"
                    alt="Abogado y profesor en entorno profesional moderno"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              <div className="p-7 sm:p-9 space-y-6">
                <div className="space-y-3.5">
                  <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-[#F5D0FE]">
                    Para abogados y profesores
                  </p>
                  <h3 className="font-display text-[26px] sm:text-[30px] font-semibold tracking-[-0.02em] leading-[1.16] text-white">
                    Comparte tu criterio jurídico y estructura tu práctica
                  </h3>
                  <p className="text-[15.5px] sm:text-base text-[#E9E0F7] leading-[1.68]">
                    Prepara tu perfil profesional, define tu disponibilidad y gestiona las
                    herramientas diseñadas para enseñar y asesorar.
                  </p>
                </div>

                <div className="pt-4 border-t border-white/15 space-y-2.5 text-[15px] leading-[1.55] text-[#F3ECFC]">
                  <p>· Autonomía total para definir horarios, clases y servicios</p>
                  <p>· Gestión ordenada de solicitudes y documentos</p>
                  <p>· Vista previa dinámica de tu perfil profesional</p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <OrbiButton variant="fuchsia" onClick={() => navigate('/para-abogados')}>
                    Conocer para abogados
                    <ArrowRight className="w-4 h-4" />
                  </OrbiButton>
                  <OrbiButton variant="outlineWhite" onClick={() => navigate('/abogado')}>
                    Vista previa panel abogado
                  </OrbiButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PREGUNTAS FRECUENTES */}
      <section className="py-16 px-4 sm:px-6 bg-[#FCF9FE] border-t border-[#EFE9F8]">
        <div className="max-w-[820px] mx-auto space-y-8">
          <div className="text-center space-y-2">
            <p className="text-[13px] font-medium uppercase tracking-[0.16em] text-[#8B6CE8]">
              Transparencia
            </p>
            <h2 className="font-display text-[32px] sm:text-[38px] font-semibold tracking-[-0.024em] text-[#1A0B2E] leading-[1.12]">
              Preguntas frecuentes.
            </h2>
          </div>

          <div className="divide-y divide-[#E6DDF5] border-t border-b border-[#E6DDF5] bg-white px-5 sm:px-7 rounded-[6px]">
            {ORBI_FAQ.map((item, idx) => {
              const isOpen = openFaq === idx;
              const panelId = `landing-faq-panel-${idx}`;
              const triggerId = `landing-faq-trigger-${idx}`;
              return (
                <div key={item.question} className="py-5">
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer rounded-[4px] py-0.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6CE8]/50"
                  >
                    <span className="font-display text-[17px] sm:text-[18px] font-medium text-[#1A0B2E] group-hover:text-[#43076E] transition-colors leading-[1.35]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#55087C] shrink-0 transition-transform duration-200 ease-out ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pt-3 pr-2 sm:pr-6 space-y-3 text-[15px] text-[#4E455F] leading-[1.7]">
                        <p>{item.answer}</p>
                        {item.bullets && item.bullets.length > 0 && (
                          <ul className="space-y-2 pl-1">
                            {item.bullets.map((bullet) => (
                              <li key={bullet.label} className="flex items-start gap-2.5">
                                <span
                                  className="mt-2.5 w-1.5 h-1.5 rounded-full bg-[#8B6CE8] shrink-0"
                                  aria-hidden="true"
                                />
                                <span>
                                  <strong className="font-semibold text-[#1A0B2E]">
                                    {bullet.label}
                                  </strong>{' '}
                                  {bullet.text}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                        {item.outro && <p>{item.outro}</p>}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. BANNER FINAL */}
      <section className="py-16 px-4 sm:px-6 bg-white">
        <div className="max-w-[1160px] mx-auto orbi-banner-gradient rounded-[6px] p-8 sm:p-12 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 orbi-editorial-shadow">
          <div className="space-y-2.5 max-w-xl">
            <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-[#F5D0FE]">
              El conocimiento nos acerca
            </p>
            <h2 className="font-display text-[28px] sm:text-[36px] font-semibold tracking-[-0.024em] leading-[1.12]">
              Descubre una nueva forma de conectar con el derecho.
            </h2>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <OrbiButton variant="white" onClick={() => navigate('/solicitar-documento')}>
              Solicitar documento
              <ArrowRight className="w-4 h-4" />
            </OrbiButton>
            <OrbiButton variant="outlineWhite" onClick={() => navigate('/registro')}>
              Crear cuenta
            </OrbiButton>
          </div>
        </div>
      </section>

      <OrbiFooter />
    </div>
  );
}
