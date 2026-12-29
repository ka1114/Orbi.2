import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Compass,
  FileText,
  MessageSquare,
  Plus,
  Search,
  Star,
  Trash2,
  UserCircle,
  Users,
  X,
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
} from '../../components/ui/OrbiPrimitives.tsx';
import {
  PrivateButton,
  PrivateEmptyState,
  PrivateFeedbackBanner,
  PrivateFilterChips,
  PrivatePageHeader,
  PrivateSurface,
} from '../../components/private/PrivatePrimitives.tsx';
import { OrbiProfileEditor } from '../../components/profile/OrbiProfileEditor.tsx';
import { CommunitySpacesGrid } from '../community/CommunitySpacePages.tsx';
import { StudentClassesAndCalendarPage } from './StudentCalendarPage.tsx';
import { StudentDashboardPage } from './StudentDashboardPage.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useRouter } from '../../context/RouterContext.tsx';
import { COMMUNITY_SPACES } from '../../data/orbiCommunity.ts';
import {
  ORBI_DOCUMENT_TYPES,
  ORBI_LEGAL_SERVICE_CATEGORIES,
} from '../../data/orbiInstitutional.ts';
import { formatCop, formatShortDate, LEGAL_AREAS } from '../../lib/format.ts';
import {
  formatCopCompact,
  PriceRangeHistogramFilter,
} from '../../components/private/PriceRangeHistogramFilter.tsx';
import {
  EXPLORE_LEGAL_AREAS,
  getProfessorInitials,
  matchesPriceRange,
  matchesProfessorQuery,
  matchesSpecialtyFilter,
  normalizeText,
  parsePriceNumber,
  readRealRegisteredProfessors,
  type RealProfessorProfile,
} from '../../lib/realProfessors.ts';
import {
  orbiDataService,
  PLATFORM_INTEREST_OPTIONS,
  type PlatformInterestId,
} from '../../services/orbiDataService.ts';

/* ------------------------------------------------------------------ */
/* 1. /estudiante                                                      */
/* ------------------------------------------------------------------ */
export function StudentOverviewPage() {
  return <StudentDashboardPage />;
}

