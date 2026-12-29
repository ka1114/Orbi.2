import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  GraduationCap,
  Scale,
  Search,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useRouter } from '../../context/RouterContext.tsx';
import { COMMUNITY_SPACES, getCommunitySpaceBySlug } from '../../data/orbiCommunity.ts';
import {
  ORBI_DOCUMENT_TYPES,
  ORBI_LEGAL_SERVICE_CATEGORIES,
} from '../../data/orbiInstitutional.ts';
import {
  formatMeetingDate,
  getAvailabilityStatus,
  getRemainingSpots,
  getUserMemberships,
  matchesInterestsText,
  readAllMemberships,
  readCommunityGroups,
  resolveHomeSectionOrder,
  sortCommunitySpacesByInterests,
} from '../../lib/communityGroups.ts';
import { LEGAL_AREAS } from '../../lib/format.ts';
import {
  getProfessorInitials,
  matchesProfessorQuery,
  normalizeText,
  readRealRegisteredProfessors,
  type RealProfessorProfile,
} from '../../lib/realProfessors.ts';
import { type CommunityGroupRecord } from '../../services/orbiDataService.ts';
import { CommunityGroupModal } from '../../components/private/CommunityGroupModal.tsx';
import { HomeOrbitalBackdrop } from '../../components/private/HomeOrbitalBackdrop.tsx';
import { PrivateButton } from '../../components/private/PrivatePrimitives.tsx';

type DiscoveryMode = 'profesores' | 'comunidad' | 'servicios';

interface QuickCategoryItem {
  id: string;
  label: string;
  to: string;
}

const MODE_META: Record<DiscoveryMode, { label: string; placeholder: string }> = {
  profesores: {
    label: 'Profesores',
    placeholder: 'Busca por nombre, especialidad o precio (ej. Derecho civil)',
  },
  comunidad: {
    label: 'Comunidad',
    placeholder: 'Busca grupos, clubes de estudio, lectura, talleres o seminarios',
  },
  servicios: {
    label: 'Servicios',
    placeholder: 'Busca asesorías, mentorías, revisión o redacción',
  },
};

const SERVICE_ICONS: Record<string, React.ReactNode> = {
  'asesorias-puntuales': <Scale className="w-5 h-5" strokeWidth={1.6} />,
  'mentorias-practicas': <Compass className="w-5 h-5" strokeWidth={1.6} />,
  'documentos-minutas': <FileText className="w-5 h-5" strokeWidth={1.6} />,
  'clases-personalizadas': <GraduationCap className="w-5 h-5" strokeWidth={1.6} />,
};

function getFirstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? '';
}

