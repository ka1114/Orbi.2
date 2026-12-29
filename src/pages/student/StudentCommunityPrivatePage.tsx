import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import {
  PrivateButton,
  PrivateEmptyState,
  PrivateFilterChips,
  PrivatePageHeader,
} from '../../components/private/PrivatePrimitives.tsx';
import { CommunityGroupModal } from '../../components/private/CommunityGroupModal.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useRouter } from '../../context/RouterContext.tsx';
import {
  COMMUNITY_SPACES,
  getCommunitySpaceBySlug,
  type CommunitySpaceDefinition,
} from '../../data/orbiCommunity.ts';
import {
  formatMeetingDate,
  getAvailabilityStatus,
  getRemainingSpots,
  getUserMemberships,
  inferSpaceKind,
  readAllMemberships,
  readCommunityGroups,
  sortCommunitySpacesByInterests,
} from '../../lib/communityGroups.ts';
import { normalizeText } from '../../lib/realProfessors.ts';
import type {
  CommunityAvailabilityStatus,
  CommunityGroupRecord,
} from '../../services/orbiDataService.ts';

function statusBadgeClasses(status: CommunityAvailabilityStatus): string {
  switch (status) {
    case 'Inscripciones abiertas':
      return 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]';
    case 'Próximamente':
      return 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]';
    case 'Cupos agotados':
    case 'Inscripciones cerradas':
      return 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]';
  }
}

