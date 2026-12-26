import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  Compass,
  FileText,
  MessageSquare,
  MonitorPlay,
  Plus,
  Search,
  Trash2,
  UserCircle,
  Users,
} from 'lucide-react';
import {
  OrbiButton,
  OrbiConfirmInline,
  OrbiEmptyState,
  OrbiFeedbackBanner,
  OrbiFilterChips,
  OrbiPageHeader,
  OrbiPanel,
  OrbiProgressBar,
  OrbiSegmentedTabs,
  OrbiWorkspaceBanner,
} from '../../components/ui/OrbiPrimitives.tsx';
import { ProfilePhotoField } from '../../components/profile/ProfilePhotoField.tsx';
import { TileOrbitalAccent } from '../../components/visuals/DashboardOrbitalDecor.tsx';
import { CommunitySpacesGrid } from '../community/CommunitySpacePages.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useRouter } from '../../context/RouterContext.tsx';
import { COMMUNITY_SPACES } from '../../data/orbiCommunity.ts';
import {
  ORBI_DOCUMENT_TYPES,
  ORBI_LEGAL_SERVICE_CATEGORIES,
} from '../../data/orbiInstitutional.ts';
import { formatShortDate, LEGAL_AREAS } from '../../lib/format.ts';
import { orbiDataService } from '../../services/orbiDataService.ts';

type StudentModuleKey = 'classes' | 'services' | 'documents' | 'community' | 'profile';