export function StudentDashboardPage() {
  const { navigate } = useRouter();
  const {
    user,
    studentProfile,
    unreadMessagesCount,
    updateStudentProfile,
  } = useAuth();

  const [mode, setMode] = useState<DiscoveryMode>('profesores');
  const [query, setQuery] = useState('');
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [activeProfessor, setActiveProfessor] = useState<RealProfessorProfile | null>(null);
  const [activeGroup, setActiveGroup] = useState<CommunityGroupRecord | null>(null);
  const [membershipVersion, setMembershipVersion] = useState(0);

  const searchBoxRef = useRef<HTMLDivElement>(null);
  const categoryRailRef = useRef<HTMLDivElement>(null);

  const firstName = useMemo(() => getFirstName(user.fullName), [user.fullName]);
  const interests = studentProfile.interests;
  const platformInterests = studentProfile.platformInterests ?? [];

  // Perfiles reales exclusivamente (nunca consulta datos ficticios)
  const realProfessors = useMemo(() => readRealRegisteredProfessors(), []);

  // Grupos y actividades reales exclusivamente
  const communityGroups = useMemo(() => readCommunityGroups(), [membershipVersion]);
  const allMemberships = useMemo(() => readAllMemberships(), [membershipVersion]);
  const userMemberships = useMemo(
    () => getUserMemberships(user.email),
    [user.email, membershipVersion],
  );
  const membershipByGroupId = useMemo(
    () => new Map(userMemberships.map((m) => [m.groupId, m])),
    [userMemberships],
  );

  const myGroups = useMemo(
    () =>
      communityGroups
        .filter((group) => {
          const membership = membershipByGroupId.get(group.id);
          return membership?.status === 'joined' || membership?.status === 'pending';
        })
        .map((group) => ({ group, membership: membershipByGroupId.get(group.id)! })),
    [communityGroups, membershipByGroupId],
  );

  // Orden dinámico de las tres secciones según intereses personales (una única página Home)
  const sectionOrder = useMemo(
    () => resolveHomeSectionOrder(platformInterests),
    [platformInterests],
  );

  // Profesores priorizados por áreas de interés
  const prioritizedProfessors = useMemo(() => {
    if (!interests.length) return realProfessors;
    return [...realProfessors].sort((a, b) => {
      const aMatch = matchesInterestsText(a.specialties.join(' '), interests) ? 1 : 0;
      const bMatch = matchesInterestsText(b.specialties.join(' '), interests) ? 1 : 0;
      return bMatch - aMatch;
    });
  }, [realProfessors, interests]);

  // Comunidad priorizada por áreas e intereses de participación
  const prioritizedSpaces = useMemo(
    () => sortCommunitySpacesByInterests(COMMUNITY_SPACES, interests, platformInterests),
    [interests, platformInterests],
  );

  const prioritizedGroups = useMemo(() => {
    if (!interests.length) return communityGroups;
    return [...communityGroups].sort((a, b) => {
      const aMatch = matchesInterestsText(`${a.title} ${a.area} ${a.description}`, interests) ? 1 : 0;
      const bMatch = matchesInterestsText(`${b.title} ${b.area} ${b.description}`, interests) ? 1 : 0;
      return bMatch - aMatch;
    });
  }, [communityGroups, interests]);

  useEffect(() => {
    const onOutsideClick = (event: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
        setSuggestionsOpen(false);
      }
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSuggestionsOpen(false);
        setActiveProfessor(null);
        setActiveGroup(null);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onOutsideClick);
      document.removeEventListener('keydown', onEscape);
    };
  }, []);

  const handleGoExplore = () => {
    if (!studentProfile.hasExploredProfessors) {
      updateStudentProfile({ hasExploredProfessors: true });
    }
    navigate('/estudiante/explorar');
  };

  const quickCategories = useMemo<QuickCategoryItem[]>(() => {
    if (mode === 'profesores') {
      const areas = LEGAL_AREAS.filter((area) => area !== 'Todas');
      return [
        ...areas.map((area) => ({
          id: `area-${area}`,
          label: area,
          to: `/estudiante/explorar?area=${encodeURIComponent(area)}`,
        })),
        { id: 'area-otros', label: 'Otros', to: '/estudiante/explorar?area=Otros' },
      ];
    }

    if (mode === 'comunidad') {
      return [
        ...prioritizedSpaces.map((space) => ({
          id: `comm-${space.slug}`,
          label: space.shortTitle,
          to: `/estudiante/comunidad/${space.slug}`,
        })),
        { id: 'comm-more', label: 'Ver más', to: '/estudiante/comunidad' },
      ];
    }

    return [
      { id: 'srv-asesorias', label: 'Asesorías', to: '/estudiante/servicios?q=Asesor%C3%ADas' },
      { id: 'srv-mentorias', label: 'Mentorías', to: '/estudiante/servicios?q=Mentor%C3%ADas' },
      { id: 'srv-documentos', label: 'Documentos', to: '/estudiante/documentos' },
      { id: 'srv-revision', label: 'Revisión', to: '/estudiante/servicios?q=Revisi%C3%B3n' },
      { id: 'srv-redaccion', label: 'Redacción', to: '/estudiante/servicios?q=Redacci%C3%B3n' },
    ];
  }, [mode, prioritizedSpaces]);

  const liveSuggestions = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return [];
    const norm = normalizeText(trimmed);

    if (mode === 'profesores') {
      return prioritizedProfessors
        .filter((prof) => matchesProfessorQuery(prof, trimmed))
        .slice(0, 5)
        .map((prof) => ({
          id: `prof-${prof.id}`,
          title: prof.fullName,
          subtitle:
            prof.specialties.slice(0, 2).join(' · ') ||
            prof.hourlyRateLabel ||
            'Profesor registrado',
          action: () => {
            setSuggestionsOpen(false);
            setActiveProfessor(prof);
          },
        }));
    }

    if (mode === 'comunidad') {
      const groupMatches = prioritizedGroups
        .filter((group) => {
          const hay = normalizeText(
            [group.title, group.area, group.description, group.meetingSchedule].join(' '),
          );
          return hay.includes(norm);
        })
        .slice(0, 3)
        .map((group) => ({
          id: `group-${group.id}`,
          title: group.title,
          subtitle: `${group.area} · ${group.isFree ? 'Gratis' : group.priceLabel || 'Actividad'}`,
          action: () => {
            setSuggestionsOpen(false);
            setActiveGroup(group);
          },
        }));

      const spaceMatches = prioritizedSpaces
        .filter((space) => {
          const hay = normalizeText(
            [
              space.title,
              space.shortTitle,
              space.description,
              space.filterOptions.map((o) => o.label).join(' '),
            ].join(' '),
          );
          return hay.includes(norm);
        })
        .slice(0, 5)
        .map((space) => ({
          id: `comm-${space.slug}`,
          title: space.title,
          subtitle: 'Espacio de comunidad',
          action: () => {
            setSuggestionsOpen(false);
            navigate(`/estudiante/comunidad/${space.slug}`);
          },
        }));

      return [...groupMatches, ...spaceMatches].slice(0, 6);
    }

    const serviceMatches = ORBI_LEGAL_SERVICE_CATEGORIES.filter((srv) => {
      const hay = normalizeText(
        [srv.title, srv.audience, srv.summary, srv.deliverables.join(' ')].join(' '),
      );
      return hay.includes(norm);
    }).map((srv) => ({
      id: `srv-${srv.id}`,
      title: srv.title,
      subtitle: srv.audience,
      action: () => {
        setSuggestionsOpen(false);
        navigate(
          srv.id === 'documentos-minutas'
            ? '/estudiante/documentos'
            : `/estudiante/servicios?q=${encodeURIComponent(trimmed)}`,
        );
      },
    }));

    const docMatches = ORBI_DOCUMENT_TYPES.filter((doc) => {
      const hay = normalizeText([doc.title, doc.area, doc.description].join(' '));
      return hay.includes(norm);
    }).map((doc) => ({
      id: `doc-${doc.id}`,
      title: doc.title,
      subtitle: doc.area,
      action: () => {
        setSuggestionsOpen(false);
        navigate('/estudiante/documentos');
      },
    }));

    return [...serviceMatches, ...docMatches].slice(0, 6);
  }, [mode, query, prioritizedProfessors, prioritizedGroups, prioritizedSpaces, navigate]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSuggestionsOpen(false);

    if (mode === 'profesores') {
      if (!studentProfile.hasExploredProfessors) {
        updateStudentProfile({ hasExploredProfessors: true });
      }
      navigate(
        trimmed ? `/estudiante/explorar?q=${encodeURIComponent(trimmed)}` : '/estudiante/explorar',
      );
      return;
    }
    if (mode === 'comunidad') {
      navigate(
        trimmed ? `/estudiante/comunidad?q=${encodeURIComponent(trimmed)}` : '/estudiante/comunidad',
      );
      return;
    }
    navigate(
      trimmed ? `/estudiante/servicios?q=${encodeURIComponent(trimmed)}` : '/estudiante/servicios',
    );
  };

  const scrollCategoryRail = (direction: 'left' | 'right') => {
    const el = categoryRailRef.current;
    if (!el) return;
    el.scrollBy({ left: direction === 'right' ? 280 : -280, behavior: 'smooth' });
  };

  /* ------------------------------------------------------------------ */
  /* Reusable section renderers (reordered dynamically, never duplicated) */
  /* ------------------------------------------------------------------ */
  const renderProfessorsSection = () => (
    <section
      key="professors"
      aria-labelledby="home-professors-heading"
      className="border-t border-[#E7E4E0] pt-12"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
        <div>
          <h2
            id="home-professors-heading"
            className="text-[26px] sm:text-[30px] font-medium text-[#1F1B24] leading-[1.2]"
          >
            Profesores destacados
          </h2>
          <p className="mt-2 text-[15px] text-[#5F5A66]">
            {interests.length > 0 && prioritizedProfessors.length > 0
              ? 'Priorizamos perfiles relacionados con tus intereses.'
              : 'Abogados y docentes registrados en ORBI listos para compartir su experiencia.'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleGoExplore}
          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4 whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          Ver todos
          <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </div>

      {prioritizedProfessors.length === 0 ? (
        <div className="py-12 px-4 text-center max-w-[520px] mx-auto">
          <h3 className="text-[20px] font-medium text-[#1F1B24] leading-[1.3]">
            Los primeros profesores aparecerán aquí
          </h3>
          <p className="mt-3 text-[15px] text-[#5F5A66] leading-[1.6]">
            A medida que abogados y docentes reales completen su perfil profesional en ORBI, podrás
            descubrir sus especialidades y tarifas desde este espacio.
          </p>
          <div className="mt-6">
            <PrivateButton onClick={handleGoExplore}>Explorar profesores</PrivateButton>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-8">
          {prioritizedProfessors.slice(0, 4).map((prof) => (
            <article key={prof.id} className="group flex flex-col">
              <div className="aspect-[4/3] rounded-[8px] bg-[#ECEAE5] overflow-hidden flex items-center justify-center">
                {prof.avatarUrl ? (
                  <img
                    src={prof.avatarUrl}
                    alt={`Fotografía de ${prof.fullName}`}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <span className="text-[28px] font-medium text-[#5F5A66] select-none">
                    {getProfessorInitials(prof.fullName)}
                  </span>
                )}
              </div>

              <div className="pt-3.5 space-y-1 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-[16px] font-medium text-[#1F1B24] leading-[1.35] truncate">
                    {prof.fullName}
                  </h3>
                  {prof.specialties.length > 0 && (
                    <p className="text-[14px] text-[#5F5A66] truncate mt-0.5">
                      {prof.specialties[0]}
                      {prof.specialties.length > 1 ? ` · +${prof.specialties.length - 1}` : ''}
                    </p>
                  )}
                </div>

                <div className="pt-2.5 flex items-center justify-between gap-2 text-[14px]">
                  <span className="text-[#1F1B24] tabular-nums truncate">
                    {prof.hourlyRateLabel || 'Perfil registrado'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveProfessor(prof)}
                    className="font-medium text-[#3D0A5C] hover:underline underline-offset-4 cursor-pointer shrink-0"
                  >
                    Ver perfil
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );

  const renderCommunitySection = () => (
    <section
      key="community"
      aria-labelledby="home-community-heading"
      className="border-t border-[#E7E4E0] pt-12 space-y-10"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2
            id="home-community-heading"
            className="text-[26px] sm:text-[30px] font-medium text-[#1F1B24] leading-[1.2]"
          >
            Descubre la comunidad ORBI
          </h2>
          <p className="mt-2 text-[15px] text-[#5F5A66]">
            Espacios colaborativos para estudiar, debatir y fortalecer el criterio jurídico.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/estudiante/comunidad')}
          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4 whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          Explorar comunidad
          <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-8">
        {prioritizedSpaces.map((space) => (
          <button
            key={space.slug}
            type="button"
            onClick={() => navigate(`/estudiante/comunidad/${space.slug}`)}
            className="group text-left flex flex-col cursor-pointer rounded-[8px]"
          >
            <div
              data-orbi-art-slot={`community-${space.slug}`}
              className="w-full aspect-[4/3] rounded-[8px] bg-[#ECEAE5] group-hover:bg-[#E2DFD9] transition-colors"
              aria-hidden="true"
            />
            <span className="mt-3 text-[15px] sm:text-[16px] font-medium text-[#1F1B24] leading-[1.35] group-hover:text-[#3D0A5C] transition-colors">
              {space.title}
            </span>
          </button>
        ))}
      </div>

      {prioritizedGroups.length > 0 && (
        <div className="pt-4 space-y-4">
          <h3 className="text-[18px] font-medium text-[#1F1B24]">Grupos y actividades disponibles</h3>
          <div className="divide-y divide-[#E7E4E0] border-t border-b border-[#E7E4E0]">
            {prioritizedGroups.map((group) => {
              const availability = getAvailabilityStatus(group, allMemberships);
              const remaining = getRemainingSpots(group, allMemberships);
              const membership = membershipByGroupId.get(group.id);
              return (
                <div
                  key={group.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-[16px] font-medium text-[#1F1B24]">{group.title}</h4>
                      <span className="text-[14px] text-[#5F5A66]">{availability}</span>
                    </div>
                    <p className="text-[14px] text-[#5F5A66]">
                      {group.area} · {group.meetingSchedule} ·{' '}
                      {group.isFree ? 'Gratis' : group.priceLabel || 'Con costo'}
                      {remaining !== null ? ` · ${remaining} cupos disponibles` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveGroup(group)}
                    className="text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4 cursor-pointer self-start sm:self-center shrink-0"
                  >
                    {membership?.status === 'joined'
                      ? 'Ver grupo'
                      : membership?.status === 'pending'
                        ? 'Ver solicitud'
                        : 'Ver y unirme'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );

  const renderServicesSection = () => (
    <section key="services" aria-labelledby="home-services-heading" className="border-t border-[#E7E4E0] pt-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
        <div>
          <h2
            id="home-services-heading"
            className="text-[26px] sm:text-[30px] font-medium text-[#1F1B24] leading-[1.2]"
          >
            Servicios jurídicos
          </h2>
          <p className="mt-2 text-[15px] text-[#5F5A66]">
            Modalidades de orientación, acompañamiento y elaboración documental en ORBI.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/estudiante/servicios')}
          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4 whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          Ver servicios
          <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 border-t border-[#E7E4E0]">
        {ORBI_LEGAL_SERVICE_CATEGORIES.map((srv, index) => {
          const targetRoute =
            srv.id === 'documentos-minutas'
              ? '/estudiante/documentos'
              : `/estudiante/servicios?solicitar=${encodeURIComponent(srv.id)}`;
          const isLeftCol = index % 2 === 0;
          return (
            <button
              key={srv.id}
              type="button"
              onClick={() => navigate(targetRoute)}
              className={`group text-left py-8 border-b border-[#E7E4E0] flex items-start gap-4 cursor-pointer transition-colors hover:bg-[#F4F2EE]/60 ${
                isLeftCol ? 'md:pr-10 md:border-r md:border-[#E7E4E0]' : 'md:pl-10'
              }`}
            >
              <span className="text-[#1F1B24] group-hover:text-[#3D0A5C] transition-colors shrink-0 mt-0.5">
                {SERVICE_ICONS[srv.id] ?? <Briefcase className="w-5 h-5" strokeWidth={1.6} />}
              </span>
              <div className="space-y-1.5 min-w-0">
                <h3 className="text-[18px] font-medium text-[#1F1B24] leading-[1.3] group-hover:text-[#3D0A5C] transition-colors">
                  {srv.title}
                </h3>
                <p className="text-[15px] text-[#5F5A66] leading-[1.6]">{srv.summary}</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="orbi-home-editorial max-w-[1120px] mx-auto pb-16 space-y-10">
      {/* 1. Saludo corto y acceso discreto a mensajes */}
      <section
        aria-label="Saludo"
        className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#E7E4E0]"
      >
        <p className="text-[16px] sm:text-[18px] font-medium text-[#1F1B24]">
          {firstName ? `Hola, ${firstName}` : 'Hola'}
        </p>

        <div className="flex flex-wrap items-center gap-3 text-[14px]">
          <span className="text-[#5F5A66] tabular-nums">
            {unreadMessagesCount === 0
              ? 'Todavía no tienes conversaciones'
              : unreadMessagesCount === 1
                ? '1 mensaje sin leer'
                : `${unreadMessagesCount} mensajes sin leer`}
          </span>
          <button
            type="button"
            onClick={() => navigate('/estudiante/mensajes')}
            className="inline-flex items-center gap-1.5 font-medium text-[#3D0A5C] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            Ver mensajes
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
      </section>

      {/* 2. Título principal, pestañas, buscador y categorías */}
      <section
        aria-labelledby="orbi-home-title"
        className="relative py-8 sm:py-12 lg:py-14 -mx-2 sm:-mx-4 px-2 sm:px-4"
      >
        <HomeOrbitalBackdrop />
        <div className="relative z-20 text-center max-w-[720px] mx-auto">
          <h1
            id="orbi-home-title"
            className="text-[28px] sm:text-[34px] lg:text-[38px] font-medium leading-[1.15] tracking-[-0.025em] text-[#1F1B24]"
          >
            Todo el mundo jurídico, en un solo lugar
          </h1>

          <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.6] text-[#5F5A66] max-w-[560px] mx-auto">
            Aprende, encuentra asesoría y conecta con una comunidad que comparte tu interés por el
            Derecho.
          </p>

          <div ref={searchBoxRef} className="mt-8 max-w-[680px] mx-auto relative">
            <div
              role="tablist"
              aria-label="Categoría de búsqueda"
              className="flex items-center justify-center gap-7 sm:gap-9 border-b border-[#E7E4E0] mb-5 overflow-x-auto orbi-home-scrollbar-none"
            >
              {(['profesores', 'comunidad', 'servicios'] as DiscoveryMode[]).map((key) => {
                const active = mode === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setMode(key);
                      setSuggestionsOpen(false);
                      categoryRailRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                    }}
                    className={`pb-3 text-[15px] whitespace-nowrap transition-colors border-b-2 -mb-px cursor-pointer ${
                      active
                        ? 'border-[#3D0A5C] text-[#3D0A5C] font-medium'
                        : 'border-transparent text-[#5F5A66] hover:text-[#1F1B24] font-normal'
                    }`}
                  >
                    {MODE_META[key].label}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSearchSubmit} className="relative">
              <div className="flex items-center gap-2 bg-white border border-[#E7E4E0] rounded-[8px] pl-4 pr-2 py-2 focus-within:border-[#3D0A5C] transition-colors">
                <Search
                  className="w-[18px] h-[18px] text-[#5F5A66] shrink-0"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
                <label htmlFor="orbi-home-search" className="sr-only">
                  Buscar en {MODE_META[mode].label}
                </label>
                <input
                  id="orbi-home-search"
                  type="text"
                  value={query}
                  onFocus={() => {
                    if (query.trim()) setSuggestionsOpen(true);
                  }}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSuggestionsOpen(e.target.value.trim().length > 0);
                  }}
                  placeholder={MODE_META[mode].placeholder}
                  className="flex-1 min-w-0 bg-transparent text-[15px] text-[#1F1B24] placeholder:text-[#5F5A66]/80 focus:outline-none py-1.5"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setSuggestionsOpen(false);
                    }}
                    aria-label="Limpiar búsqueda"
                    className="p-2 rounded-[8px] text-[#5F5A66] hover:text-[#1F1B24] hover:bg-[#F3F1ED] cursor-pointer shrink-0 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  className="h-10 px-5 rounded-[8px] bg-[#3D0A5C] hover:bg-[#2F0747] text-white text-[14px] font-medium transition-colors cursor-pointer shrink-0"
                >
                  Buscar
                </button>
              </div>

              {suggestionsOpen && query.trim().length > 0 && (
                <div
                  role="listbox"
                  aria-label="Sugerencias de búsqueda"
                  className="absolute left-0 right-0 top-[calc(100%+6px)] bg-white border border-[#E7E4E0] rounded-[8px] py-1 text-left z-40"
                >
                  {liveSuggestions.length === 0 ? (
                    <div className="px-4 py-4">
                      <p className="text-[14px] font-medium text-[#1F1B24]">
                        Sin coincidencias directas para “{query.trim()}”
                      </p>
                      <p className="text-[14px] text-[#5F5A66] mt-0.5">
                        Presiona Buscar para abrir {MODE_META[mode].label} con este filtro.
                      </p>
                    </div>
                  ) : (
                    liveSuggestions.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={item.action}
                        className="w-full px-4 py-2.5 text-left hover:bg-[#F4F2EE] transition-colors cursor-pointer border-b last:border-b-0 border-[#E7E4E0]/60"
                      >
                        <p className="text-[14px] font-medium text-[#1F1B24] truncate">
                          {item.title}
                        </p>
                        <p className="text-[14px] text-[#5F5A66] truncate">{item.subtitle}</p>
                      </button>
                    ))
                  )}
                </div>
              )}
            </form>
          </div>
        </div>

        <div className="relative z-10 mt-8 flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollCategoryRail('left')}
            aria-label="Categorías anteriores"
            className="hidden sm:inline-flex w-8 h-8 rounded-[8px] border border-[#E7E4E0] bg-white text-[#5F5A66] hover:border-[#3D0A5C] hover:text-[#3D0A5C] items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.7} />
          </button>

          <div
            ref={categoryRailRef}
            className="flex-1 flex items-center gap-2 overflow-x-auto orbi-home-scrollbar-none scroll-smooth"
          >
            {quickCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate(cat.to)}
                className="px-4 py-2 rounded-[8px] border border-[#E7E4E0] bg-white text-[14px] font-normal text-[#1F1B24] hover:border-[#3D0A5C] hover:text-[#3D0A5C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {cat.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollCategoryRail('right')}
            aria-label="Siguientes categorías"
            className="hidden sm:inline-flex w-8 h-8 rounded-[8px] border border-[#E7E4E0] bg-white text-[#5F5A66] hover:border-[#3D0A5C] hover:text-[#3D0A5C] items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" strokeWidth={1.7} />
          </button>
        </div>
      </section>

      {/* 5. Mis grupos (solo si ya pertenece o tiene solicitud pendiente) */}
      {myGroups.length > 0 && (
        <section
          aria-labelledby="home-my-groups-heading"
          className="border-t border-[#E7E4E0] pt-12"
        >
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <h2
              id="home-my-groups-heading"
              className="text-[26px] sm:text-[30px] font-medium text-[#1F1B24] leading-[1.2]"
            >
              Mis grupos
            </h2>
            <button
              type="button"
              onClick={() => navigate('/estudiante/mi-actividad?tab=comunidades')}
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4 cursor-pointer"
            >
              Ver en Mi actividad
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          <div className="divide-y divide-[#E7E4E0] border-t border-b border-[#E7E4E0]">
            {myGroups.map(({ group, membership }) => {
              const space = getCommunitySpaceBySlug(group.spaceSlug);
              const nextMeeting = formatMeetingDate(group.nextMeetingDate, group.nextMeetingTime);
              const isPending = membership.status === 'pending';
              return (
                <div
                  key={group.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-[17px] font-medium text-[#1F1B24]">{group.title}</h3>
                      <span
                        className={`text-[14px] px-2.5 py-0.5 rounded-[8px] border ${
                          isPending
                            ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                            : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                        }`}
                      >
                        {isPending ? 'Pendiente de aprobación' : 'Miembro'}
                      </span>
                    </div>
                    <p className="text-[14px] text-[#5F5A66]">
                      {space ? space.shortTitle : 'Comunidad'} · {group.area}
                      {nextMeeting ? ` · Próximo encuentro: ${nextMeeting}` : ` · ${group.meetingSchedule}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveGroup(group)}
                    className="text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4 cursor-pointer self-start sm:self-center shrink-0"
                  >
                    Ver grupo
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 6. Profesores, Comunidad y Servicios en el orden adaptado a intereses */}
      {sectionOrder.map((key) => {
        if (key === 'professors') return renderProfessorsSection();
        if (key === 'community') return renderCommunitySection();
        return renderServicesSection();
      })}

      {/* Modal de grupo / actividad de comunidad */}
      {activeGroup && (
        <CommunityGroupModal
          group={activeGroup}
          userEmail={user.email}
          allMemberships={allMemberships}
          membership={membershipByGroupId.get(activeGroup.id)}
          onClose={() => setActiveGroup(null)}
          onMembershipsChange={() => setMembershipVersion((v) => v + 1)}
        />
      )}

      {/* Modal sobrio para perfil real de profesor */}
      {activeProfessor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1B24]/45"
          role="dialog"
          aria-modal="true"
          aria-label={`Perfil de ${activeProfessor.fullName}`}
          onClick={() => setActiveProfessor(null)}
        >
          <div
            className="w-full max-w-lg rounded-[8px] bg-[#FAFAF8] border border-[#E7E4E0] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 p-6 bg-white border-b border-[#E7E4E0]">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-16 h-16 rounded-[8px] overflow-hidden bg-[#ECEAE5] flex items-center justify-center shrink-0">
                  {activeProfessor.avatarUrl ? (
                    <img
                      src={activeProfessor.avatarUrl}
                      alt={`Fotografía de ${activeProfessor.fullName}`}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <span className="orbi-home-serif text-[22px] font-medium text-[#5F5A66]">
                      {getProfessorInitials(activeProfessor.fullName)}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <h2 className="orbi-home-serif text-[24px] font-medium text-[#1F1B24] leading-tight truncate">
                    {activeProfessor.fullName}
                  </h2>
                  {activeProfessor.headline && (
                    <p className="text-[14px] text-[#5F5A66] mt-1">{activeProfessor.headline}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveProfessor(null)}
                aria-label="Cerrar perfil"
                className="p-1.5 rounded-[8px] text-[#5F5A66] hover:text-[#1F1B24] hover:bg-[#ECEAE5] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {activeProfessor.specialties.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {activeProfessor.specialties.map((sp) => (
                    <span
                      key={sp}
                      className="px-3 py-1 rounded-[8px] border border-[#E7E4E0] bg-white text-[#1F1B24] text-[14px]"
                    >
                      {sp}
                    </span>
                  ))}
                </div>
              )}

              {activeProfessor.bio && (
                <p className="text-[15px] text-[#1F1B24] leading-[1.6]">{activeProfessor.bio}</p>
              )}

              <div className="pt-4 border-t border-[#E7E4E0] space-y-2 text-[14px] text-[#5F5A66]">
                {activeProfessor.education && (
                  <p>
                    <strong className="font-medium text-[#1F1B24]">Formación:</strong>{' '}
                    {activeProfessor.education}
                  </p>
                )}
                {activeProfessor.experienceYears && (
                  <p>
                    <strong className="font-medium text-[#1F1B24]">Experiencia:</strong>{' '}
                    {activeProfessor.experienceYears}
                  </p>
                )}
                {activeProfessor.languages && (
                  <p>
                    <strong className="font-medium text-[#1F1B24]">Idiomas:</strong>{' '}
                    {activeProfessor.languages}
                  </p>
                )}
                {activeProfessor.hourlyRateLabel && (
                  <p>
                    <strong className="font-medium text-[#1F1B24]">Tarifa orientativa:</strong>{' '}
                    {activeProfessor.hourlyRateLabel}
                  </p>
                )}
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <PrivateButton
                  onClick={() => {
                    const name = activeProfessor.fullName;
                    setActiveProfessor(null);
                    if (!studentProfile.hasExploredProfessors) {
                      updateStudentProfile({ hasExploredProfessors: true });
                    }
                    navigate(`/estudiante/explorar?q=${encodeURIComponent(name)}`);
                  }}
                >
                  Ver en Profesores
                </PrivateButton>
                <PrivateButton variant="secondary" onClick={() => setActiveProfessor(null)}>
                  Cerrar
                </PrivateButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