export function StudentCommunityPrivatePage() {
  const { search, navigate } = useRouter();
  const { user, studentProfile } = useAuth();
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState('Todos');
  const [activeGroup, setActiveGroup] = useState<CommunityGroupRecord | null>(null);
  const [membershipVersion, setMembershipVersion] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(search);
    const q = params.get('q');
    if (q !== null) setQuery(q);
  }, [search]);

  const groups = useMemo(() => readCommunityGroups(), [membershipVersion]);
  const allMemberships = useMemo(() => readAllMemberships(), [membershipVersion]);
  const userMemberships = useMemo(
    () => getUserMemberships(user.email),
    [user.email, membershipVersion],
  );
  const membershipByGroupId = useMemo(
    () => new Map(userMemberships.map((m) => [m.groupId, m])),
    [userMemberships],
  );

  const orderedSpaces = useMemo(
    () =>
      sortCommunitySpacesByInterests(
        COMMUNITY_SPACES,
        studentProfile.interests,
        studentProfile.platformInterests,
      ),
    [studentProfile.interests, studentProfile.platformInterests],
  );

  const normQuery = normalizeText(query);

  const filteredSpaces = useMemo(() => {
    return orderedSpaces.filter((space) => {
      const kind = inferSpaceKind(space.slug);
      if (kindFilter === 'Clubes permanentes' && kind !== 'permanent-club') return false;
      if (kindFilter === 'Charlas y eventos' && kind !== 'scheduled-event') return false;
      if (!normQuery) return true;
      const hay = normalizeText(
        [
          space.title,
          space.shortTitle,
          space.description,
          space.filterOptions.map((o) => o.label).join(' '),
        ].join(' '),
      );
      return hay.includes(normQuery);
    });
  }, [orderedSpaces, kindFilter, normQuery]);

  const filteredGroups = useMemo(() => {
    return groups.filter((group) => {
      if (kindFilter === 'Clubes permanentes' && group.kind !== 'permanent-club') return false;
      if (kindFilter === 'Charlas y eventos' && group.kind !== 'scheduled-event') return false;
      if (!normQuery) return true;
      const hay = normalizeText(
        [group.title, group.area, group.description, group.meetingSchedule].join(' '),
      );
      return hay.includes(normQuery);
    });
  }, [groups, kindFilter, normQuery]);

  return (
    <div className="space-y-8">
      <PrivatePageHeader
        breadcrumb={[{ label: 'Inicio', to: '/estudiante' }, { label: 'Comunidad' }]}
        onNavigate={navigate}
        title="Comunidad ORBI"
        subtitle="Explora clubes permanentes y eventos con fecha para estudiar, debatir y aprender junto a otros miembros."
      />

      <section aria-label="Filtrar comunidad" className="pb-6 border-b border-[#E7E4E0] space-y-4">
        <div className="max-w-xl space-y-1.5">
          <label
            htmlFor="private-community-search"
            className="block text-[14px] font-medium text-[#1F1B24]"
          >
            Buscar espacio o actividad
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#5F5A66] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="private-community-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ej. clubes de estudio, lectura, talleres o derecho penal"
              className="w-full h-11 pl-10 pr-10 bg-white border border-[#E7E4E0] rounded-[8px] text-[14px] sm:text-[15px] text-[#1F1B24] placeholder:text-[#5F5A66]/70 focus:outline-none focus:border-[#3D0A5C]"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  if (search) navigate('/estudiante/comunidad');
                }}
                aria-label="Borrar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-[8px] text-[#5F5A66] hover:text-[#1F1B24] hover:bg-[#ECEAE5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <PrivateFilterChips
          items={['Todos', 'Clubes permanentes', 'Charlas y eventos']}
          value={kindFilter}
          onChange={setKindFilter}
          ariaLabel="Filtrar por tipo de espacio"
        />
      </section>

      {filteredGroups.length > 0 && (
        <section aria-label="Actividades y grupos disponibles" className="space-y-4">
          <h2 className="orbi-private-serif text-[24px] font-medium text-[#1F1B24]">
            Actividades disponibles
          </h2>
          <div className="divide-y divide-[#E7E4E0] border-t border-b border-[#E7E4E0]">
            {filteredGroups.map((group) => {
              const availability = getAvailabilityStatus(group, allMemberships);
              const remaining = getRemainingSpots(group, allMemberships);
              const membership = membershipByGroupId.get(group.id);
              const nextMeeting = formatMeetingDate(group.nextMeetingDate, group.nextMeetingTime);
              return (
                <div
                  key={group.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[17px] font-medium text-[#1F1B24]">{group.title}</h3>
                      <span
                        className={`text-[14px] px-2.5 py-0.5 rounded-[8px] border ${statusBadgeClasses(availability)}`}
                      >
                        {availability}
                      </span>
                    </div>
                    <p className="text-[14px] text-[#5F5A66]">
                      {group.kind === 'scheduled-event' ? 'Evento' : 'Club permanente'} ·{' '}
                      {group.area} · {nextMeeting || group.meetingSchedule} ·{' '}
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
                      ? 'Ver espacio'
                      : membership?.status === 'pending'
                        ? 'Ver solicitud'
                        : 'Conocer y unirme'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section aria-label="Tipos de espacios en ORBI" className="space-y-5">
        <h2 className="orbi-private-serif text-[24px] font-medium text-[#1F1B24]">
          Espacios de la comunidad
        </h2>

        {filteredSpaces.length === 0 ? (
          <PrivateEmptyState
            title="No encontramos espacios que coincidan con tu búsqueda"
            description="Prueba con otro término o restablece el filtro para recorrer los ocho espacios de ORBI."
            action={
              <PrivateButton
                onClick={() => {
                  setQuery('');
                  setKindFilter('Todos');
                }}
              >
                Ver todos los espacios
              </PrivateButton>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-8">
            {filteredSpaces.map((space) => {
              const kind = inferSpaceKind(space.slug);
              return (
                <button
                  key={space.slug}
                  type="button"
                  onClick={() => navigate(`/estudiante/comunidad/${space.slug}`)}
                  className="group text-left flex flex-col cursor-pointer rounded-[8px]"
                >
                  <div
                    className="w-full aspect-[4/3] rounded-[8px] bg-[#ECEAE5] group-hover:bg-[#E2DFD9] transition-colors"
                    aria-hidden="true"
                  />
                  <span className="mt-3 text-[16px] font-medium text-[#1F1B24] group-hover:text-[#3D0A5C] transition-colors leading-[1.35]">
                    {space.title}
                  </span>
                  <span className="mt-1 text-[14px] text-[#5F5A66]">
                    {kind === 'scheduled-event' ? 'Eventos con fecha' : 'Club permanente'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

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
    </div>
  );
}

export function StudentCommunitySpacePrivatePage({ slug }: { slug: string }) {
  const { navigate } = useRouter();
  const { user } = useAuth();
  const space: CommunitySpaceDefinition | undefined = getCommunitySpaceBySlug(slug);

  const [selectedFilter, setSelectedFilter] = useState('Todas');
  const [activeGroup, setActiveGroup] = useState<CommunityGroupRecord | null>(null);
  const [membershipVersion, setMembershipVersion] = useState(0);

  useEffect(() => {
    setSelectedFilter(space?.filterOptions[0]?.label ?? 'Todas');
  }, [space?.slug]);

  const groups = useMemo(() => readCommunityGroups(), [membershipVersion]);
  const allMemberships = useMemo(() => readAllMemberships(), [membershipVersion]);
  const userMemberships = useMemo(
    () => getUserMemberships(user.email),
    [user.email, membershipVersion],
  );
  const membershipByGroupId = useMemo(
    () => new Map(userMemberships.map((m) => [m.groupId, m])),
    [userMemberships],
  );

  if (!space) {
    return (
      <div className="space-y-8">
        <PrivatePageHeader
          breadcrumb={[
            { label: 'Inicio', to: '/estudiante' },
            { label: 'Comunidad', to: '/estudiante/comunidad' },
            { label: 'No disponible' },
          ]}
          onNavigate={navigate}
          title="Espacio no encontrado"
          subtitle="La categoría que buscas no forma parte de los espacios de ORBI."
        />
        <PrivateEmptyState
          title="Regresa al directorio de comunidad"
          description="Explora los ocho espacios disponibles en ORBI."
          action={
            <PrivateButton onClick={() => navigate('/estudiante/comunidad')}>
              <ArrowLeft className="w-4 h-4" />
              Volver a Comunidad
            </PrivateButton>
          }
        />
      </div>
    );
  }

  const kind = inferSpaceKind(space.slug);
  const spaceGroups = groups.filter((g) => g.spaceSlug === space.slug);
  const filterLabels = space.filterOptions.map((o) => o.label);
  const visibleGroups = spaceGroups.filter((g) => {
    if (!selectedFilter || selectedFilter === filterLabels[0]) return true;
    return normalizeText(`${g.area} ${g.title} ${g.description}`).includes(
      normalizeText(selectedFilter),
    );
  });

  return (
    <div className="space-y-8">
      <PrivatePageHeader
        breadcrumb={[
          { label: 'Inicio', to: '/estudiante' },
          { label: 'Comunidad', to: '/estudiante/comunidad' },
          { label: space.shortTitle },
        ]}
        onNavigate={navigate}
        title={space.title}
        subtitle={space.description}
        actions={
          <PrivateButton variant="secondary" onClick={() => navigate('/estudiante/comunidad')}>
            <ArrowLeft className="w-4 h-4" />
            Volver a Comunidad
          </PrivateButton>
        }
      />

      <section className="pb-6 border-b border-[#E7E4E0] space-y-3">
        <p className="text-[15px] text-[#5F5A66] max-w-3xl leading-[1.6]">{space.purpose}</p>
        <p className="text-[14px] text-[#1F1B24] font-medium">
          Tipo de espacio:{' '}
          <span className="font-normal text-[#5F5A66]">
            {kind === 'scheduled-event'
              ? 'Actividades con fecha específica e inscripción'
              : 'Club permanente con ingreso o solicitud'}
          </span>
        </p>
      </section>

      {filterLabels.length > 0 && (
        <PrivateFilterChips
          items={filterLabels}
          value={selectedFilter}
          onChange={setSelectedFilter}
          ariaLabel={space.filterLabel}
        />
      )}

      {visibleGroups.length === 0 ? (
        <PrivateEmptyState
          title={space.emptyTitle}
          description={space.emptyDescription}
          action={
            <PrivateButton
              variant="secondary"
              onClick={() => navigate('/estudiante/comunidad')}
            >
              Explorar otros espacios
            </PrivateButton>
          }
        />
      ) : (
        <div className="divide-y divide-[#E7E4E0] border-t border-b border-[#E7E4E0]">
          {visibleGroups.map((group) => {
            const availability = getAvailabilityStatus(group, allMemberships);
            const remaining = getRemainingSpots(group, allMemberships);
            const membership = membershipByGroupId.get(group.id);
            const nextMeeting = formatMeetingDate(group.nextMeetingDate, group.nextMeetingTime);
            return (
              <div
                key={group.id}
                className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="orbi-private-serif text-[20px] font-medium text-[#1F1B24]">
                      {group.title}
                    </h2>
                    <span
                      className={`text-[14px] px-2.5 py-0.5 rounded-[8px] border ${statusBadgeClasses(availability)}`}
                    >
                      {availability}
                    </span>
                  </div>
                  <p className="text-[14px] text-[#5F5A66] leading-[1.6]">{group.description}</p>
                  <p className="text-[14px] text-[#5F5A66]">
                    {group.area} · {nextMeeting || group.meetingSchedule} ·{' '}
                    {group.isFree ? 'Gratis' : group.priceLabel || 'Con costo'}
                    {remaining !== null ? ` · ${remaining} cupos disponibles` : ''}
                  </p>
                </div>
                <div className="shrink-0">
                  <PrivateButton
                    variant={membership?.status === 'joined' ? 'secondary' : 'primary'}
                    onClick={() => setActiveGroup(group)}
                  >
                    {membership?.status === 'joined'
                      ? 'Ver espacio'
                      : membership?.status === 'pending'
                        ? 'Ver solicitud'
                        : 'Ver detalles'}
                  </PrivateButton>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {space.referenceTracks && space.referenceTracks.length > 0 && (
        <section className="pt-4 space-y-4">
          <div className="space-y-1">
            <h2 className="orbi-private-serif text-[22px] font-medium text-[#1F1B24]">
              Categorías temáticas de referencia
            </h2>
            {space.referenceTracksNote && (
              <p className="text-[14px] text-[#5F5A66] max-w-2xl">{space.referenceTracksNote}</p>
            )}
          </div>
          <div className="divide-y divide-[#E7E4E0] border-t border-b border-[#E7E4E0]">
            {space.referenceTracks.map((track) => (
              <div key={track.id} className="py-4 space-y-0.5">
                <h3 className="text-[16px] font-medium text-[#1F1B24]">{track.title}</h3>
                <p className="text-[14px] text-[#5F5A66]">{track.focus}</p>
              </div>
            ))}
          </div>
        </section>
      )}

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
    </div>
  );
}