/* ------------------------------------------------------------------ */
/* 1. /estudiante                                                      */
/* ------------------------------------------------------------------ */
export function StudentOverviewPage() {
  const { user, studentProfile, documentRequests, scheduledClasses } = useAuth();
  const { navigate } = useRouter();

  const [activeKey, setActiveKey] = useState<StudentModuleKey>('classes');
  const [moduleFilter, setModuleFilter] = useState('');

  const greetingName = user.fullName.trim() ? `, ${user.fullName.trim()}` : '';
  const profileChecks = [
    { label: 'Nombre completo', done: Boolean(user.fullName.trim()) },
    { label: 'Universidad', done: Boolean(studentProfile.university.trim()) },
    { label: 'Semestre o nivel', done: Boolean(studentProfile.semester.trim()) },
    { label: 'Ciudad', done: Boolean(studentProfile.city.trim()) },
    { label: 'Áreas jurídicas de interés', done: studentProfile.interests.length > 0 },
  ];
  const profileDoneCount = profileChecks.filter((c) => c.done).length;
  const urgentDocCount = documentRequests.filter((d) => d.urgency === 'Prioritaria').length;
  const upcomingClassesCount = scheduledClasses.filter(
    (c) => c.status === 'Programada' || c.status === 'Confirmada',
  ).length;
  const completedClassesCount = scheduledClasses.filter((c) => c.status === 'Completada').length;

  const modules: Array<{
    key: StudentModuleKey;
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
      tone: 'lilac' | 'sky' | 'mint';
      to: string;
    }>;
  }> = [
    {
      key: 'classes',
      title: 'Clases',
      status: upcomingClassesCount > 0 ? 'Agenda activa' : 'Sin agendar',
      meta: `${upcomingClassesCount} ${upcomingClassesCount === 1 ? 'programada' : 'programadas'}`,
      icon: <BookOpen className="w-[18px] h-[18px]" strokeWidth={1.7} />,
      route: '/estudiante/calendario',
      routeLabel: 'Ver calendario',
      subtitle: 'Tus próximas sesiones y fechas en el calendario.',
      tiles: [
        { step: '1', metric: String(upcomingClassesCount), label: 'Próximas', tone: 'sky', to: '/estudiante/calendario' },
        { step: '2', metric: String(completedClassesCount), label: 'Completadas', tone: 'lilac', to: '/estudiante/mis-clases' },
        { step: '3', metric: upcomingClassesCount > 0 ? 'Lista' : 'Calendario', label: 'Ver agenda', tone: 'mint', to: '/estudiante/calendario' },
      ],
    },
    {
      key: 'documents',
      title: 'Documentos',
      status: documentRequests.length > 0 ? 'Borradores' : 'Vacío',
      meta: `${documentRequests.length} ${documentRequests.length === 1 ? 'registro' : 'registros'}`,
      icon: <FileText className="w-[18px] h-[18px]" strokeWidth={1.7} />,
      route: '/estudiante/documentos',
      routeLabel: 'Ver documentos',
      subtitle: 'Minutas, peticiones y conceptos.',
      tiles: [
        { step: '1', metric: String(documentRequests.length), label: 'Guardadas', tone: 'lilac', to: '/estudiante/documentos' },
        { step: '2', metric: String(urgentDocCount), label: 'Prioritarias', tone: 'sky', to: '/estudiante/documentos' },
        { step: '3', metric: 'Listo', label: 'Apuntes', tone: 'mint', to: '/estudiante/aula' },
      ],
    },
    {
      key: 'services',
      title: 'Servicios',
      status: 'Catálogo',
      meta: `${ORBI_LEGAL_SERVICE_CATEGORIES.length} líneas`,
      icon: <Briefcase className="w-[18px] h-[18px]" strokeWidth={1.7} />,
      route: '/estudiante/servicios',
      routeLabel: 'Ver servicios',
      subtitle: 'Asesorías y acompañamiento práctico.',
      tiles: [
        { step: '1', metric: String(ORBI_LEGAL_SERVICE_CATEGORIES.length), label: 'Líneas', tone: 'lilac', to: '/estudiante/servicios' },
        { step: '2', metric: '0', label: 'En curso', tone: 'sky', to: '/estudiante/servicios' },
        { step: '3', metric: 'Directa', label: 'Solicitud', tone: 'mint', to: '/estudiante/documentos' },
      ],
    },
    {
      key: 'community',
      title: 'Comunidad',
      status: '8 espacios',
      meta: `${COMMUNITY_SPACES.length} espacios`,
      icon: <Users className="w-[18px] h-[18px]" strokeWidth={1.7} />,
      route: '/estudiante/comunidad',
      routeLabel: 'Ver comunidad',
      subtitle: 'Clubes, lectura, talleres y seminarios.',
      tiles: [
        { step: '1', metric: String(COMMUNITY_SPACES.length), label: 'Espacios', tone: 'lilac', to: '/estudiante/comunidad' },
        { step: '2', metric: '0', label: 'Activas', tone: 'sky', to: '/estudiante/comunidad' },
        { step: '3', metric: 'Explorar', label: 'Ver todos', tone: 'mint', to: '/estudiante/comunidad' },
      ],
    },
    {
      key: 'profile',
      title: 'Mi perfil',
      status: profileDoneCount === 5 ? 'Completo' : 'En progreso',
      meta: `${profileDoneCount}/5 datos`,
      icon: <UserCircle className="w-[18px] h-[18px]" strokeWidth={1.7} />,
      route: '/estudiante/perfil',
      routeLabel: 'Editar perfil',
      subtitle: 'Datos académicos y foto de perfil.',
      tiles: [
        { step: '1', metric: `${profileDoneCount}/5`, label: 'Completado', tone: 'lilac', to: '/estudiante/perfil' },
        { step: '2', metric: String(studentProfile.interests.length), label: 'Intereses', tone: 'sky', to: '/estudiante/perfil' },
        { step: '3', metric: studentProfile.avatarUrl ? 'Lista' : 'Pendiente', label: 'Fotografía', tone: 'mint', to: '/estudiante/perfil' },
      ],
    },
  ];

  const filteredModules = modules.filter((m) => {
    const q = moduleFilter.trim().toLowerCase();
    if (!q) return true;
    return m.title.toLowerCase().includes(q) || m.subtitle.toLowerCase().includes(q);
  });

  const activeModule = modules.find((m) => m.key === activeKey) ?? modules[0];

  const tileToneClass = (tone: 'lilac' | 'sky' | 'mint') =>
    tone === 'sky'
      ? 'bg-gradient-to-br from-[#F4F7FF] via-[#F9FAFF] to-[#E5EEFF] border-[#DCE5F8]'
      : tone === 'mint'
        ? 'bg-gradient-to-br from-[#F2FCF9] via-[#F7FDFA] to-[#DCF5EC] border-[#D2ECE2]'
        : 'bg-gradient-to-br from-[#F8F3FF] via-[#FCFAFF] to-[#EADEFC] border-[#DFD2F6]';

  return (
    <div className="space-y-7">
      <OrbiPageHeader
        title={`Hola${greetingName}`}
        subtitle="Resumen rápido de tus clases, documentos y perfil."
      />

      {/* Compact luminous banner */}
      <div className="orbi-stagger-1">
        <OrbiWorkspaceBanner
          variant="student"
          eyebrow="Espacio estudiante"
          title={
            profileDoneCount === 5
              ? 'Tu aula virtual está lista'
              : 'Completa tu perfil y entra al aula'
          }
          description="Practica con la pizarra jurídica o registra borradores de documentos."
          primaryAction={
            <OrbiButton variant="white" size="sm" onClick={() => navigate('/estudiante/aula')}>
              <MonitorPlay className="w-4 h-4" />
              Abrir aula virtual
            </OrbiButton>
          }
          secondaryAction={
            <OrbiButton variant="outlineWhite" size="sm" onClick={() => navigate('/estudiante/perfil')}>
              {profileDoneCount === 5 ? 'Ver perfil' : 'Completar perfil'}
              <ArrowUpRight className="w-4 h-4" />
            </OrbiButton>
          }
          aside={
            <div className="bg-white/16 backdrop-blur-md border border-white/28 rounded-xl p-4 min-w-[216px] space-y-2.5 shadow-[0_14px_30px_-14px_rgba(26,5,48,0.45),inset_0_1px_0_rgba(255,255,255,0.28)]">
              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="text-white/95 font-medium">Perfil</span>
                <span className="font-mono font-semibold text-white tabular-nums">
                  {profileDoneCount}/5
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/25 overflow-hidden shadow-[inset_0_1px_2px_rgba(26,5,48,0.18)]">
                <div
                  className="h-full rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.65)] transition-all duration-300"
                  style={{ width: `${Math.round((profileDoneCount / 5) * 100)}%` }}
                />
              </div>
              <p className="text-sm text-white/90">
                {profileDoneCount === 5
                  ? 'Completo'
                  : `${5 - profileDoneCount} pendiente${5 - profileDoneCount === 1 ? '' : 's'}`}
              </p>
            </div>
          }
        />
      </div>

      {/* Asymmetric Master-Detail Workspace Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch orbi-stagger-2">
        {/* Left Column: Selectable Module Queue on soft lilac-tinted surface */}
        <section
          aria-label="Resumen por área"
          className="xl:col-span-5 orbi-surface-tinted rounded-[14px] p-5 flex flex-col gap-4"
        >
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-[#8E84A1] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={moduleFilter}
                aria-label="Filtrar áreas del resumen"
                onChange={(e) => setModuleFilter(e.target.value)}
                placeholder="Filtrar módulo..."
                className="w-full h-10 pl-9 pr-3 text-sm text-[#1A0B2E] placeholder:text-[#8E84A1] bg-white/90 border border-[#E2D6F3] rounded-[8px] shadow-[inset_0_1px_2px_rgba(43,4,79,0.03)] focus:outline-none focus:bg-white focus:border-[#8B6CE8] focus:shadow-[0_0_0_3px_rgba(139,108,232,0.14)] transition-all"
              />
            </div>
            <button
              type="button"
              onClick={() => navigate('/estudiante/documentos')}
              title="Nueva solicitud"
              aria-label="Nueva solicitud de documento"
              className="w-10 h-10 rounded-[8px] bg-gradient-to-b from-[#2A0B48] to-[#1A0B2E] hover:from-[#43076E] hover:to-[#2B044F] text-white inline-flex items-center justify-center shadow-[0_8px_18px_-8px_rgba(26,11,46,0.45),inset_0_1px_0_rgba(255,255,255,0.16)] transition-all active:scale-[0.97] shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2.5 flex-1" role="tablist" aria-label="Módulos del estudiante">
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
                    className={`group w-full text-left p-4 rounded-[10px] border transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer ${
                      selected
                        ? 'bg-white border-[#D4C2F0] shadow-[0_12px_26px_-18px_rgba(67,7,110,0.34),0_3px_10px_-4px_rgba(43,4,79,0.08),inset_0_1px_0_#FFFFFF]'
                        : 'bg-white/55 border-transparent hover:bg-white/90 hover:border-[#E2D5F4] hover:shadow-[0_6px_16px_-12px_rgba(43,4,79,0.18)]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-[9px] inline-flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                          selected
                            ? 'bg-gradient-to-br from-[#5A0E8F] to-[#3B0663] text-white orbi-icon-well-active'
                            : 'bg-[#F0E8FC] text-[#55087C] orbi-icon-well-soft'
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
                          ? 'text-[#43076E] translate-x-0.5'
                          : 'text-[#B5A9C9] group-hover:text-[#55087C] group-hover:translate-x-0.5'
                      }`}
                    />
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Right Column: Elevated Dynamic Focus Detail Panel */}
        <section
          role="tabpanel"
          aria-label={activeModule.title}
          className="xl:col-span-7 orbi-surface-elevated rounded-[14px] p-6 flex flex-col gap-6"
        >
          {/* Focus Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F4ECFE] to-[#E9DDFB] border border-[#DFD2F6] text-[#43076E] inline-flex items-center justify-center shrink-0 orbi-icon-well-soft">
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

          {/* 3 Sculptural Soft-Tinted Summary Tiles with Subtle 3D Orbital Corner Accent */}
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
                  <ArrowUpRight className="w-4 h-4 text-[#6E6480] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#43076E]" />
                </div>
                <div className="relative z-10 flex items-center gap-2 text-sm text-[#352C44]">
                  <span className="w-6 h-6 rounded-full bg-white/95 border border-white text-[#43076E] text-xs font-semibold inline-flex items-center justify-center shrink-0 tabular-nums shadow-[0_2px_6px_-2px_rgba(43,4,79,0.16)]">
                    {tile.step}
                  </span>
                  <span className="font-medium truncate">{tile.label}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Recessed Detail Feed */}
          <div className="flex-1 orbi-surface-recessed rounded-xl p-5 flex flex-col justify-between gap-4">
            {activeModule.key === 'classes' && (
              <div className="divide-y divide-[#EAE4F4]">
                <div className="flex items-center justify-between gap-4 py-3 first:pt-0">
                  <div>
                    <p className="text-[16px] font-medium text-[#1A0B2E]">Próximas clases</p>
                    <p className="text-[15px] text-[#5B526B] mt-0.5">
                      {upcomingClassesCount === 0
                        ? 'Sin sesiones agendadas.'
                        : `${upcomingClassesCount} sesión(es) en tu calendario.`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/estudiante/calendario')}
                    className="text-sm font-semibold text-[#43076E] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    Ver calendario
                  </button>
                </div>
                <div className="flex items-center justify-between gap-4 py-3 last:pb-0">
                  <div>
                    <p className="text-[16px] font-medium text-[#1A0B2E]">Explorar profesores</p>
                    <p className="text-[15px] text-[#5B526B] mt-0.5">Directorio por área jurídica.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/estudiante/explorar')}
                    className="text-sm font-semibold text-[#43076E] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    Explorar
                  </button>
                </div>
              </div>
            )}

            {activeModule.key === 'documents' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[15px] font-semibold text-[#43076E]">Recientes</p>
                  <button
                    type="button"
                    onClick={() => navigate('/estudiante/documentos')}
                    className="text-sm font-semibold text-[#43076E] hover:underline cursor-pointer"
                  >
                    + Nueva
                  </button>
                </div>
                {documentRequests.length === 0 ? (
                  <p className="text-[15.5px] text-[#5B526B] py-3">
                    No tienes solicitudes guardadas.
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

            {activeModule.key === 'services' && (
              <div className="divide-y divide-[#EAE4F4]">
                {ORBI_LEGAL_SERVICE_CATEGORIES.slice(0, 3).map((srv) => (
                  <div key={srv.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[16px] font-medium text-[#1A0B2E]">{srv.title}</p>
                      <p className="text-sm text-[#5B526B] mt-0.5 truncate">{srv.audience}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/estudiante/servicios')}
                      className="text-sm font-semibold text-[#43076E] hover:underline shrink-0 cursor-pointer"
                    >
                      Ver
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeModule.key === 'community' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                {COMMUNITY_SPACES.slice(0, 6).map((space) => (
                  <button
                    key={space.slug}
                    type="button"
                    onClick={() => navigate(`/estudiante/comunidad/${space.slug}`)}
                    className="flex items-center justify-between gap-2.5 py-2 border-b border-[#EAE4F4]/80 text-left hover:text-[#43076E] transition-colors cursor-pointer group"
                  >
                    <span className="flex items-baseline gap-2.5 min-w-0">
                      <span className="font-mono text-sm text-[#8B6CE8] tabular-nums">
                        {space.number}
                      </span>
                      <span className="text-[15px] text-[#1A0B2E] group-hover:text-[#43076E] font-medium truncate">
                        {space.title}
                      </span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#8B6CE8] shrink-0" />
                  </button>
                ))}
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
                        check.done ? 'text-[#55087C]' : 'text-[#C8BDD9]'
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

      {/* Secondary Quick Actions Strip with Subtle Visual Variety */}
      <section aria-label="Accesos directos" className="grid grid-cols-1 sm:grid-cols-3 gap-4 orbi-stagger-3">
        {[
          {
            title: 'Explorar áreas',
            detail: 'Materias y profesores.',
            to: '/estudiante/explorar',
            featured: true,
            icon: <Compass className="w-[18px] h-[18px]" strokeWidth={1.7} />,
          },
          {
            title: 'Solicitar documento',
            detail: 'Minutas y peticiones.',
            to: '/estudiante/documentos',
            featured: false,
            icon: <FileText className="w-[18px] h-[18px]" strokeWidth={1.7} />,
          },
          {
            title: 'Mensajes',
            detail: 'Bandeja directa.',
            to: '/estudiante/mensajes',
            featured: false,
            icon: <MessageSquare className="w-[18px] h-[18px]" strokeWidth={1.7} />,
          },
        ].map((item) => (
          <button
            key={item.title}
            type="button"
            onClick={() => navigate(item.to)}
            className={`group text-left rounded-xl px-5 py-4 orbi-interactive-card flex items-center justify-between gap-3 cursor-pointer ${
              item.featured
                ? 'bg-gradient-to-br from-[#F7F1FE] via-[#FCFAFF] to-[#FFFFFF] border border-[#DFD1F4] shadow-[0_12px_26px_-18px_rgba(85,8,124,0.24),inset_0_1px_0_#FFFFFF]'
                : 'orbi-surface-card hover:border-[#C5B3E6]'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span
                className={`w-10 h-10 rounded-[9px] inline-flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                  item.featured
                    ? 'bg-gradient-to-br from-[#5A0E8F] to-[#43076E] text-white orbi-icon-well-active'
                    : 'bg-gradient-to-br from-[#F6F1FC] to-[#ECE2FA] text-[#55087C] orbi-icon-well-soft'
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
            <ArrowRight className="w-4 h-4 text-[#A99AC2] group-hover:text-[#43076E] group-hover:translate-x-1 transition-all duration-150 shrink-0" />
          </button>
        ))}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. /estudiante/explorar                                             */
/* ------------------------------------------------------------------ */
export function StudentExplorePage() {
  const { navigate } = useRouter();
  const [selectedArea, setSelectedArea] = useState('Todas');
  const [query, setQuery] = useState('');

  const directory = orbiDataService.getDirectoryCatalog({ area: selectedArea, query });
  const hasFilters = selectedArea !== 'Todas' || query.trim().length > 0;

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/estudiante' }, { label: 'Explorar' }]}
        onNavigate={navigate}
        kicker="Aprendizaje"
        title="Explorar profesores y materias jurídicas"
        subtitle="Filtra por área del Derecho o palabra clave mientras se incorporan los primeros docentes verificados."
      />

      <OrbiPanel className="space-y-4">
        <div className="relative">
          <label htmlFor="student-explore-search" className="sr-only">
            Filtrar por materia, área del derecho o tema
          </label>
          <Search className="w-4 h-4 text-[#8B6CE8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="student-explore-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar por materia, área del derecho o tema..."
            className="orbi-input w-full pl-10 pr-3.5 py-2.5 text-sm text-[#1A0B2E]"
          />
        </div>
        <OrbiFilterChips items={LEGAL_AREAS} value={selectedArea} onChange={setSelectedArea} />
        {hasFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EFE9F8] text-sm text-[#43076E]">
            <span>
              Filtros activos:{' '}
              {selectedArea !== 'Todas' && <strong>{selectedArea}</strong>}
              {selectedArea !== 'Todas' && query.trim() ? ' · ' : ''}
              {query.trim() && <strong>“{query.trim()}”</strong>}
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedArea('Todas');
                setQuery('');
              }}
              className="font-medium underline underline-offset-2 hover:text-[#C026D3] cursor-pointer"
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </OrbiPanel>

      <OrbiEmptyState
        icon={<Compass className="w-4 h-4" />}
        title="Directorio en preparación"
        description={directory.emptyMessage}
        action={
          <>
            <OrbiButton onClick={() => navigate('/estudiante/aula')}>
              Ir al aula virtual
            </OrbiButton>
            <OrbiButton variant="secondary" onClick={() => navigate('/estudiante/documentos')}>
              Solicitar documento
            </OrbiButton>
          </>
        }
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. /estudiante/mis-clases                                           */
/* ------------------------------------------------------------------ */
export function StudentClassesPage() {
  const { scheduledClasses } = useAuth();
  const { navigate } = useRouter();
  const [tab, setTab] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming');

  const tabTitles = {
    upcoming: 'Todavía no tienes clases programadas',
    completed: 'Aún no registras clases completadas',
    cancelled: 'No tienes clases canceladas',
  };

  const filtered = scheduledClasses
    .filter((item) => {
      if (tab === 'upcoming') {
        return item.status === 'Programada' || item.status === 'Confirmada';
      }
      if (tab === 'completed') {
        return item.status === 'Completada';
      }
      return item.status === 'Cancelada';
    })
    .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/estudiante' }, { label: 'Mis clases' }]}
        onNavigate={navigate}
        kicker="Aprendizaje"
        title="Mis clases y tutorías"
        subtitle="Consulta tus próximas sesiones virtuales, historial académico y acceso a tu calendario."
        actions={
          <OrbiButton onClick={() => navigate('/estudiante/calendario')}>
            <Calendar className="w-4 h-4" />
            Ver calendario
          </OrbiButton>
        }
      />

      <OrbiSegmentedTabs
        ariaLabel="Estado de clases"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'upcoming', label: 'Próximas' },
          { id: 'completed', label: 'Completadas' },
          { id: 'cancelled', label: 'Canceladas' },
        ]}
      />

      {filtered.length === 0 ? (
        <OrbiEmptyState
          icon={<BookOpen className="w-4 h-4" />}
          title={tabTitles[tab]}
          description="Cuando reserves una sesión con un profesor verificado, aparecerá organizada en esta sección y en tu calendario."
          action={
            <OrbiButton variant="secondary" onClick={() => navigate('/estudiante/explorar')}>
              Explorar áreas jurídicas
            </OrbiButton>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <OrbiPanel
              key={item.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-sm font-medium text-[#55087C]">
                  {item.status} · {item.area}
                </p>
                <h3 className="font-display text-[20px] font-semibold text-[#1A0B2E]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#5B526B] tabular-nums">
                  {item.date} · {item.startTime}
                  {item.durationMinutes ? ` · ${item.durationMinutes} min` : ''} · {item.professorName}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <OrbiButton
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate('/estudiante/calendario')}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Calendario
                </OrbiButton>
                {(item.status === 'Programada' || item.status === 'Confirmada') && (
                  <OrbiButton
                    size="sm"
                    onClick={() => navigate(`/estudiante/aula?clase=${encodeURIComponent(item.id)}`)}
                  >
                    <MonitorPlay className="w-3.5 h-3.5" />
                    Entrar al aula
                  </OrbiButton>
                )}
              </div>
            </OrbiPanel>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. /estudiante/servicios                                            */
/* ------------------------------------------------------------------ */
export function StudentServicesPage() {
  const { navigate } = useRouter();

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/estudiante' }, { label: 'Servicios' }]}
        onNavigate={navigate}
        kicker="Servicios"
        title="Servicios jurídicos y acompañamiento"
        subtitle="Conoce las modalidades de asesoría jurídica, mentoría y elaboración documental disponibles en la plataforma."
        actions={
          <OrbiButton onClick={() => navigate('/estudiante/documentos')}>
            Solicitar documento
          </OrbiButton>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {ORBI_LEGAL_SERVICE_CATEGORIES.map((srv) => (
          <OrbiPanel key={srv.id} className="flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#55087C]">
                  {srv.audience}
                </span>
                <Briefcase className="w-4 h-4 text-[#8B6CE8]" />
              </div>
              <h2 className="font-display text-[22px] font-semibold leading-[1.2] tracking-[-0.018em] text-[#1A0B2E]">
                {srv.title}
              </h2>
              <p className="text-[15.5px] sm:text-[16px] text-[#4E455F] leading-[1.6]">
                {srv.summary}
              </p>
              <p className="text-sm text-[#6E6480] pt-1 leading-relaxed">
                {srv.deliverables.join(' · ')}
              </p>
            </div>

            <div className="pt-3 border-t border-[#EFE9F8]">
              <button
                type="button"
                onClick={() =>
                  navigate(
                    srv.id === 'documentos-minutas'
                      ? '/estudiante/documentos'
                      : '/estudiante/explorar',
                  )
                }
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#43076E] hover:text-[#C026D3] transition-colors cursor-pointer"
              >
                {srv.id === 'documentos-minutas'
                  ? 'Registrar solicitud documental'
                  : 'Explorar área jurídica'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </OrbiPanel>
        ))}
      </div>

      <OrbiEmptyState
        icon={<Briefcase className="w-4 h-4" />}
        title="Profesionales en proceso de vinculación"
        description="Próximamente podrás solicitar asesorías directas con abogados verificados desde este espacio."
        action={
          <OrbiButton variant="secondary" onClick={() => navigate('/estudiante/documentos')}>
            Ir a documentos jurídicos
          </OrbiButton>
        }
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. /estudiante/documentos                                           */
/* ------------------------------------------------------------------ */
export function StudentDocumentsPage() {
  const { documentRequests, addDocumentRequest, removeDocumentRequest, user } = useAuth();
  const { navigate } = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [documentType, setDocumentType] = useState(ORBI_DOCUMENT_TYPES[0].title);
  const [area, setArea] = useState('Derecho Constitucional');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [contactEmail, setContactEmail] = useState(user.email || '');
  const [urgency, setUrgency] = useState<'Normal' | 'Prioritaria'>('Normal');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title.trim() || !summary.trim()) {
      setError('Escribe un asunto y una breve descripción para registrar la solicitud.');
      return;
    }
    if (contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setError('El correo de contacto no tiene un formato válido.');
      return;
    }
    addDocumentRequest({
      documentType,
      area,
      title: title.trim(),
      summary: summary.trim(),
      contactEmail: contactEmail.trim() || 'Sin correo especificado',
      urgency,
    });
    setNotice(`Solicitud guardada: “${title.trim()}”.`);
    setTitle('');
    setSummary('');
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/estudiante' }, { label: 'Documentos' }]}
        onNavigate={navigate}
        kicker="Documentos jurídicos"
        title="Mis solicitudes de documentos"
        subtitle="Registra requerimientos de minutas, derechos de petición o conceptos y organízalos en un solo listado."
        actions={
          <OrbiButton onClick={() => setShowForm((prev) => !prev)}>
            <Plus className="w-4 h-4" />
            {showForm ? 'Cerrar formulario' : 'Nueva solicitud'}
          </OrbiButton>
        }
      />

      {notice && (
        <OrbiFeedbackBanner
          tone="success"
          title={notice}
          description="El borrador quedó guardado temporalmente en tu sesión."
          onDismiss={() => setNotice(null)}
        />
      )}

      {showForm && (
        <OrbiPanel kicker="Nuevo requerimiento" title="Registrar solicitud de documento">
          <form onSubmit={handleCreate} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="sdoc-type" className="text-[15px] font-medium text-[#1A0B2E]">
                  Tipo
                </label>
                <select
                  id="sdoc-type"
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
                >
                  {ORBI_DOCUMENT_TYPES.map((item) => (
                    <option key={item.id} value={item.title}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="sdoc-area" className="text-[15px] font-medium text-[#1A0B2E]">
                  Área jurídica
                </label>
                <select
                  id="sdoc-area"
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
              <div className="space-y-1.5">
                <label htmlFor="sdoc-urgency" className="text-[15px] font-medium text-[#1A0B2E]">
                  Prioridad
                </label>
                <select
                  id="sdoc-urgency"
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as 'Normal' | 'Prioritaria')}
                  className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
                >
                  <option value="Normal">Normal</option>
                  <option value="Prioritaria">Prioritaria</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="sdoc-title" className="text-[15px] font-medium text-[#1A0B2E]">
                  Asunto *
                </label>
                <input
                  id="sdoc-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. Revisión de contrato de arrendamiento"
                  className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="sdoc-email" className="text-[15px] font-medium text-[#1A0B2E]">
                  Correo de contacto
                </label>
                <input
                  id="sdoc-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sdoc-summary" className="text-[15px] font-medium text-[#1A0B2E]">
                Descripción del caso *
              </label>
              <textarea
                id="sdoc-summary"
                rows={3}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Hechos y objetivos principales del documento..."
                className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
              />
            </div>

            {error && (
              <OrbiFeedbackBanner
                tone="error"
                title="Revisa los campos obligatorios"
                description={error}
                onDismiss={() => setError('')}
              />
            )}

            <div className="flex flex-wrap gap-2.5">
              <OrbiButton type="submit">Guardar solicitud</OrbiButton>
              <OrbiButton type="button" variant="secondary" onClick={() => setShowForm(false)}>
                Cancelar
              </OrbiButton>
            </div>
          </form>
        </OrbiPanel>
      )}

      {documentRequests.length === 0 ? (
        <OrbiEmptyState
          icon={<FileText className="w-4 h-4" />}
          title="Todavía no has registrado solicitudes de documentos"
          description="Cuando envíes un requerimiento desde aquí o desde Solicitar documento, aparecerá organizado en este listado."
          action={
            <OrbiButton onClick={() => setShowForm(true)}>
              <Plus className="w-4 h-4" />
              Crear solicitud ahora
            </OrbiButton>
          }
        />
      ) : (
        <div className="space-y-3">
          {documentRequests.map((req) => (
            <OrbiPanel key={req.id} className="p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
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
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-medium text-[#55087C] whitespace-nowrap">
                    Prioridad {req.urgency.toLowerCase()}
                  </span>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(req.id)}
                    aria-label={`Eliminar solicitud ${req.title}`}
                    title="Eliminar solicitud"
                    className="p-1.5 text-[#5B526B] hover:text-red-600 hover:bg-red-50 rounded-[4px] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {confirmDeleteId === req.id && (
                <OrbiConfirmInline
                  message="¿Eliminar este borrador de solicitud?"
                  onConfirm={() => {
                    removeDocumentRequest(req.id);
                    setConfirmDeleteId(null);
                    setNotice('Solicitud eliminada del listado.');
                  }}
                  onCancel={() => setConfirmDeleteId(null)}
                />
              )}
            </OrbiPanel>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 7. /estudiante/comunidad                                            */
/* ------------------------------------------------------------------ */
export function StudentCommunityPage() {
  const { navigate } = useRouter();
  const community = orbiDataService.getCommunitySpaces();

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/estudiante' }, { label: 'Comunidad' }]}
        onNavigate={navigate}
        kicker="Comunidad"
        title="Comunidad académica ORBI"
        subtitle="Recorre los ocho espacios colaborativos diseñados para el estudio, la lectura y el debate jurídico."
      />

      <CommunitySpacesGrid basePath="/estudiante/comunidad" onNavigate={navigate} />

      <OrbiEmptyState
        visualVariant="prism"
        icon={<Users className="w-4 h-4" />}
        title="Comunidad en construcción"
        description={community.emptyMessage}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 8. /estudiante/mensajes                                             */
/* ------------------------------------------------------------------ */
export function StudentMessagesPage() {
  const { navigate } = useRouter();
  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/estudiante' }, { label: 'Mensajes' }]}
        onNavigate={navigate}
        kicker="Comunicación"
        title="Mensajes"
        subtitle="Bandeja directa para coordinar sesiones, consultas previas y seguimiento con tus profesores."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <OrbiPanel className="lg:col-span-4 space-y-3" title="Conversaciones">
          <div className="py-10 text-center space-y-2">
            <MessageSquare className="w-5 h-5 text-[#8B6CE8] mx-auto" />
            <p className="text-sm text-[#5B526B]">No hay hilos activos todavía.</p>
          </div>
        </OrbiPanel>

        <div className="lg:col-span-8">
          <OrbiEmptyState
            icon={<MessageSquare className="w-4 h-4" />}
            title="Sin conversaciones registradas"
            description="Aquí aparecerán tus conversaciones con profesores y profesionales cuando comiences una clase o consulta."
          />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 9. /estudiante/perfil                                               */
/* ------------------------------------------------------------------ */
export function StudentProfilePage() {
  const { user, studentProfile, updateStudentProfile, updateDisplayName } = useAuth();
  const { navigate } = useRouter();
  const [fullName, setFullName] = useState(user.fullName);
  const [university, setUniversity] = useState(studentProfile.university);
  const [semester, setSemester] = useState(studentProfile.semester);
  const [city, setCity] = useState(studentProfile.city);
  const [bio, setBio] = useState(studentProfile.bio);
  const [interests, setInterests] = useState<string[]>(studentProfile.interests);
  const [saved, setSaved] = useState(false);

  const completedFields = [
    fullName.trim(),
    university.trim(),
    semester.trim(),
    city.trim(),
    interests.length > 0 ? 'ok' : '',
  ].filter(Boolean).length;

  const toggleInterest = (area: string) => {
    setInterests((prev) =>
      prev.includes(area) ? prev.filter((item) => item !== area) : [...prev, area],
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim()) {
      updateDisplayName(fullName.trim());
    }
    updateStudentProfile({ university, semester, city, bio, interests });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/estudiante' }, { label: 'Perfil' }]}
        onNavigate={navigate}
        title="Perfil de estudiante"
        subtitle="Tu fotografía y datos académicos."
      />

      {/* Profile Photo Panel — Student ONLY (no video section) */}
      <OrbiPanel>
        <ProfilePhotoField
          displayName={fullName || user.fullName}
          fallbackInitials="ES"
          avatarUrl={studentProfile.avatarUrl}
          avatarFileName={studentProfile.avatarFileName}
          onSave={(media) =>
            updateStudentProfile({
              avatarUrl: media?.url ?? '',
              avatarFileName: media?.fileName ?? '',
            })
          }
        />
      </OrbiPanel>

      <OrbiPanel>
        <div className="mb-6 pb-5 border-b border-[#EFE9F8]">
          <OrbiProgressBar
            completed={completedFields}
            total={5}
            label="Progreso del perfil"
          />
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label htmlFor="st-fullname" className="text-[15px] font-medium text-[#1A0B2E]">
                Nombre completo
              </label>
              <input
                id="st-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Tu nombre completo"
                className="orbi-input w-full px-4 py-3 text-[16px] text-[#1A0B2E]"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="st-university" className="text-[15px] font-medium text-[#1A0B2E]">
                Universidad
              </label>
              <input
                id="st-university"
                type="text"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                placeholder="Nombre de tu facultad o universidad"
                className="orbi-input w-full px-4 py-3 text-[16px] text-[#1A0B2E]"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="st-semester" className="text-[15px] font-medium text-[#1A0B2E]">
                Semestre o nivel
              </label>
              <input
                id="st-semester"
                type="text"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                placeholder="Ej. 6.º semestre"
                className="orbi-input w-full px-4 py-3 text-[16px] text-[#1A0B2E]"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="st-city" className="text-[15px] font-medium text-[#1A0B2E]">
                Ciudad
              </label>
              <input
                id="st-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Ciudad de residencia"
                className="orbi-input w-full px-4 py-3 text-[16px] text-[#1A0B2E]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="st-bio" className="text-[15px] font-medium text-[#1A0B2E]">
              Presentación breve
            </label>
            <textarea
              id="st-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Áreas o exámenes que deseas fortalecer..."
              className="orbi-input w-full px-4 py-3 text-[16px] text-[#1A0B2E]"
            />
          </div>

          <fieldset className="space-y-2.5">
            <legend className="text-[15px] font-medium text-[#1A0B2E]">Áreas de interés</legend>
            <div className="flex flex-wrap gap-2">
              {LEGAL_AREAS.filter((a) => a !== 'Todas').map((area) => {
                const active = interests.includes(area);
                return (
                  <button
                    key={area}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleInterest(area)}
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
  );
}

/* ------------------------------------------------------------------ */
/* 10. /estudiante/configuracion                                       */
/* ------------------------------------------------------------------ */
export function StudentSettingsPage() {
  const { preferences, updatePreferences, signOutLocal, user } = useAuth();
  const { navigate } = useRouter();

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/estudiante' }, { label: 'Configuración' }]}
        onNavigate={navigate}
        kicker="Cuenta"
        title="Configuración del panel estudiante"
        subtitle="Administra tus preferencias de avisos y la sesión de tu cuenta."
      />

      <OrbiPanel title="Preferencias de comunicación" className="space-y-4">
        {[
          {
            key: 'emailNotifications' as const,
            label: 'Avisos por correo cuando se incorporen nuevos abogados',
            value: preferences.emailNotifications,
          },
          {
            key: 'sessionReminders' as const,
            label: 'Recordatorios previos de clases y asesorías',
            value: preferences.sessionReminders,
          },
          {
            key: 'communityUpdates' as const,
            label: 'Novedades de apertura de la Comunidad ORBI',
            value: preferences.communityUpdates,
          },
        ].map((item) => (
          <label
            key={item.key}
            className="flex items-center justify-between gap-4 py-2.5 border-b border-[#EFE9F8] last:border-b-0 cursor-pointer"
          >
            <span className="text-sm text-[#1A0B2E]">{item.label}</span>
            <input
              type="checkbox"
              checked={item.value}
              onChange={(e) => updatePreferences({ [item.key]: e.target.checked })}
              className="w-4 h-4 accent-[#43076E]"
            />
          </label>
        ))}
      </OrbiPanel>

      <OrbiPanel title="Cuenta y sesión" className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[15px] font-medium text-[#1A0B2E]">Cuenta de estudiante</p>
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
