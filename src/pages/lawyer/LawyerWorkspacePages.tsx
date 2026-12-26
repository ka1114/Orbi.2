import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  FileText,
  Inbox,
  MessageSquare,
  Plus,
  Search,
  Settings,
  Trash2,
  UserCircle,
  Users,
} from 'lucide-react';
import {
  OrbiButton,
  OrbiConfirmInline,
  OrbiEmptyState,
  OrbiFeedbackBanner,
  OrbiPageHeader,
  OrbiPanel,
  OrbiProgressBar,
  OrbiSegmentedTabs,
  OrbiWorkspaceBanner,
} from '../../components/ui/OrbiPrimitives.tsx';
import { LawyerVideoField } from '../../components/profile/LawyerVideoField.tsx';
import { ProfilePhotoField } from '../../components/profile/ProfilePhotoField.tsx';
import {
  ProfileHeaderOrbitalAccent,
  TileOrbitalAccent,
} from '../../components/visuals/DashboardOrbitalDecor.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useRouter } from '../../context/RouterContext.tsx';
import { DAYS_OF_WEEK, formatShortDate, LEGAL_AREAS } from '../../lib/format.ts';

type LawyerModuleKey = 'requests' | 'agenda' | 'classes' | 'services' | 'documents' | 'profile';

/* ------------------------------------------------------------------ */
/* 1. /abogado                                                         */
/* ------------------------------------------------------------------ */
export function LawyerOverviewPage() {
  const {
    user,
    lawyerProfile,
    lawyerAvailability,
    lawyerClasses,
    lawyerServices,
    documentRequests,
  } = useAuth();
  const { navigate } = useRouter();

  const [activeKey, setActiveKey] = useState<LawyerModuleKey>('requests');
  const [moduleFilter, setModuleFilter] = useState('');

  const greetingName = user.fullName.trim() ? `, ${user.fullName.trim()}` : '';
  const profileChecks = [
    { label: 'Nombre profesional', done: Boolean(user.fullName.trim()) },
    { label: 'Titular o enfoque jurídico', done: Boolean(lawyerProfile.headline.trim()) },
    { label: 'Formación académica', done: Boolean(lawyerProfile.education.trim()) },
    { label: 'Tarjeta profesional', done: Boolean(lawyerProfile.professionalCardNumber.trim()) },
    { label: 'Especialidades definidas', done: lawyerProfile.specialties.length > 0 },
  ];
  const profileDoneCount = profileChecks.filter((c) => c.done).length;
  const activeSlotsCount = lawyerAvailability.filter((s) => !s.isBlocked).length;
  const pausedSlotsCount = lawyerAvailability.filter((s) => s.isBlocked).length;

  const modules: Array<{
    key: LawyerModuleKey;
    title: string;
    status: string;
    meta: string;
    icon: React.ReactNode;
    route: string;
    routeLabel: string;
    subtitle: string;
    tiles: Array<{
      step: string;
      metric: string;
      label: string;
      tone: 'indigo' | 'lilac' | 'mint';
      to: string;
    }>;
  }> = [
    {
      key: 'requests',
      title: 'Solicitudes',
      status: 'Al día',
      meta: '0 pendientes',
      icon: <Inbox className="w-[18px] h-[18px]" strokeWidth={1.7} />,
      route: '/abogado/solicitudes',
      routeLabel: 'Abrir bandeja',
      subtitle: 'Clases, asesorías y encargos.',
      tiles: [
        { step: '1', metric: '0', label: 'Pendientes', tone: 'indigo', to: '/abogado/solicitudes' },
        { step: '2', metric: '0', label: 'Aceptadas', tone: 'lilac', to: '/abogado/solicitudes' },
        { step: '3', metric: '0', label: 'Estudiantes', tone: 'mint', to: '/abogado/estudiantes' },
      ],
    },
    {
      key: 'agenda',
      title: 'Agenda',
      status: lawyerAvailability.length > 0 ? 'Configurada' : 'Pendiente',
      meta: `${lawyerAvailability.length} ${lawyerAvailability.length === 1 ? 'franja' : 'franjas'}`,
      icon: <Calendar className="w-[18px] h-[18px]" strokeWidth={1.7} />,
      route: '/abogado/agenda',
      routeLabel: 'Gestionar',
      subtitle: 'Horarios semanales disponibles.',
      tiles: [
        { step: '1', metric: String(activeSlotsCount), label: 'Activas', tone: 'mint', to: '/abogado/agenda' },
        { step: '2', metric: String(pausedSlotsCount), label: 'Pausadas', tone: 'lilac', to: '/abogado/agenda' },
        { step: '3', metric: String(lawyerAvailability.length), label: 'Total', tone: 'indigo', to: '/abogado/agenda' },
      ],
    },
    {
      key: 'classes',
      title: 'Mis clases',
      status: lawyerClasses.length > 0 ? 'Borradores' : 'Vacío',
      meta: `${lawyerClasses.length} ${lawyerClasses.length === 1 ? 'clase' : 'clases'}`,
      icon: <BookOpen className="w-[18px] h-[18px]" strokeWidth={1.7} />,
      route: '/abogado/clases',
      routeLabel: 'Ver clases',
      subtitle: 'Tutorías individuales y grupales.',
      tiles: [
        { step: '1', metric: String(lawyerClasses.length), label: 'Borradores', tone: 'lilac', to: '/abogado/clases' },
        { step: '2', metric: String(lawyerClasses.filter((c) => c.modality === 'Individual').length), label: 'Individuales', tone: 'indigo', to: '/abogado/clases' },
        { step: '3', metric: String(lawyerClasses.filter((c) => c.modality === 'Grupal').length), label: 'Grupales', tone: 'mint', to: '/abogado/clases' },
      ],
    },
    {
      key: 'services',
      title: 'Servicios',
      status: lawyerServices.length > 0 ? 'Activos' : 'Vacío',
      meta: `${lawyerServices.length} ${lawyerServices.length === 1 ? 'servicio' : 'servicios'}`,
      icon: <Briefcase className="w-[18px] h-[18px]" strokeWidth={1.7} />,
      route: '/abogado/servicios',
      routeLabel: 'Ver servicios',
      subtitle: 'Asesorías y documentos.',
      tiles: [
        { step: '1', metric: String(lawyerServices.length), label: 'Creados', tone: 'lilac', to: '/abogado/servicios' },
        { step: '2', metric: String(lawyerServices.filter((s) => s.modality === 'Virtual').length), label: 'Virtuales', tone: 'indigo', to: '/abogado/servicios' },
        { step: '3', metric: String(lawyerServices.filter((s) => s.modality === 'Documento escrito').length), label: 'Escritos', tone: 'mint', to: '/abogado/servicios' },
      ],
    },
    {
      key: 'documents',
      title: 'Documentos',
      status: documentRequests.length > 0 ? 'En sesión' : 'Vacío',
      meta: `${documentRequests.length} ${documentRequests.length === 1 ? 'registro' : 'registros'}`,
      icon: <FileText className="w-[18px] h-[18px]" strokeWidth={1.7} />,
      route: '/abogado/documentos',
      routeLabel: 'Ver documentos',
      subtitle: 'Solicitudes documentales.',
      tiles: [
        { step: '1', metric: String(documentRequests.length), label: 'Bandeja', tone: 'lilac', to: '/abogado/documentos' },
        { step: '2', metric: String(documentRequests.filter((d) => d.urgency === 'Prioritaria').length), label: 'Prioritarias', tone: 'indigo', to: '/abogado/documentos' },
        { step: '3', metric: '0', label: 'Entregadas', tone: 'mint', to: '/abogado/documentos' },
      ],
    },
    {
      key: 'profile',
      title: 'Mi perfil',
      status: profileDoneCount === 5 ? 'Completo' : 'En progreso',
      meta: `${profileDoneCount}/5 datos`,
      icon: <UserCircle className="w-[18px] h-[18px]" strokeWidth={1.7} />,
      route: '/abogado/perfil',
      routeLabel: 'Editar perfil',
      subtitle: 'Foto, video y credenciales.',
      tiles: [
        { step: '1', metric: `${profileDoneCount}/5`, label: 'Ficha', tone: 'lilac', to: '/abogado/perfil' },
        { step: '2', metric: lawyerProfile.avatarUrl ? 'Lista' : 'Pendiente', label: 'Fotografía', tone: 'indigo', to: '/abogado/perfil' },
        { step: '3', metric: lawyerProfile.introVideoUrl ? 'Listo' : 'Pendiente', label: 'Video', tone: 'mint', to: '/abogado/perfil' },
      ],
    },
  ];

  const filteredModules = modules.filter((m) => {
    const q = moduleFilter.trim().toLowerCase();
    if (!q) return true;
    return m.title.toLowerCase().includes(q) || m.subtitle.toLowerCase().includes(q);
  });

  const activeModule = modules.find((m) => m.key === activeKey) ?? modules[0];

  const tileToneClass = (tone: 'indigo' | 'lilac' | 'mint') =>
    tone === 'indigo'
      ? 'bg-gradient-to-br from-[#F3F4FD] via-[#F8F9FE] to-[#E2E6FA] border-[#DAE0F5]'
      : tone === 'mint'
        ? 'bg-gradient-to-br from-[#F1FBF7] via-[#F7FCFA] to-[#DAF2E8] border-[#D0EAE0]'
        : 'bg-gradient-to-br from-[#F8F3FF] via-[#FCFAFF] to-[#EADEFC] border-[#DFD2F6]';

  return (
    <div className="space-y-7">
      <OrbiPageHeader
        title={`Hola${greetingName}`}
        subtitle="Resumen de tu agenda, solicitudes y perfil profesional."
      />

      {/* Executive Deep-Purple Banner */}
      <div className="orbi-stagger-1">
        <OrbiWorkspaceBanner
          variant="lawyer"
          eyebrow="Espacio profesional"
          title={
            profileDoneCount === 5 && lawyerAvailability.length > 0
              ? 'Tu perfil y agenda están listos'
              : 'Prepara tu perfil y horarios'
          }
          description="Sube tu foto y video de presentación para destacar ante los estudiantes."
          primaryAction={
            <OrbiButton variant="white" size="sm" onClick={() => navigate('/abogado/agenda')}>
              <Calendar className="w-4 h-4" />
              Configurar agenda
            </OrbiButton>
          }
          secondaryAction={
            <OrbiButton variant="outlineWhite" size="sm" onClick={() => navigate('/abogado/perfil')}>
              {profileDoneCount === 5 ? 'Ver perfil' : 'Completar perfil'}
              <ArrowUpRight className="w-4 h-4" />
            </OrbiButton>
          }
          aside={
            <div className="bg-white/14 backdrop-blur-md border border-white/25 rounded-xl p-4 min-w-[248px] grid grid-cols-3 gap-3 text-center shadow-[0_14px_32px_-14px_rgba(14,2,26,0.55),inset_0_1px_0_rgba(255,255,255,0.22)]">
              <div>
                <p className="font-display text-[22px] font-semibold text-white tabular-nums">
                  {profileDoneCount}/5
                </p>
                <p className="text-sm text-white/85 mt-0.5">Perfil</p>
              </div>
              <div className="border-x border-white/20">
                <p className="font-display text-[22px] font-semibold text-white tabular-nums">
                  {lawyerAvailability.length}
                </p>
                <p className="text-sm text-white/85 mt-0.5">Franjas</p>
              </div>
              <div>
                <p className="font-display text-[22px] font-semibold text-white tabular-nums">
                  {lawyerClasses.length + lawyerServices.length}
                </p>
                <p className="text-sm text-white/85 mt-0.5">Oferta</p>
              </div>
            </div>
          }
        />
      </div>

      {/* Asymmetric Master-Detail Operational Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch orbi-stagger-2">
        {/* Left Queue: Operational Areas on soft lilac-tinted surface */}
        <section
          aria-label="Áreas de gestión profesional"
          className="xl:col-span-5 orbi-surface-tinted rounded-[14px] p-5 flex flex-col gap-4"
        >
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-[#8E84A1] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={moduleFilter}
                aria-label="Filtrar áreas de gestión"
                onChange={(e) => setModuleFilter(e.target.value)}
                placeholder="Filtrar área..."
                className="w-full h-10 pl-9 pr-3 text-sm text-[#1A0B2E] placeholder:text-[#8E84A1] bg-white/90 border border-[#E2D6F3] rounded-[8px] shadow-[inset_0_1px_2px_rgba(43,4,79,0.03)] focus:outline-none focus:bg-white focus:border-[#8B6CE8] focus:shadow-[0_0_0_3px_rgba(139,108,232,0.14)] transition-all"
              />
            </div>
            <button
              type="button"
              onClick={() => navigate('/abogado/clases')}
              title="Nueva clase"
              aria-label="Nueva propuesta de clase"
              className="w-10 h-10 rounded-[8px] bg-gradient-to-b from-[#2A0B48] to-[#1A0B2E] hover:from-[#43076E] hover:to-[#2B044F] text-white inline-flex items-center justify-center shadow-[0_8px_18px_-8px_rgba(26,11,46,0.45),inset_0_1px_0_rgba(255,255,255,0.16)] transition-all active:scale-[0.97] shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2 flex-1" role="tablist" aria-label="Centro de atención">
            {filteredModules.length === 0 ? (
              <p className="text-sm text-[#6E6480] text-center py-8">
                Sin coincidencias para “{moduleFilter}”.
              </p>
            ) : (
              filteredModules.map((mod) => {
                const selected = mod.key === activeModule.key;
                return (
                  <button
                    key={mod.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveKey(mod.key)}
                    className={`group w-full text-left px-4 py-3.5 rounded-[10px] border transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer ${
                      selected
                        ? 'bg-white border-[#D4C2F0] shadow-[0_12px_26px_-18px_rgba(43,4,79,0.38),0_3px_10px_-4px_rgba(43,4,79,0.08),inset_0_1px_0_#FFFFFF]'
                        : 'bg-white/55 border-transparent hover:bg-white/90 hover:border-[#E2D5F4] hover:shadow-[0_6px_16px_-12px_rgba(43,4,79,0.18)]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-[9px] inline-flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                          selected
                            ? 'bg-gradient-to-br from-[#3B0866] to-[#230340] text-white orbi-icon-well-active'
                            : 'bg-[#F0E8FC] text-[#43076E] orbi-icon-well-soft'
                        }`}
                      >
                        {mod.icon}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[17px] font-semibold font-display text-[#1A0B2E] truncate leading-snug">
                          {mod.title}
                        </p>
                        <p className="text-sm text-[#5E5470] truncate mt-0.5">
                          {mod.status} · <span className="tabular-nums">{mod.meta}</span>
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                        selected
                          ? 'text-[#2B044F] translate-x-0.5'
                          : 'text-[#B5A9C9] group-hover:text-[#43076E] group-hover:translate-x-0.5'
                      }`}
                    />
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Right Panel: Elevated Selected Operational Detail */}
        <section
          role="tabpanel"
          aria-label={activeModule.title}
          className="xl:col-span-7 orbi-surface-elevated rounded-[14px] p-6 flex flex-col gap-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F4ECFE] to-[#E8DCFA] border border-[#DFD2F6] text-[#2B044F] inline-flex items-center justify-center shrink-0 orbi-icon-well-soft">
                {activeModule.icon}
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-[22px] sm:text-[24px] font-semibold text-[#1A0B2E] leading-tight">
                  {activeModule.title}
                </h2>
                <p className="text-[15px] text-[#5B526B] mt-0.5">
                  {activeModule.subtitle}
                </p>
              </div>
            </div>

            <OrbiButton
              variant="secondary"
              size="sm"
              onClick={() => navigate(activeModule.route)}
            >
              {activeModule.routeLabel}
              <ArrowUpRight className="w-4 h-4" />
            </OrbiButton>
          </div>

          {/* 3 Sculptural Soft-Tinted Operational Summary Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {activeModule.tiles.map((tile) => (
              <button
                key={tile.label}
                type="button"
                onClick={() => navigate(tile.to)}
                className={`group relative overflow-hidden text-left p-4.5 rounded-xl border orbi-tile-depth cursor-pointer flex flex-col justify-between gap-4 min-h-[116px] ${tileToneClass(tile.tone)}`}
              >
                <TileOrbitalAccent tone={tile.tone} />
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="font-display text-[27px] font-semibold text-[#1A0B2E] tabular-nums leading-none">
                    {tile.metric}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#6E6480] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2B044F]" />
                </div>
                <div className="relative z-10 flex items-center gap-2 text-sm text-[#352C44]">
                  <span className="w-6 h-6 rounded-full bg-white/95 border border-white text-[#2B044F] text-xs font-semibold inline-flex items-center justify-center shrink-0 tabular-nums shadow-[0_2px_6px_-2px_rgba(43,4,79,0.16)]">
                    {tile.step}
                  </span>
                  <span className="font-medium truncate">{tile.label}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Contextual Operational Feed */}
          <div className="flex-1 orbi-surface-recessed rounded-xl p-5 flex flex-col justify-between gap-4">
            {activeModule.key === 'requests' && (
              <div className="space-y-3">
                <p className="text-[16px] font-medium text-[#1A0B2E]">Sin solicitudes pendientes</p>
                <div className="pt-2 border-t border-[#EAE4F4] flex flex-wrap gap-5 text-sm font-semibold text-[#43076E]">
                  <button
                    type="button"
                    onClick={() => navigate('/abogado/agenda')}
                    className="hover:underline cursor-pointer"
                  >
                    Configurar agenda →
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/abogado/perfil')}
                    className="hover:underline cursor-pointer"
                  >
                    Completar perfil →
                  </button>
                </div>
              </div>
            )}

            {activeModule.key === 'agenda' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[15px] font-semibold text-[#2B044F]">Franjas activas</p>
                  <button
                    type="button"
                    onClick={() => navigate('/abogado/agenda')}
                    className="text-sm font-semibold text-[#43076E] hover:underline cursor-pointer"
                  >
                    + Agregar
                  </button>
                </div>
                {lawyerAvailability.length === 0 ? (
                  <p className="text-[15.5px] text-[#5B526B] py-2">
                    Aún no tienes horarios definidos.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EAE4F4]">
                    {lawyerAvailability.slice(0, 5).map((slot) => (
                      <div key={slot.id} className="py-3 flex items-center justify-between gap-3 text-[15px]">
                        <span className="font-medium text-[#1A0B2E]">{slot.day}</span>
                        <span className="font-mono text-sm text-[#43076E] tabular-nums">
                          {slot.startTime} – {slot.endTime}
                        </span>
                        <span className="text-sm text-[#5B526B]">
                          {slot.isBlocked ? 'Pausada' : 'Disponible'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeModule.key === 'classes' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[15px] font-semibold text-[#2B044F]">Borradores</p>
                  <button
                    type="button"
                    onClick={() => navigate('/abogado/clases')}
                    className="text-sm font-semibold text-[#43076E] hover:underline cursor-pointer"
                  >
                    + Crear
                  </button>
                </div>
                {lawyerClasses.length === 0 ? (
                  <p className="text-[15.5px] text-[#5B526B] py-2">
                    Sin clases creadas todavía.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EAE4F4]">
                    {lawyerClasses.slice(0, 4).map((cls) => (
                      <div key={cls.id} className="py-3 min-w-0">
                        <p className="text-[16px] font-medium text-[#1A0B2E] truncate">{cls.title}</p>
                        <p className="text-sm text-[#5B526B] mt-0.5">
                          {cls.area} · {cls.modality} · {cls.durationMinutes} min
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeModule.key === 'services' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[15px] font-semibold text-[#2B044F]">Catálogo</p>
                  <button
                    type="button"
                    onClick={() => navigate('/abogado/servicios')}
                    className="text-sm font-semibold text-[#43076E] hover:underline cursor-pointer"
                  >
                    + Añadir
                  </button>
                </div>
                {lawyerServices.length === 0 ? (
                  <p className="text-[15.5px] text-[#5B526B] py-2">
                    Sin servicios creados todavía.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EAE4F4]">
                    {lawyerServices.slice(0, 4).map((srv) => (
                      <div key={srv.id} className="py-3 min-w-0">
                        <p className="text-[16px] font-medium text-[#1A0B2E] truncate">{srv.title}</p>
                        <p className="text-sm text-[#5B526B] mt-0.5">
                          {srv.category} · {srv.modality}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeModule.key === 'documents' && (
              <div className="space-y-3">
                <p className="text-[15px] font-semibold text-[#2B044F]">En bandeja</p>
                {documentRequests.length === 0 ? (
                  <p className="text-[15.5px] text-[#5B526B] py-2">
                    Sin solicitudes documentales.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EAE4F4]">
                    {documentRequests.slice(0, 4).map((req) => (
                      <div key={req.id} className="py-3 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[16px] font-medium text-[#1A0B2E] truncate">{req.title}</p>
                          <p className="text-sm text-[#5B526B] mt-0.5">
                            {req.area} · {formatShortDate(req.createdAt)}
                          </p>
                        </div>
                        <span className="text-sm font-medium text-[#43076E] shrink-0">
                          {req.urgency}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeModule.key === 'profile' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {profileChecks.map((check) => (
                  <div
                    key={check.label}
                    className="flex items-center gap-2.5 text-[15px] py-1"
                  >
                    <CheckCircle2
                      className={`w-[18px] h-[18px] shrink-0 ${
                        check.done ? 'text-[#2B044F]' : 'text-[#C8BDD9]'
                      }`}
                    />
                    <span className={check.done ? 'text-[#1A0B2E] font-medium' : 'text-[#5B526B]'}>
                      {check.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Quick Operational Actions Strip with Subtle Visual Variety */}
      <section aria-label="Acciones frecuentes" className="grid grid-cols-1 sm:grid-cols-3 gap-4 orbi-stagger-3">
        {[
          {
            title: 'Gestionar agenda',
            detail: 'Franjas semanales.',
            to: '/abogado/agenda',
            featured: true,
            icon: <Calendar className="w-[18px] h-[18px]" strokeWidth={1.7} />,
          },
          {
            title: 'Nuevo servicio',
            detail: 'Asesorías y documentos.',
            to: '/abogado/servicios',
            featured: false,
            icon: <Briefcase className="w-[18px] h-[18px]" strokeWidth={1.7} />,
          },
          {
            title: 'Editar perfil',
            detail: 'Foto, video y datos.',
            to: '/abogado/perfil',
            featured: false,
            icon: <UserCircle className="w-[18px] h-[18px]" strokeWidth={1.7} />,
          },
        ].map((item) => (
          <button
            key={item.title}
            type="button"
            onClick={() => navigate(item.to)}
            className={`group text-left rounded-xl px-5 py-4 orbi-interactive-card flex items-center justify-between gap-3 cursor-pointer ${
              item.featured
                ? 'bg-gradient-to-br from-[#F4EEFD] via-[#FBF9FF] to-[#FFFFFF] border border-[#D8C7F0] shadow-[0_12px_26px_-18px_rgba(43,4,79,0.28),inset_0_1px_0_#FFFFFF]'
                : 'orbi-surface-card hover:border-[#C5B3E6]'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span
                className={`w-10 h-10 rounded-[9px] inline-flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                  item.featured
                    ? 'bg-gradient-to-br from-[#3B0866] to-[#230340] text-white orbi-icon-well-active'
                    : 'bg-gradient-to-br from-[#F6F1FC] to-[#ECE2FA] text-[#2B044F] orbi-icon-well-soft'
                }`}
              >
                {item.icon}
              </span>
              <div className="min-w-0">
                <p className="text-[16px] font-semibold font-display text-[#1A0B2E] truncate">
                  {item.title}
                </p>
                <p className="text-sm text-[#5B526B] truncate">{item.detail}</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#A99AC2] group-hover:text-[#2B044F] group-hover:translate-x-1 transition-all duration-150 shrink-0" />
          </button>
        ))}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. /abogado/solicitudes                                             */
/* ------------------------------------------------------------------ */
export function LawyerRequestsPage() {
  const { navigate } = useRouter();
  const [tab, setTab] = useState<'pending' | 'accepted' | 'history'>('pending');

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/abogado' }, { label: 'Solicitudes' }]}
        onNavigate={navigate}
        kicker="Gestión académica"
        title="Solicitudes recibidas"
        subtitle="Administra peticiones de clases, asesorías jurídicas y revisión de documentos en orden cronológico."
      />

      <OrbiSegmentedTabs
        ariaLabel="Estado de solicitudes"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'pending', label: 'Pendientes' },
          { id: 'accepted', label: 'Aceptadas' },
          { id: 'history', label: 'Historial' },
        ]}
      />

      <OrbiEmptyState
        icon={<Inbox className="w-4 h-4" />}
        title="No hay solicitudes en esta bandeja"
        description="Cuando recibas una nueva solicitud, podrás revisarla y responderla desde este espacio."
        action={
          <OrbiButton variant="secondary" onClick={() => navigate('/abogado/perfil')}>
            Revisar perfil profesional
          </OrbiButton>
        }
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. /abogado/agenda                                                  */
/* ------------------------------------------------------------------ */
export function LawyerAgendaPage() {
  const {
    lawyerAvailability,
    addAvailabilitySlot,
    removeAvailabilitySlot,
    toggleAvailabilityBlocked,
  } = useAuth();
  const { navigate } = useRouter();

  const [day, setDay] = useState('Lunes');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice(null);

    if (startTime >= endTime) {
      setError('La hora final debe ser posterior a la hora de inicio.');
      return;
    }

    const overlaps = lawyerAvailability.some(
      (slot) => slot.day === day && startTime < slot.endTime && endTime > slot.startTime,
    );
    if (overlaps) {
      setError(`Ya existe una franja que se cruza con ${day} (${startTime} – ${endTime}).`);
      return;
    }

    addAvailabilitySlot({ day, startTime, endTime, isBlocked: false });
    setNotice(`Franja agregada: ${day} de ${startTime} a ${endTime}.`);
  };

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/abogado' }, { label: 'Agenda' }]}
        onNavigate={navigate}
        kicker="Gestión académica"
        title="Agenda y disponibilidad"
        subtitle="Define libremente los días y horarios en los que deseas habilitar sesiones virtuales."
      />

      {notice && (
        <OrbiFeedbackBanner
          tone="success"
          title={notice}
          onDismiss={() => setNotice(null)}
        />
      )}

      <OrbiPanel kicker="Nueva franja" title="Agregar horario disponible">
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div className="space-y-1.5">
            <label htmlFor="ag-day" className="text-[15px] font-medium text-[#1A0B2E]">
              Día
            </label>
            <select
              id="ag-day"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
            >
              {DAYS_OF_WEEK.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="ag-start" className="text-[15px] font-medium text-[#1A0B2E]">
              Hora inicio
            </label>
            <input
              id="ag-start"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="ag-end" className="text-[15px] font-medium text-[#1A0B2E]">
              Hora fin
            </label>
            <input
              id="ag-end"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
            />
          </div>
          <OrbiButton type="submit">
            <Plus className="w-4 h-4" />
            Agregar franja
          </OrbiButton>
        </form>
        {error && (
          <div className="mt-3">
            <OrbiFeedbackBanner
              tone="error"
              title="No se pudo agregar la franja"
              description={error}
              onDismiss={() => setError('')}
            />
          </div>
        )}
      </OrbiPanel>

      {lawyerAvailability.length === 0 ? (
        <OrbiEmptyState
          icon={<Calendar className="w-4 h-4" />}
          title="Tu agenda aún no tiene franjas configuradas"
          description="Agrega los bloques semanales en los que prefieres dictar clases o atender asesorías."
        />
      ) : (
        <OrbiPanel title="Franjas configuradas">
          <div className="divide-y divide-[#EFE9F8]">
            {lawyerAvailability.map((slot) => (
              <div key={slot.id} className="py-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-[16px] font-semibold text-[#1A0B2E]">{slot.day}</span>
                    <span className="font-mono text-sm text-[#43076E] tabular-nums">
                      {slot.startTime} – {slot.endTime}
                    </span>
                    <span className="text-[#D4C7EA]" aria-hidden="true">·</span>
                    <span
                      className={`text-sm font-medium ${
                        slot.isBlocked ? 'text-[#6E6480]' : 'text-[#55087C]'
                      }`}
                    >
                      {slot.isBlocked ? 'Pausada' : 'Disponible'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <OrbiButton
                      size="sm"
                      variant="secondary"
                      onClick={() => toggleAvailabilityBlocked(slot.id)}
                    >
                      {slot.isBlocked ? 'Habilitar' : 'Pausar'}
                    </OrbiButton>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(slot.id)}
                      aria-label={`Eliminar franja de ${slot.day} ${slot.startTime} a ${slot.endTime}`}
                      title="Eliminar franja"
                      className="p-2 text-[#5B526B] hover:text-red-600 hover:bg-red-50 rounded-[4px] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {confirmDeleteId === slot.id && (
                  <OrbiConfirmInline
                    message="¿Eliminar esta franja horaria?"
                    onConfirm={() => {
                      removeAvailabilitySlot(slot.id);
                      setConfirmDeleteId(null);
                      setNotice('Franja eliminada de tu agenda.');
                    }}
                    onCancel={() => setConfirmDeleteId(null)}
                  />
                )}
              </div>
            ))}
          </div>
        </OrbiPanel>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. /abogado/estudiantes                                             */
/* ------------------------------------------------------------------ */
export function LawyerStudentsPage() {
  const { navigate } = useRouter();

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/abogado' }, { label: 'Estudiantes' }]}
        onNavigate={navigate}
        kicker="Gestión académica"
        title="Estudiantes"
        subtitle="Listado de estudiantes que han tomado clases o mentorías contigo."
      />

      <OrbiEmptyState
        icon={<Users className="w-4 h-4" />}
        title="Todavía no hay estudiantes vinculados"
        description="Cuando comiences a impartir sesiones en ORBI, aquí podrás consultar el seguimiento académico de tus estudiantes."
        action={
          <OrbiButton variant="secondary" onClick={() => navigate('/abogado/clases')}>
            Preparar propuestas de clase
          </OrbiButton>
        }
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. /abogado/clases                                                  */
/* ------------------------------------------------------------------ */
export function LawyerClassesPage() {
  const { lawyerClasses, addLawyerClass, removeLawyerClass } = useAuth();
  const { navigate } = useRouter();
  const [title, setTitle] = useState('');
  const [area, setArea] = useState('Derecho Constitucional');
  const [modality, setModality] = useState<'Individual' | 'Grupal'>('Individual');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice(null);

    if (!title.trim()) {
      setError('Escribe un título para tu propuesta de clase.');
      return;
    }

    addLawyerClass({
      title: title.trim(),
      area,
      modality,
      durationMinutes,
      description: description.trim(),
    });
    setNotice(`Clase guardada: “${title.trim()}”.`);
    setTitle('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/abogado' }, { label: 'Mis clases' }]}
        onNavigate={navigate}
        kicker="Gestión académica"
        title="Mis clases y tutorías"
        subtitle="Estructura borradores de clases individuales o módulos académicos listos para publicar."
      />

      {notice && (
        <OrbiFeedbackBanner tone="success" title={notice} onDismiss={() => setNotice(null)} />
      )}

      <OrbiPanel kicker="Nueva propuesta" title="Estructurar una clase">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="cls-title" className="text-[15px] font-medium text-[#1A0B2E]">
                Título de la clase *
              </label>
              <input
                id="cls-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Taller práctico de acción de tutela y precedentes"
                className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cls-area" className="text-[15px] font-medium text-[#1A0B2E]">
                Área jurídica
              </label>
              <select
                id="cls-area"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
              >
                {LEGAL_AREAS.filter((a) => a !== 'Todas').map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="cls-modality" className="text-[15px] font-medium text-[#1A0B2E]">
                Modalidad
              </label>
              <select
                id="cls-modality"
                value={modality}
                onChange={(e) => setModality(e.target.value as 'Individual' | 'Grupal')}
                className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
              >
                <option value="Individual">Individual</option>
                <option value="Grupal">Grupal</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cls-duration" className="text-[15px] font-medium text-[#1A0B2E]">
                Duración (minutos)
              </label>
              <select
                id="cls-duration"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
              >
                <option value={45}>45 minutos</option>
                <option value={60}>60 minutos</option>
                <option value={90}>90 minutos</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cls-desc" className="text-[15px] font-medium text-[#1A0B2E]">
              Objetivos y temario breve
            </label>
            <textarea
              id="cls-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Temas principales que abordarás en la sesión..."
              className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
            />
          </div>

          {error && (
            <OrbiFeedbackBanner
              tone="error"
              title="Falta información para guardar"
              description={error}
              onDismiss={() => setError('')}
            />
          )}

          <OrbiButton type="submit">
            <Plus className="w-4 h-4" />
            Guardar borrador de clase
          </OrbiButton>
        </form>
      </OrbiPanel>

      {lawyerClasses.length === 0 ? (
        <OrbiEmptyState
          icon={<BookOpen className="w-4 h-4" />}
          title="Todavía no has creado propuestas de clase"
          description="Usa el formulario superior para preparar tus primeras clases o tutorías."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lawyerClasses.map((cls) => (
            <OrbiPanel key={cls.id} className="p-5 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#55087C]">
                    {cls.area} · {cls.modality}
                  </span>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(cls.id)}
                    aria-label={`Eliminar clase ${cls.title}`}
                    title="Eliminar clase"
                    className="p-1.5 text-[#5B526B] hover:text-red-600 hover:bg-red-50 rounded-[4px] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="font-display text-[20px] font-semibold leading-[1.22] tracking-[-0.016em] text-[#1A0B2E]">
                  {cls.title}
                </h3>
                {cls.description && (
                  <p className="text-[15.5px] text-[#4E455F] leading-relaxed">{cls.description}</p>
                )}
                {confirmDeleteId === cls.id && (
                  <OrbiConfirmInline
                    message="¿Eliminar este borrador de clase?"
                    onConfirm={() => {
                      removeLawyerClass(cls.id);
                      setConfirmDeleteId(null);
                      setNotice('Borrador de clase eliminado.');
                    }}
                    onCancel={() => setConfirmDeleteId(null)}
                  />
                )}
              </div>
              <p className="text-sm text-[#6E6480] border-t border-[#F2EDF9] pt-2.5 tabular-nums">
                {cls.durationMinutes} min · Borrador
              </p>
            </OrbiPanel>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. /abogado/servicios                                               */
/* ------------------------------------------------------------------ */
export function LawyerServicesPage() {
  const { lawyerServices, addLawyerService, removeLawyerService } = useAuth();
  const { navigate } = useRouter();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Asesoría jurídica');
  const [specialty, setSpecialty] = useState('Derecho Civil');
  const [modality, setModality] = useState<'Virtual' | 'Documento escrito'>('Virtual');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice(null);

    if (!title.trim()) {
      setError('Escribe un nombre para el servicio jurídico.');
      return;
    }

    addLawyerService({
      title: title.trim(),
      category,
      specialty,
      modality,
      description: description.trim(),
    });
    setNotice(`Servicio guardado: “${title.trim()}”.`);
    setTitle('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/abogado' }, { label: 'Servicios' }]}
        onNavigate={navigate}
        kicker="Servicios y comunicación"
        title="Mis servicios jurídicos"
        subtitle="Define los servicios de asesoría, mentoría o elaboración documental que ofrecerás en ORBI."
      />

      {notice && (
        <OrbiFeedbackBanner tone="success" title={notice} onDismiss={() => setNotice(null)} />
      )}

      <OrbiPanel kicker="Nuevo servicio" title="Estructurar servicio profesional">
        <form onSubmit={handleCreate} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="srv-title" className="text-[15px] font-medium text-[#1A0B2E]">
                Nombre del servicio *
              </label>
              <input
                id="srv-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Revisión integral de contrato comercial"
                className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="srv-category" className="text-[15px] font-medium text-[#1A0B2E]">
                Categoría
              </label>
              <select
                id="srv-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
              >
                <option value="Asesoría jurídica">Asesoría jurídica</option>
                <option value="Mentoría práctica">Mentoría práctica</option>
                <option value="Elaboración de documentos">Elaboración de documentos</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="srv-specialty" className="text-[15px] font-medium text-[#1A0B2E]">
                Especialidad
              </label>
              <select
                id="srv-specialty"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
              >
                {LEGAL_AREAS.filter((a) => a !== 'Todas').map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="srv-modality" className="text-[15px] font-medium text-[#1A0B2E]">
                Formato de entrega
              </label>
              <select
                id="srv-modality"
                value={modality}
                onChange={(e) => setModality(e.target.value as 'Virtual' | 'Documento escrito')}
                className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
              >
                <option value="Virtual">Sesión virtual</option>
                <option value="Documento escrito">Documento escrito</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="srv-desc" className="text-[15px] font-medium text-[#1A0B2E]">
              Alcance del servicio
            </label>
            <textarea
              id="srv-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Qué incluye este servicio y qué insumos requiere..."
              className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
            />
          </div>

          {error && (
            <OrbiFeedbackBanner
              tone="error"
              title="Falta información para guardar"
              description={error}
              onDismiss={() => setError('')}
            />
          )}

          <OrbiButton type="submit">
            <Plus className="w-4 h-4" />
            Guardar servicio
          </OrbiButton>
        </form>
      </OrbiPanel>

      {lawyerServices.length === 0 ? (
        <OrbiEmptyState
          icon={<Briefcase className="w-4 h-4" />}
          title="No has configurado servicios todavía"
          description="Agrega arriba tus líneas de atención profesional para prepararlas en tu panel."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lawyerServices.map((srv) => (
            <OrbiPanel key={srv.id} className="p-5 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#43076E]">
                    {srv.category} · {srv.specialty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(srv.id)}
                    aria-label={`Eliminar servicio ${srv.title}`}
                    title="Eliminar servicio"
                    className="p-1.5 text-[#5B526B] hover:text-red-600 hover:bg-red-50 rounded-[4px] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="font-display text-[20px] font-semibold leading-[1.22] tracking-[-0.016em] text-[#1A0B2E]">
                  {srv.title}
                </h3>
                {srv.description && (
                  <p className="text-[15.5px] text-[#4E455F] leading-relaxed">{srv.description}</p>
                )}
                {confirmDeleteId === srv.id && (
                  <OrbiConfirmInline
                    message="¿Eliminar este servicio?"
                    onConfirm={() => {
                      removeLawyerService(srv.id);
                      setConfirmDeleteId(null);
                      setNotice('Servicio eliminado.');
                    }}
                    onCancel={() => setConfirmDeleteId(null)}
                  />
                )}
              </div>
              <p className="text-sm text-[#6E6480] border-t border-[#EFE9F8] pt-2.5">
                Entrega: {srv.modality}
              </p>
            </OrbiPanel>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 7. /abogado/documentos                                              */
/* ------------------------------------------------------------------ */
export function LawyerDocumentsPage() {
  const { documentRequests } = useAuth();
  const { navigate } = useRouter();

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/abogado' }, { label: 'Documentos' }]}
        onNavigate={navigate}
        kicker="Servicios y comunicación"
        title="Gestión de documentos jurídicos"
        subtitle="Espacio destinado a revisar solicitudes documentales asignadas y entregar minutas revisadas."
      />

      {documentRequests.length === 0 ? (
        <OrbiEmptyState
          icon={<FileText className="w-4 h-4" />}
          title="No hay solicitudes documentales asignadas"
          description="Cuando recibas una nueva solicitud, podrás gestionarla desde este espacio."
        />
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-[#5B526B]">
            Solicitudes registradas temporalmente en esta sesión:
          </p>
          {documentRequests.map((req) => (
            <OrbiPanel key={req.id} className="p-5 space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5 text-sm text-[#6E6480]">
                <span className="font-medium text-[#43076E]">{req.documentType}</span>
                <span aria-hidden="true">·</span>
                <span>{req.area}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatShortDate(req.createdAt)}</span>
              </div>
              <h3 className="font-display text-[20px] font-semibold leading-[1.22] tracking-[-0.016em] text-[#1A0B2E]">
                {req.title}
              </h3>
              <p className="text-[15.5px] text-[#4E455F] leading-relaxed">{req.summary}</p>
            </OrbiPanel>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 8. /abogado/mensajes                                                */
/* ------------------------------------------------------------------ */
export function LawyerMessagesPage() {
  const { navigate } = useRouter();
  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/abogado' }, { label: 'Mensajes' }]}
        onNavigate={navigate}
        kicker="Servicios y comunicación"
        title="Mensajes"
        subtitle="Canal directo para resolver dudas previas con estudiantes o solicitantes antes de cada sesión."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <OrbiPanel className="lg:col-span-4 space-y-3" title="Hilos recientes">
          <div className="py-10 text-center space-y-2">
            <MessageSquare className="w-5 h-5 text-[#8B6CE8] mx-auto" />
            <p className="text-sm text-[#5B526B]">Sin mensajes por ahora.</p>
          </div>
        </OrbiPanel>

        <div className="lg:col-span-8">
          <OrbiEmptyState
            icon={<MessageSquare className="w-4 h-4" />}
            title="Aquí aparecerán tus conversaciones"
            description="Cuando un estudiante o solicitante inicie contacto contigo, podrás responder desde este espacio."
          />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 9. /abogado/perfil                                                  */
/* ------------------------------------------------------------------ */
export function LawyerProfilePage() {
  const { user, lawyerProfile, updateLawyerProfile, updateDisplayName } = useAuth();
  const { navigate } = useRouter();
  const [fullName, setFullName] = useState(user.fullName);
  const [headline, setHeadline] = useState(lawyerProfile.headline);
  const [education, setEducation] = useState(lawyerProfile.education);
  const [professionalCardNumber, setProfessionalCardNumber] = useState(
    lawyerProfile.professionalCardNumber,
  );
  const [experienceYears, setExperienceYears] = useState(lawyerProfile.experienceYears);
  const [languages, setLanguages] = useState(lawyerProfile.languages);
  const [hourlyRateLabel, setHourlyRateLabel] = useState(lawyerProfile.hourlyRateLabel);
  const [bio, setBio] = useState(lawyerProfile.bio);
  const [specialties, setSpecialties] = useState<string[]>(lawyerProfile.specialties);
  const [saved, setSaved] = useState(false);

  const completedFields = [
    fullName.trim(),
    headline.trim(),
    education.trim(),
    professionalCardNumber.trim(),
    specialties.length > 0 ? 'ok' : '',
  ].filter(Boolean).length;

  const toggleSpecialty = (area: string) => {
    setSpecialties((prev) =>
      prev.includes(area) ? prev.filter((item) => item !== area) : [...prev, area],
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim()) {
      updateDisplayName(fullName.trim());
    }
    updateLawyerProfile({
      headline,
      education,
      professionalCardNumber,
      experienceYears,
      languages,
      hourlyRateLabel,
      bio,
      specialties,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const previewInitials = (() => {
    const parts = (fullName.trim() || 'AB').split(/\s+/).filter(Boolean);
    return parts.length > 1
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : parts[0].slice(0, 2).toUpperCase();
  })();

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/abogado' }, { label: 'Perfil' }]}
        onNavigate={navigate}
        title="Perfil de abogado"
        subtitle="Tu foto, video de presentación y credenciales."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Profile Photo Panel */}
          <OrbiPanel>
            <ProfilePhotoField
              displayName={fullName || user.fullName}
              fallbackInitials="AB"
              avatarUrl={lawyerProfile.avatarUrl}
              avatarFileName={lawyerProfile.avatarFileName}
              onSave={(media) =>
                updateLawyerProfile({
                  avatarUrl: media?.url ?? '',
                  avatarFileName: media?.fileName ?? '',
                })
              }
            />
          </OrbiPanel>

          {/* Exclusive Presentation Video Section (Lawyers ONLY) */}
          <OrbiPanel
            title="Video de presentación"
            action={
              lawyerProfile.introVideoUrl ? (
                <span className="text-sm font-medium text-[#55087C]">Publicado en tu ficha</span>
              ) : undefined
            }
          >
            <LawyerVideoField
              videoUrl={lawyerProfile.introVideoUrl}
              videoFileName={lawyerProfile.introVideoFileName}
              videoSize={lawyerProfile.introVideoSize}
              onSave={(media) =>
                updateLawyerProfile({
                  introVideoUrl: media?.url ?? '',
                  introVideoFileName: media?.fileName ?? '',
                  introVideoMime: media?.mimeType ?? '',
                  introVideoSize: media?.size ?? 0,
                })
              }
            />
          </OrbiPanel>

          {/* Professional Credentials Form */}
          <OrbiPanel>
            <div className="mb-6 pb-5 border-b border-[#EFE9F8]">
              <OrbiProgressBar
                completed={completedFields}
                total={5}
                label="Progreso de tu ficha"
              />
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label htmlFor="lw-fullname" className="text-[15px] font-medium text-[#1A0B2E]">
                    Nombre completo
                  </label>
                  <input
                    id="lw-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Tu nombre profesional"
                    className="orbi-input w-full px-4 py-3 text-[16px] text-[#1A0B2E]"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="lw-headline" className="text-[15px] font-medium text-[#1A0B2E]">
                    Titular o enfoque
                  </label>
                  <input
                    id="lw-headline"
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="Ej. Abogado en Derecho Laboral"
                    className="orbi-input w-full px-4 py-3 text-[16px] text-[#1A0B2E]"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="lw-education" className="text-[15px] font-medium text-[#1A0B2E]">
                    Formación académica
                  </label>
                  <input
                    id="lw-education"
                    type="text"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    placeholder="Universidad y posgrados"
                    className="orbi-input w-full px-4 py-3 text-[16px] text-[#1A0B2E]"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="lw-card" className="text-[15px] font-medium text-[#1A0B2E]">
                    Tarjeta profesional
                  </label>
                  <input
                    id="lw-card"
                    type="text"
                    value={professionalCardNumber}
                    onChange={(e) => setProfessionalCardNumber(e.target.value)}
                    placeholder="Número de registro"
                    className="orbi-input w-full px-4 py-3 text-[16px] text-[#1A0B2E]"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="lw-exp" className="text-[15px] font-medium text-[#1A0B2E]">
                    Experiencia
                  </label>
                  <input
                    id="lw-exp"
                    type="text"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    placeholder="Ej. 5 años"
                    className="orbi-input w-full px-4 py-3 text-[16px] text-[#1A0B2E]"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="lw-rate" className="text-[15px] font-medium text-[#1A0B2E]">
                    Tarifa base por hora
                  </label>
                  <input
                    id="lw-rate"
                    type="text"
                    value={hourlyRateLabel}
                    onChange={(e) => setHourlyRateLabel(e.target.value)}
                    placeholder="Ej. $90.000 COP / hora"
                    className="orbi-input w-full px-4 py-3 text-[16px] text-[#1A0B2E]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="lw-lang" className="text-[15px] font-medium text-[#1A0B2E]">
                  Idiomas
                </label>
                <input
                  id="lw-lang"
                  type="text"
                  value={languages}
                  onChange={(e) => setLanguages(e.target.value)}
                  placeholder="Ej. Español, Inglés"
                  className="orbi-input w-full px-4 py-3 text-[16px] text-[#1A0B2E]"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="lw-bio" className="text-[15px] font-medium text-[#1A0B2E]">
                  Biografía breve
                </label>
                <textarea
                  id="lw-bio"
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Trayectoria y metodología de enseñanza..."
                  className="orbi-input w-full px-4 py-3 text-[16px] text-[#1A0B2E]"
                />
              </div>

              <fieldset className="space-y-2.5">
                <legend className="text-[15px] font-medium text-[#1A0B2E]">Especialidades</legend>
                <div className="flex flex-wrap gap-2">
                  {LEGAL_AREAS.filter((a) => a !== 'Todas').map((area) => {
                    const active = specialties.includes(area);
                    return (
                      <button
                        key={area}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleSpecialty(area)}
                        className={`px-3.5 py-2 text-sm rounded-[8px] border transition-all duration-150 cursor-pointer ${
                          active
                            ? 'bg-gradient-to-b from-[#4F0A82] to-[#3B0663] text-white border-transparent shadow-[0_6px_14px_-8px_rgba(67,7,110,0.45)]'
                            : 'bg-white text-[#4E455F] border-[#E2D7F3] hover:border-[#8B6CE8] shadow-[0_2px_6px_-4px_rgba(43,4,79,0.08)]'
                        }`}
                      >
                        {area}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <OrbiButton type="submit">
                  <UserCircle className="w-4 h-4" />
                  Guardar perfil
                </OrbiButton>
                {saved && (
                  <span role="status" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#43076E]">
                    <CheckCircle2 className="w-4 h-4" />
                    Cambios guardados
                  </span>
                )}
              </div>
            </form>
          </OrbiPanel>
        </div>

        {/* Live Dynamic Public Profile Preview */}
        <OrbiPanel
          variant="elevated"
          className="lg:col-span-5 lg:sticky lg:top-24 overflow-hidden"
          noPadding
        >
          {/* Subtle tinted orbital header inside preview card */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#F6F0FE] via-[#FAF7FF] to-[#FFFFFF] px-6 pt-6 pb-5 border-b border-[#EFE9F8]">
            <ProfileHeaderOrbitalAccent />
            <div className="relative z-10 space-y-4">
              <div>
                <p className="text-sm font-medium text-[#7D6AB5]">Vista pública</p>
                <h2 className="font-display text-[22px] sm:text-[24px] font-semibold text-[#1A0B2E] leading-[1.24] tracking-[-0.018em]">
                  Tu ficha
                </h2>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white bg-[#F3ECFC] text-[#43076E] flex items-center justify-center shrink-0 shadow-[0_10px_22px_-10px_rgba(67,7,110,0.34)]">
                  {lawyerProfile.avatarUrl ? (
                    <img
                      src={lawyerProfile.avatarUrl}
                      alt={`Fotografía de ${fullName || 'abogado'}`}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <span className="font-display text-[20px] font-semibold select-none">
                      {previewInitials}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-display text-[22px] font-semibold leading-[1.2] tracking-[-0.018em] text-[#1A0B2E] truncate">
                    {fullName.trim() || 'Nombre pendiente'}
                  </p>
                  <p className="text-[15px] text-[#55087C] mt-0.5">
                    {headline.trim() || 'Titular pendiente'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {lawyerProfile.introVideoUrl && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-[#43076E]">Video de presentación</p>
                <div className="overflow-hidden rounded-[12px] border border-[#DFD2F2] bg-[#160728] shadow-[0_14px_28px_-18px_rgba(22,7,40,0.48)]">
                  <video
                    key={lawyerProfile.introVideoUrl}
                    src={lawyerProfile.introVideoUrl}
                    controls
                    preload="metadata"
                    playsInline
                    className="w-full max-h-[240px] object-contain bg-[#160728]"
                  />
                </div>
              </div>
            )}

            <p className="text-[15px] text-[#4E455F] leading-[1.6]">
              {bio.trim() || 'Tu biografía aparecerá aquí.'}
            </p>

            {specialties.length > 0 && (
              <p className="text-sm font-medium text-[#55087C]">
                {specialties.join(' · ')}
              </p>
            )}

            <div className="pt-4 border-t border-[#EFE9F8] space-y-2 text-[15px] text-[#4E455F]">
              <p>
                <strong className="text-[#1A0B2E]">Formación:</strong>{' '}
                {education.trim() || 'Sin definir'}
              </p>
              <p>
                <strong className="text-[#1A0B2E]">Experiencia:</strong>{' '}
                {experienceYears.trim() || 'Sin definir'}
              </p>
              <p>
                <strong className="text-[#1A0B2E]">Tarjeta:</strong>{' '}
                {professionalCardNumber.trim() || 'Pendiente'}
              </p>
              <p>
                <strong className="text-[#1A0B2E]">Tarifa:</strong>{' '}
                {hourlyRateLabel.trim() || 'Por definir'}
              </p>
            </div>

            <div className="pt-2">
              <OrbiButton
                type="button"
                variant="secondary"
                size="sm"
                className="w-full"
                onClick={() => navigate('/profesores')}
              >
                Ver vista pública en Profesores
                <ArrowUpRight className="w-4 h-4" />
              </OrbiButton>
            </div>
          </div>
        </OrbiPanel>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 10. /abogado/configuracion                                          */
/* ------------------------------------------------------------------ */
export function LawyerSettingsPage() {
  const { preferences, updatePreferences, signOutLocal, user } = useAuth();
  const { navigate } = useRouter();

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/abogado' }, { label: 'Configuración' }]}
        onNavigate={navigate}
        kicker="Cuenta profesional"
        title="Configuración del panel abogado"
        subtitle="Ajusta la modalidad predeterminada de atención y tus preferencias de notificación."
      />

      <OrbiPanel title="Modalidad y avisos" className="space-y-4">
        <div className="space-y-1.5 max-w-sm">
          <label htmlFor="lw-modality" className="text-[15px] font-medium text-[#1A0B2E]">
            Modalidad predeterminada
          </label>
          <select
            id="lw-modality"
            value={preferences.defaultModality}
            onChange={(e) =>
              updatePreferences({
                defaultModality: e.target.value as 'Virtual sincrónica' | 'Mixta',
              })
            }
            className="orbi-input w-full px-3.5 py-2.5 text-[15px] text-[#1A0B2E]"
          >
            <option value="Virtual sincrónica">Virtual sincrónica</option>
            <option value="Mixta">Mixta (sesión + documentos)</option>
          </select>
        </div>

        <label className="flex items-center justify-between gap-4 py-2.5 border-t border-[#EFE9F8] cursor-pointer">
          <span className="text-[15.5px] text-[#1A0B2E]">
            Recibir alertas cuando se habilite la recepción de solicitudes
          </span>
          <input
            type="checkbox"
            checked={preferences.emailNotifications}
            onChange={(e) => updatePreferences({ emailNotifications: e.target.checked })}
            className="w-4 h-4 accent-[#43076E]"
          />
        </label>
      </OrbiPanel>

      <OrbiPanel title="Cuenta y sesión" className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[15.5px] font-medium text-[#1A0B2E]">Cuenta de abogado / profesor</p>
          <p className="text-sm text-[#5B526B]">
            {user.email ? `Sesión iniciada como ${user.email}.` : 'Administra tu sesión activa en ORBI.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {user.isAuthenticated && (
            <OrbiButton
              variant="danger"
              onClick={() => {
                signOutLocal();
                navigate('/');
              }}
            >
              Cerrar sesión
            </OrbiButton>
          )}
        </div>
      </OrbiPanel>
    </div>
  );
}