/* ------------------------------------------------------------------ */
/* 2. /estudiante/explorar                                             */
/* ------------------------------------------------------------------ */
function getTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function StudentExplorePage() {
  const { search, navigate } = useRouter();
  const { studentProfile, updateStudentProfile, bookClass } = useAuth();
  const [selectedArea, setSelectedArea] = useState('Todas');
  const [query, setQuery] = useState('');
  const [minPrice, setMinPrice] = useState<number | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [activeProfessor, setActiveProfessor] = useState<RealProfessorProfile | null>(null);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [bookingDate, setBookingDate] = useState(getTomorrowIso);
  const [bookingTime, setBookingTime] = useState('10:00');
  const [bookingNote, setBookingNote] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [bookingConfirmedTitle, setBookingConfirmedTitle] = useState<string | null>(null);

  useEffect(() => {
    if (!studentProfile.hasExploredProfessors) {
      updateStudentProfile({ hasExploredProfessors: true });
    }
  }, [studentProfile.hasExploredProfessors, updateStudentProfile]);

  useEffect(() => {
    const params = new URLSearchParams(search);
    const paramQ = params.get('q');
    const paramArea = params.get('area');
    if (paramQ !== null) setQuery(paramQ);
    if (paramArea !== null && EXPLORE_LEGAL_AREAS.includes(paramArea)) {
      setSelectedArea(paramArea);
    }
  }, [search]);

  const openProfessorModal = (prof: RealProfessorProfile) => {
    setActiveProfessor(prof);
    setSelectedClassId(prof.classes && prof.classes.length > 0 ? prof.classes[0].id : '');
    setSelectedSlotId(
      prof.availability && prof.availability.length > 0 ? prof.availability[0].id : '',
    );
    setBookingDate(getTomorrowIso());
    setBookingTime(
      prof.availability && prof.availability.length > 0
        ? prof.availability[0].startTime
        : '10:00',
    );
    setBookingNote('');
    setBookingError('');
    setBookingConfirmedTitle(null);
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProfessor) return;
    setBookingError('');

    if (!bookingDate) {
      setBookingError('Selecciona una fecha para la sesión.');
      return;
    }

    const chosenClass = activeProfessor.classes?.find((c) => c.id === selectedClassId);
    const chosenSlot = activeProfessor.availability?.find((s) => s.id === selectedSlotId);
    const resolvedTime = chosenSlot?.startTime || bookingTime;

    if (!resolvedTime) {
      setBookingError('Selecciona un horario disponible.');
      return;
    }

    const title = chosenClass
      ? chosenClass.title
      : `Tutoría con ${activeProfessor.fullName}`;
    const area =
      chosenClass?.area ||
      activeProfessor.specialties[0] ||
      'Derecho general';

    bookClass({
      title,
      area,
      date: bookingDate,
      startTime: resolvedTime,
      durationMinutes: chosenClass?.durationMinutes ?? 60,
      professorName: activeProfessor.fullName,
      modality: 'Virtual',
      notes: bookingNote.trim() || undefined,
    });

    setBookingConfirmedTitle(`${title} · ${bookingDate} a las ${resolvedTime}`);
    setBookingNote('');
  };

  // Exclusivamente perfiles reales de abogados/profesores registrados (sin datos ficticios)
  const realProfessors = useMemo(() => readRealRegisteredProfessors(), []);

  const realPrices = useMemo(
    () =>
      realProfessors
        .map((prof) => parsePriceNumber(prof.hourlyRateLabel))
        .filter((price): price is number => price !== null && price > 0),
    [realProfessors],
  );

  const filteredProfessors = useMemo(() => {
    return realProfessors.filter(
      (prof) =>
        matchesSpecialtyFilter(prof, selectedArea) &&
        matchesProfessorQuery(prof, query) &&
        matchesPriceRange(prof, minPrice, maxPrice),
    );
  }, [realProfessors, selectedArea, query, minPrice, maxPrice]);

  const hasPriceFilter = minPrice !== null || maxPrice !== null;

  const hasFilters =
    selectedArea !== 'Todas' ||
    query.trim().length > 0 ||
    hasPriceFilter;

  const clearPriceFilter = () => {
    setMinPrice(null);
    setMaxPrice(null);
  };

  const clearAllFilters = () => {
    setSelectedArea('Todas');
    setQuery('');
    setMinPrice(null);
    setMaxPrice(null);
    if (search) navigate('/estudiante/explorar');
  };

  return (
    <div className="space-y-8">
      <PrivatePageHeader
        breadcrumb={[{ label: 'Inicio', to: '/estudiante' }, { label: 'Profesores' }]}
        onNavigate={navigate}
        title="Explorar profesores y materias jurídicas"
        subtitle="Busca por nombre, especialidad o rango de precio. También puedes usar «Otros» para encontrar áreas menos frecuentes."
      />

      <section aria-label="Filtros de búsqueda" className="pb-6 border-b border-[#E7E4E0] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1 min-w-0 space-y-1.5">
            <label
              htmlFor="student-explore-search"
              className="block text-[14px] font-medium text-[#1F1B24]"
            >
              Buscar
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#5F5A66] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="student-explore-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nombre, especialidad, nicho jurídico o precio..."
                className="w-full h-11 pl-10 pr-10 bg-white border border-[#E7E4E0] rounded-[8px] text-[14px] sm:text-[15px] text-[#1F1B24] placeholder:text-[#5F5A66]/70 focus:outline-none focus:border-[#3D0A5C] transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Borrar búsqueda"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-[8px] text-[#5F5A66] hover:text-[#1F1B24] hover:bg-[#ECEAE5] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="shrink-0">
            <PriceRangeHistogramFilter
              prices={realPrices}
              minValue={minPrice}
              maxValue={maxPrice}
              onChange={(nextMin, nextMax) => {
                setMinPrice(nextMin);
                setMaxPrice(nextMax);
              }}
              onClear={clearPriceFilter}
            />
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-[14px] font-medium text-[#1F1B24]">
            Especialidad jurídica
          </span>
          <PrivateFilterChips
            items={EXPLORE_LEGAL_AREAS}
            value={selectedArea}
            onChange={setSelectedArea}
            ariaLabel="Filtrar por especialidad jurídica"
          />
        </div>

        {hasFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E7E4E0] text-[14px] text-[#5F5A66]">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>Filtros activos:</span>
              {selectedArea !== 'Todas' && (
                <span className="font-medium text-[#1F1B24]">{selectedArea}</span>
              )}
              {query.trim() && (
                <span className="font-medium text-[#1F1B24]">“{query.trim()}”</span>
              )}
              {minPrice !== null && (
                <span className="font-medium text-[#1F1B24]">Desde {formatCopCompact(minPrice)}</span>
              )}
              {maxPrice !== null && (
                <span className="font-medium text-[#1F1B24]">Hasta {formatCopCompact(maxPrice)}</span>
              )}
            </div>
            <button
              type="button"
              onClick={clearAllFilters}
              className="font-medium text-[#3D0A5C] underline underline-offset-4 hover:text-[#2F0747] cursor-pointer"
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </section>

      {filteredProfessors.length === 0 ? (
        <PrivateEmptyState
          title={
            hasPriceFilter
              ? 'No hay profesores en este rango'
              : hasFilters || realProfessors.length > 0
                ? 'No encontramos profesores que coincidan con tu búsqueda. Intenta modificar los filtros'
                : 'Directorio en preparación'
          }
          description={
            hasPriceFilter
              ? 'Ajusta los controles o escribe otro valor mínimo y máximo para ampliar tu búsqueda.'
              : hasFilters || realProfessors.length > 0
                ? 'Puedes ajustar la especialidad, seleccionar «Otros», ampliar el rango de precio o buscar por otro término.'
                : 'A medida que abogados y profesores reales completen su perfil profesional en ORBI, aparecerán disponibles aquí.'
          }
          action={
            hasFilters ? (
              <PrivateButton onClick={clearAllFilters}>Limpiar filtros</PrivateButton>
            ) : (
              <>
                <PrivateButton onClick={() => navigate('/estudiante/mi-actividad?tab=clases')}>
                  Ir a mi actividad
                </PrivateButton>
                <PrivateButton
                  variant="secondary"
                  onClick={() => navigate('/estudiante/servicios')}
                >
                  Explorar servicios
                </PrivateButton>
              </>
            )
          }
        />
      ) : (
        <section className="space-y-4" aria-label="Resultados de profesores">
          <p className="text-[14px] text-[#5F5A66]">
            {filteredProfessors.length}{' '}
            {filteredProfessors.length === 1 ? 'profesor encontrado' : 'profesores encontrados'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProfessors.map((prof) => (
              <article
                key={prof.id}
                className="rounded-[8px] bg-white border border-[#E7E4E0] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] bg-[#ECEAE5] overflow-hidden flex items-center justify-center">
                    {prof.avatarUrl ? (
                      <img
                        src={prof.avatarUrl}
                        alt={`Fotografía de ${prof.fullName}`}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <span className="orbi-private-serif text-[34px] font-medium text-[#5F5A66] select-none">
                        {getProfessorInitials(prof.fullName)}
                      </span>
                    )}
                  </div>

                  <div className="p-5 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-[17px] font-semibold text-[#1F1B24] leading-snug truncate">
                          {prof.fullName}
                        </h3>
                        {prof.specialties.length > 0 && (
                          <p className="text-[14px] text-[#5F5A66] truncate mt-0.5">
                            {prof.specialties[0]}
                            {prof.specialties.length > 1 ? ` · +${prof.specialties.length - 1}` : ''}
                          </p>
                        )}
                      </div>

                      {typeof prof.rating === 'number' && prof.reviewCount && prof.reviewCount > 0 ? (
                        <span className="inline-flex items-center gap-1 text-[14px] font-medium text-[#1F1B24] shrink-0 tabular-nums">
                          <Star className="w-3.5 h-3.5 text-[#1F1B24] fill-[#1F1B24]" aria-hidden="true" />
                          {prof.rating.toFixed(1)}
                        </span>
                      ) : null}
                    </div>

                    {(prof.headline || prof.bio) && (
                      <p className="text-[14px] text-[#5F5A66] leading-[1.6] line-clamp-2">
                        {prof.headline || prof.bio}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-[#E7E4E0] flex items-center justify-between gap-3">
                  {prof.hourlyRateLabel ? (
                    <span className="text-[14px] font-medium text-[#1F1B24] tabular-nums">
                      {prof.hourlyRateLabel}
                    </span>
                  ) : (
                    <span className="text-[14px] text-[#5F5A66]">Perfil registrado</span>
                  )}

                  <button
                    type="button"
                    onClick={() => openProfessorModal(prof)}
                    className="text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4 cursor-pointer shrink-0"
                  >
                    Ver perfil
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {activeProfessor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1B24]/45"
          role="dialog"
          aria-modal="true"
          aria-label={`Perfil de ${activeProfessor.fullName}`}
          onClick={() => setActiveProfessor(null)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[8px] bg-[#FAFAF8] border border-[#E7E4E0]"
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
                    <span className="orbi-private-serif text-[22px] font-medium text-[#5F5A66]">
                      {getProfessorInitials(activeProfessor.fullName)}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <h2 className="orbi-private-serif text-[24px] font-medium text-[#1F1B24] leading-tight truncate">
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

            <div className="p-6 space-y-5">
              {activeProfessor.specialties.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {activeProfessor.specialties.map((sp) => (
                    <span
                      key={sp}
                      className="px-3 py-1 rounded-[8px] bg-white border border-[#E7E4E0] text-[#1F1B24] text-[14px]"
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

              <div className="pt-4 border-t border-[#E7E4E0] space-y-4">
                <h3 className="orbi-private-serif text-[20px] font-medium text-[#1F1B24]">
                  Reservar una clase
                </h3>

                {bookingConfirmedTitle ? (
                  <div className="space-y-3">
                    <PrivateFeedbackBanner
                      tone="success"
                      title="Reserva registrada"
                      description={bookingConfirmedTitle}
                    />
                    <div className="flex flex-wrap items-center gap-2.5">
                      <PrivateButton
                        size="sm"
                        onClick={() => {
                          setActiveProfessor(null);
                          navigate('/estudiante/mi-actividad?tab=clases');
                        }}
                      >
                        Ver en Mi actividad
                      </PrivateButton>
                      <PrivateButton
                        variant="secondary"
                        size="sm"
                        onClick={() => setActiveProfessor(null)}
                      >
                        Cerrar
                      </PrivateButton>
                    </div>
                  </div>
                ) : (activeProfessor.classes && activeProfessor.classes.length > 0) ||
                  (activeProfessor.availability && activeProfessor.availability.length > 0) ? (
                  <form onSubmit={handleConfirmBooking} className="space-y-4" noValidate>
                    {activeProfessor.classes && activeProfessor.classes.length > 0 && (
                      <div className="space-y-1.5">
                        <label
                          htmlFor="booking-class"
                          className="block text-[14px] font-medium text-[#1F1B24]"
                        >
                          Clase disponible
                        </label>
                        <select
                          id="booking-class"
                          value={selectedClassId}
                          onChange={(e) => setSelectedClassId(e.target.value)}
                          className="w-full h-10 px-3 bg-white border border-[#E7E4E0] rounded-[8px] text-[14px] text-[#1F1B24] focus:outline-none focus:border-[#3D0A5C]"
                        >
                          {activeProfessor.classes.map((cls) => (
                            <option key={cls.id} value={cls.id}>
                              {cls.title} ({cls.durationMinutes} min · {cls.area})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="booking-date"
                          className="block text-[14px] font-medium text-[#1F1B24]"
                        >
                          Fecha
                        </label>
                        <input
                          id="booking-date"
                          type="date"
                          min={getTomorrowIso()}
                          value={bookingDate}
                          onChange={(e) => setBookingDate(e.target.value)}
                          className="w-full h-10 px-3 bg-white border border-[#E7E4E0] rounded-[8px] text-[14px] text-[#1F1B24] focus:outline-none focus:border-[#3D0A5C]"
                        />
                      </div>

                      {activeProfessor.availability && activeProfessor.availability.length > 0 ? (
                        <div className="space-y-1.5">
                          <label
                            htmlFor="booking-slot"
                            className="block text-[14px] font-medium text-[#1F1B24]"
                          >
                            Franja publicada
                          </label>
                          <select
                            id="booking-slot"
                            value={selectedSlotId}
                            onChange={(e) => {
                              const nextId = e.target.value;
                              setSelectedSlotId(nextId);
                              const matched = activeProfessor.availability?.find(
                                (s) => s.id === nextId,
                              );
                              if (matched) setBookingTime(matched.startTime);
                            }}
                            className="w-full h-10 px-3 bg-white border border-[#E7E4E0] rounded-[8px] text-[14px] text-[#1F1B24] focus:outline-none focus:border-[#3D0A5C]"
                          >
                            {activeProfessor.availability.map((slot) => (
                              <option key={slot.id} value={slot.id}>
                                {slot.day} · {slot.startTime}–{slot.endTime}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <label
                            htmlFor="booking-time"
                            className="block text-[14px] font-medium text-[#1F1B24]"
                          >
                            Hora preferida
                          </label>
                          <input
                            id="booking-time"
                            type="time"
                            value={bookingTime}
                            onChange={(e) => setBookingTime(e.target.value)}
                            className="w-full h-10 px-3 bg-white border border-[#E7E4E0] rounded-[8px] text-[14px] text-[#1F1B24] focus:outline-none focus:border-[#3D0A5C]"
                          />
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="booking-note"
                        className="block text-[14px] font-medium text-[#1F1B24]"
                      >
                        Tema o nota breve (opcional)
                      </label>
                      <textarea
                        id="booking-note"
                        rows={2}
                        value={bookingNote}
                        onChange={(e) => setBookingNote(e.target.value)}
                        placeholder="Indica el tema que deseas revisar en la sesión..."
                        className="w-full p-3 bg-white border border-[#E7E4E0] rounded-[8px] text-[14px] text-[#1F1B24] placeholder:text-[#5F5A66]/70 focus:outline-none focus:border-[#3D0A5C]"
                      />
                    </div>

                    {bookingError && (
                      <PrivateFeedbackBanner
                        tone="error"
                        title={bookingError}
                        onDismiss={() => setBookingError('')}
                      />
                    )}

                    <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                      <PrivateButton
                        variant="secondary"
                        size="sm"
                        onClick={() => setActiveProfessor(null)}
                      >
                        Cerrar
                      </PrivateButton>
                      <PrivateButton type="submit" size="sm">
                        Confirmar reserva
                      </PrivateButton>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-3">
                    <p className="text-[14px] text-[#5F5A66] leading-[1.6]">
                      Este profesor aún no ha publicado horarios disponibles.
                    </p>
                    <div className="flex justify-end">
                      <PrivateButton
                        variant="secondary"
                        size="sm"
                        onClick={() => setActiveProfessor(null)}
                      >
                        Cerrar
                      </PrivateButton>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. /estudiante/mis-clases (unifica Mis clases + Calendario)         */
/* ------------------------------------------------------------------ */
export function StudentClassesPage() {
  return <StudentClassesAndCalendarPage />;
}

/* ------------------------------------------------------------------ */
/* 5. /estudiante/servicios                                            */
/* ------------------------------------------------------------------ */
export function StudentServicesPage() {
  const { search, navigate } = useRouter();
  const { user, addServiceRequest } = useAuth();
  const [query, setQuery] = useState('');
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    ORBI_LEGAL_SERVICE_CATEGORIES[0].id,
  );
  const [area, setArea] = useState('Derecho Civil y Familia');
  const [preferredLawyerName, setPreferredLawyerName] = useState('');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [contactEmail, setContactEmail] = useState(user.email || '');
  const [formError, setFormError] = useState('');
  const [requestNotice, setRequestNotice] = useState<string | null>(null);

  const realLawyers = useMemo(() => readRealRegisteredProfessors(), []);

  useEffect(() => {
    const params = new URLSearchParams(search);
    const paramQ = params.get('q');
    const paramSolicitar = params.get('solicitar');
    if (paramQ !== null) setQuery(paramQ);
    if (paramSolicitar) {
      const exists = ORBI_LEGAL_SERVICE_CATEGORIES.some((c) => c.id === paramSolicitar);
      if (exists) {
        setSelectedCategoryId(paramSolicitar);
        setShowRequestForm(true);
      }
    }
  }, [search]);

  const normalizedQuery = normalizeText(query);

  const filteredServices = useMemo(() => {
    if (!normalizedQuery) return ORBI_LEGAL_SERVICE_CATEGORIES;
    return ORBI_LEGAL_SERVICE_CATEGORIES.filter((srv) => {
      const haystack = normalizeText(
        [srv.title, srv.audience, srv.summary, srv.deliverables.join(' ')].join(' '),
      );
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  const matchingDocTypes = useMemo(() => {
    if (!normalizedQuery) return [];
    return ORBI_DOCUMENT_TYPES.filter((doc) => {
      const haystack = normalizeText([doc.title, doc.area, doc.description].join(' '));
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  const selectedCategory =
    ORBI_LEGAL_SERVICE_CATEGORIES.find((c) => c.id === selectedCategoryId) ??
    ORBI_LEGAL_SERVICE_CATEGORIES[0];

  const openRequestForCategory = (categoryId: string) => {
    if (categoryId === 'documentos-minutas') {
      navigate('/estudiante/documentos');
      return;
    }
    setSelectedCategoryId(categoryId);
    setFormError('');
    setRequestNotice(null);
    setShowRequestForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!title.trim() || !summary.trim()) {
      setFormError('Escribe un asunto y una breve descripción de tu consulta.');
      return;
    }
    if (contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setFormError('El correo de contacto no tiene un formato válido.');
      return;
    }

    addServiceRequest({
      categoryId: selectedCategory.id,
      categoryTitle: selectedCategory.title,
      area,
      title: title.trim(),
      summary: summary.trim(),
      preferredLawyerName: preferredLawyerName.trim() || undefined,
      contactEmail: contactEmail.trim() || 'Sin correo especificado',
    });

    setRequestNotice(`Solicitud registrada: “${title.trim()}”.`);
    setTitle('');
    setSummary('');
    setPreferredLawyerName('');
    setShowRequestForm(false);
  };

  return (
    <div className="space-y-8">
      <PrivatePageHeader
        breadcrumb={[{ label: 'Inicio', to: '/estudiante' }, { label: 'Servicios' }]}
        onNavigate={navigate}
        title="Servicios jurídicos y acompañamiento"
        subtitle="Elige la modalidad que necesitas, consulta los profesionales registrados y registra tu solicitud en pocos pasos."
        actions={
          <div className="flex flex-wrap gap-2.5">
            <PrivateButton onClick={() => setShowRequestForm((prev) => !prev)}>
              <Plus className="w-4 h-4" />
              {showRequestForm ? 'Cerrar formulario' : 'Nueva solicitud'}
            </PrivateButton>
            <PrivateButton
              variant="secondary"
              onClick={() => navigate('/estudiante/documentos')}
            >
              Solicitar documento
            </PrivateButton>
          </div>
        }
      />

      {requestNotice && (
        <div className="space-y-2.5">
          <PrivateFeedbackBanner
            tone="success"
            title={requestNotice}
            description="Puedes seguir el estado de tu solicitud desde Mi actividad."
            onDismiss={() => setRequestNotice(null)}
          />
          <button
            type="button"
            onClick={() => navigate('/estudiante/mi-actividad?tab=solicitudes')}
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4 cursor-pointer"
          >
            Ver en Mi actividad
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {showRequestForm && (
        <PrivateSurface
          title="Registrar solicitud de servicio"
          subtitle="La solicitud quedará guardada en tu cuenta y aparecerá en Mi actividad → Mis solicitudes."
        >
          <form onSubmit={handleSubmitRequest} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="srv-category"
                  className="block text-[14px] font-medium text-[#1F1B24]"
                >
                  Modalidad
                </label>
                <select
                  id="srv-category"
                  value={selectedCategoryId}
                  onChange={(e) => setSelectedCategoryId(e.target.value)}
                  className="w-full h-11 px-3 bg-white border border-[#E7E4E0] rounded-[8px] text-[14px] text-[#1F1B24] focus:outline-none focus:border-[#3D0A5C]"
                >
                  {ORBI_LEGAL_SERVICE_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="srv-area"
                  className="block text-[14px] font-medium text-[#1F1B24]"
                >
                  Área jurídica
                </label>
                <select
                  id="srv-area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full h-11 px-3 bg-white border border-[#E7E4E0] rounded-[8px] text-[14px] text-[#1F1B24] focus:outline-none focus:border-[#3D0A5C]"
                >
                  {LEGAL_AREAS.filter((a) => a !== 'Todas').map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {realLawyers.length > 0 && (
              <div className="space-y-1.5">
                <label
                  htmlFor="srv-lawyer"
                  className="block text-[14px] font-medium text-[#1F1B24]"
                >
                  Profesional de preferencia (opcional)
                </label>
                <select
                  id="srv-lawyer"
                  value={preferredLawyerName}
                  onChange={(e) => setPreferredLawyerName(e.target.value)}
                  className="w-full h-11 px-3 bg-white border border-[#E7E4E0] rounded-[8px] text-[14px] text-[#1F1B24] focus:outline-none focus:border-[#3D0A5C]"
                >
                  <option value="">Sin preferencia</option>
                  {realLawyers.map((lawyer) => (
                    <option key={lawyer.id} value={lawyer.fullName}>
                      {lawyer.fullName}
                      {lawyer.specialties.length > 0 ? ` — ${lawyer.specialties[0]}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="srv-title"
                  className="block text-[14px] font-medium text-[#1F1B24]"
                >
                  Asunto *
                </label>
                <input
                  id="srv-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. Consulta sobre contrato laboral"
                  className="w-full h-11 px-3.5 bg-white border border-[#E7E4E0] rounded-[8px] text-[14px] text-[#1F1B24] placeholder:text-[#5F5A66]/70 focus:outline-none focus:border-[#3D0A5C]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="srv-email"
                  className="block text-[14px] font-medium text-[#1F1B24]"
                >
                  Correo de contacto
                </label>
                <input
                  id="srv-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  className="w-full h-11 px-3.5 bg-white border border-[#E7E4E0] rounded-[8px] text-[14px] text-[#1F1B24] placeholder:text-[#5F5A66]/70 focus:outline-none focus:border-[#3D0A5C]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="srv-summary"
                className="block text-[14px] font-medium text-[#1F1B24]"
              >
                Resumen de tu caso o duda *
              </label>
              <textarea
                id="srv-summary"
                rows={3}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Describe brevemente el contexto y qué tipo de acompañamiento necesitas..."
                className="w-full p-3.5 bg-white border border-[#E7E4E0] rounded-[8px] text-[14px] text-[#1F1B24] placeholder:text-[#5F5A66]/70 focus:outline-none focus:border-[#3D0A5C]"
              />
            </div>

            {formError && (
              <PrivateFeedbackBanner
                tone="error"
                title={formError}
                onDismiss={() => setFormError('')}
              />
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <PrivateButton type="submit">Enviar solicitud</PrivateButton>
              <PrivateButton
                variant="secondary"
                onClick={() => setShowRequestForm(false)}
              >
                Cancelar
              </PrivateButton>
            </div>
          </form>
        </PrivateSurface>
      )}

      <section aria-label="Buscar servicios" className="pb-6 border-b border-[#E7E4E0] space-y-3">
        <div className="relative max-w-2xl">
          <label htmlFor="student-services-search" className="sr-only">
            Buscar servicios jurídicos
          </label>
          <Search
            className="w-4 h-4 text-[#5F5A66] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="student-services-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar asesorías, mentorías, revisión o redacción de minutas..."
            className="w-full h-11 pl-10 pr-10 bg-white border border-[#E7E4E0] rounded-[8px] text-[14px] sm:text-[15px] text-[#1F1B24] placeholder:text-[#5F5A66]/70 focus:outline-none focus:border-[#3D0A5C] transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                if (search) navigate('/estudiante/servicios');
              }}
              aria-label="Limpiar búsqueda"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-[8px] text-[#5F5A66] hover:text-[#1F1B24] hover:bg-[#ECEAE5] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        {query.trim() && (
          <div className="flex flex-wrap items-center gap-3 text-[14px] text-[#5F5A66]">
            <span>
              Mostrando resultados para <strong className="text-[#1F1B24]">“{query.trim()}”</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                if (search) navigate('/estudiante/servicios');
              }}
              className="font-medium text-[#3D0A5C] underline underline-offset-4 cursor-pointer"
            >
              Ver todos
            </button>
          </div>
        )}
      </section>

      {filteredServices.length === 0 && matchingDocTypes.length === 0 ? (
        <PrivateEmptyState
          title="No encontramos servicios que coincidan con tu búsqueda"
          description="Prueba con términos como asesorías, mentorías, documentos, revisión o redacción."
          action={
            <PrivateButton
              variant="secondary"
              onClick={() => {
                setQuery('');
                if (search) navigate('/estudiante/servicios');
              }}
            >
              Ver todos los servicios
            </PrivateButton>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredServices.map((srv) => (
            <article
              key={srv.id}
              className="bg-white border border-[#E7E4E0] rounded-[8px] p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <p className="text-[14px] font-medium text-[#5F5A66]">{srv.audience}</p>
                <h2 className="orbi-private-serif text-[22px] font-medium leading-[1.24] text-[#1F1B24]">
                  {srv.title}
                </h2>
                <p className="text-[15px] text-[#5F5A66] leading-[1.6]">{srv.summary}</p>
                <p className="text-[14px] text-[#1F1B24]/80 pt-1 leading-[1.6]">
                  {srv.deliverables.join(' · ')}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E7E4E0] flex flex-wrap items-center justify-between gap-3">
                <PrivateButton
                  size="sm"
                  onClick={() => openRequestForCategory(srv.id)}
                >
                  {srv.id === 'documentos-minutas'
                    ? 'Solicitar documento'
                    : 'Solicitar asesoría'}
                </PrivateButton>

                {srv.id !== 'documentos-minutas' && (
                  <button
                    type="button"
                    onClick={() => navigate('/estudiante/explorar')}
                    className="text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4 cursor-pointer"
                  >
                    Ver profesionales
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {matchingDocTypes.length > 0 && (
        <section className="space-y-4">
          <h2 className="orbi-private-serif text-[22px] font-medium text-[#1F1B24]">
            Tipos de documento relacionados
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matchingDocTypes.map((doc) => (
              <article
                key={doc.id}
                className="bg-white border border-[#E7E4E0] rounded-[8px] p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <p className="text-[14px] text-[#5F5A66]">{doc.area}</p>
                  <h3 className="orbi-private-serif text-[19px] font-medium text-[#1F1B24]">
                    {doc.title}
                  </h3>
                  <p className="text-[14px] text-[#5F5A66] leading-[1.55]">{doc.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/estudiante/documentos')}
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4 cursor-pointer self-start"
                >
                  Solicitar en Documentos
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {realLawyers.length === 0 ? (
        <p className="text-[14px] text-[#5F5A66] pt-2 border-t border-[#E7E4E0]">
          Aún no hay abogados registrados con disponibilidad pública. Puedes registrar tu solicitud
          y consultarla desde{' '}
          <button
            type="button"
            onClick={() => navigate('/estudiante/mi-actividad?tab=solicitudes')}
            className="text-[#3D0A5C] font-medium underline underline-offset-4 cursor-pointer"
          >
            Mi actividad
          </button>
          .
        </p>
      ) : (
        <section className="space-y-4 pt-2 border-t border-[#E7E4E0]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="orbi-private-serif text-[22px] font-medium text-[#1F1B24]">
              Profesionales registrados
            </h2>
            <button
              type="button"
              onClick={() => navigate('/estudiante/explorar')}
              className="text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4 cursor-pointer"
            >
              Explorar directorio
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {realLawyers.slice(0, 3).map((lawyer) => (
              <div
                key={lawyer.id}
                className="bg-white border border-[#E7E4E0] rounded-[8px] p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-[15px] font-medium text-[#1F1B24] truncate">
                    {lawyer.fullName}
                  </p>
                  {lawyer.specialties.length > 0 && (
                    <p className="text-[14px] text-[#5F5A66] truncate">{lawyer.specialties[0]}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPreferredLawyerName(lawyer.fullName);
                    setShowRequestForm(true);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4 shrink-0 cursor-pointer"
                >
                  Solicitar
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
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
        breadcrumb={[{ label: 'Inicio', to: '/estudiante' }, { label: 'Documentos' }]}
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
        <div className="space-y-2">
          <OrbiFeedbackBanner
            tone="success"
            title={notice}
            description="El borrador quedó guardado en tu sesión y aparece en Mi actividad."
            onDismiss={() => setNotice(null)}
          />
          <button
            type="button"
            onClick={() => navigate('/estudiante/mi-actividad?tab=solicitudes')}
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4 cursor-pointer"
          >
            Ver en Mi actividad → Mis solicitudes
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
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
  const { search, navigate } = useRouter();
  const community = orbiDataService.getCommunitySpaces();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(search);
    const paramQ = params.get('q');
    if (paramQ !== null) setQuery(paramQ);
  }, [search]);

  const normalizedQuery = normalizeText(query);

  const filteredSpaces = useMemo(() => {
    if (!normalizedQuery) return COMMUNITY_SPACES;
    return COMMUNITY_SPACES.filter((space) => {
      const haystack = normalizeText(
        [
          space.title,
          space.shortTitle,
          space.description,
          space.filterOptions.map((f) => f.label).join(' '),
        ].join(' '),
      );
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Home', to: '/estudiante' }, { label: 'Comunidad' }]}
        onNavigate={navigate}
        kicker="Comunidad"
        title="Comunidad académica ORBI"
        subtitle="Recorre los ocho espacios colaborativos diseñados para el estudio, la lectura y el debate jurídico."
      />

      <OrbiPanel className="space-y-3">
        <div className="relative">
          <label htmlFor="student-community-search" className="sr-only">
            Buscar espacios de comunidad
          </label>
          <Search className="w-4 h-4 text-[#8B6CE8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="student-community-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar clubes de estudio, lectura, charlas, talleres o seminarios..."
            className="orbi-input w-full pl-10 pr-9 py-2.5 text-sm text-[#1A0B2E]"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                if (search) navigate('/estudiante/comunidad');
              }}
              aria-label="Limpiar búsqueda"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#7B7190] hover:text-[#1A0B2E] hover:bg-[#F3ECFC] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        {query.trim() && (
          <div className="flex items-center justify-between gap-2 text-sm text-[#43076E]">
            <span>
              Mostrando espacios para <strong>“{query.trim()}”</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                if (search) navigate('/estudiante/comunidad');
              }}
              className="font-medium underline underline-offset-2 hover:text-[#C026D3] cursor-pointer"
            >
              Ver todos
            </button>
          </div>
        )}
      </OrbiPanel>

      {filteredSpaces.length === 0 ? (
        <OrbiEmptyState
          icon={<Users className="w-4 h-4" />}
          title="No encontramos espacios que coincidan con tu búsqueda"
          description="Explora nuestros clubes de estudio, clubes de lectura, charlas, talleres, seminarios, laboratorios, mesas o mentorías grupales."
          action={
            <OrbiButton
              variant="secondary"
              onClick={() => {
                setQuery('');
                if (search) navigate('/estudiante/comunidad');
              }}
            >
              Ver todos los espacios
            </OrbiButton>
          }
        />
      ) : (
        <CommunitySpacesGrid
          basePath="/estudiante/comunidad"
          onNavigate={navigate}
          spaces={filteredSpaces}
        />
      )}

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
    <div className="space-y-8">
      <PrivatePageHeader
        breadcrumb={[{ label: 'Inicio', to: '/estudiante' }, { label: 'Mensajes' }]}
        onNavigate={navigate}
        title="Mensajes"
        subtitle="Bandeja directa para coordinar sesiones, consultas previas y seguimiento con tus profesores."
      />

      <PrivateEmptyState
        title="Todavía no tienes conversaciones"
        description="Aquí aparecerán tus mensajes cuando inicies una clase, asesoría o consulta con un profesional de ORBI."
        action={
          <PrivateButton onClick={() => navigate('/estudiante')}>
            Explorar ORBI
          </PrivateButton>
        }
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 9. /estudiante/perfil                                               */
/* ------------------------------------------------------------------ */
export function StudentProfilePage() {
  return <OrbiProfileEditor mode="student" />;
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
        breadcrumb={[{ label: 'Inicio', to: '/estudiante' }, { label: 'Configuración' }]}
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
