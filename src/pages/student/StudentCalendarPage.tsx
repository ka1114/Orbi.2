import React, { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  MonitorPlay,
  User,
  XCircle,
} from 'lucide-react';
import {
  OrbiButton,
  OrbiEmptyState,
  OrbiPageHeader,
  OrbiPanel,
  OrbiSegmentedTabs,
} from '../../components/ui/OrbiPrimitives.tsx';
import { TileOrbitalAccent } from '../../components/visuals/DashboardOrbitalDecor.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useRouter } from '../../context/RouterContext.tsx';
import type { ScheduledClassItem, ScheduledClassStatus } from '../../services/orbiDataService.ts';

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatMonthTitle(year: number, monthIndex: number): string {
  const label = new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric' }).format(
    new Date(year, monthIndex, 1),
  );
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function formatLongDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const label = new Intl.DateTimeFormat('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(y, m - 1, d));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function getStatusMeta(status: ScheduledClassStatus) {
  switch (status) {
    case 'Confirmada':
      return {
        label: 'Confirmada',
        className: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
        icon: <CheckCircle2 className="w-3.5 h-3.5" />,
        canEnterClassroom: true,
      };
    case 'Completada':
      return {
        label: 'Completada',
        className: 'bg-[#F3ECFC] text-[#43076E] border-[#E0D1F5]',
        icon: <CheckCircle2 className="w-3.5 h-3.5" />,
        canEnterClassroom: false,
      };
    case 'Cancelada':
      return {
        label: 'Cancelada',
        className: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
        icon: <XCircle className="w-3.5 h-3.5" />,
        canEnterClassroom: false,
      };
    default:
      return {
        label: 'Programada',
        className: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
        icon: <Clock className="w-3.5 h-3.5" />,
        canEnterClassroom: true,
      };
  }
}

function isValidClassroomSession(item: ScheduledClassItem): boolean {
  return item.status === 'Programada' || item.status === 'Confirmada';
}

export function StudentClassesAndCalendarPage() {
  const { scheduledClasses } = useAuth();
  const { navigate } = useRouter();
  const calendarSectionRef = useRef<HTMLElement | null>(null);

  const today = useMemo(() => new Date(), []);
  const todayIso = useMemo(() => toIsoDate(today), [today]);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedIso, setSelectedIso] = useState<string>(todayIso);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [listFilter, setListFilter] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming');

  const classesByDate = useMemo(() => {
    const map = new Map<string, ScheduledClassItem[]>();
    for (const cls of scheduledClasses) {
      const bucket = map.get(cls.date) ?? [];
      bucket.push(cls);
      map.set(cls.date, bucket);
    }
    map.forEach((items) => items.sort((a, b) => a.startTime.localeCompare(b.startTime)));
    return map;
  }, [scheduledClasses]);

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Monday-based index (0 = Mon ... 6 = Sun)
    const startOffset = (firstOfMonth.getDay() + 6) % 7;

    const cells: Array<{ iso: string; day: number; inMonth: boolean }> = [];

    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();
    for (let i = startOffset - 1; i >= 0; i -= 1) {
      const d = prevMonthDays - i;
      const date = new Date(viewYear, viewMonth - 1, d);
      cells.push({ iso: toIsoDate(date), day: d, inMonth: false });
    }

    for (let d = 1; d <= daysInMonth; d += 1) {
      const date = new Date(viewYear, viewMonth, d);
      cells.push({ iso: toIsoDate(date), day: d, inMonth: true });
    }

    const trailing = (7 - (cells.length % 7)) % 7;
    for (let d = 1; d <= trailing; d += 1) {
      const date = new Date(viewYear, viewMonth + 1, d);
      cells.push({ iso: toIsoDate(date), day: d, inMonth: false });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const selectedDayClasses = useMemo(
    () => classesByDate.get(selectedIso) ?? [],
    [classesByDate, selectedIso],
  );

  const selectedClass = useMemo(() => {
    if (selectedClassId) {
      return scheduledClasses.find((item) => item.id === selectedClassId) ?? null;
    }
    return selectedDayClasses[0] ?? null;
  }, [scheduledClasses, selectedClassId, selectedDayClasses]);

  const filteredList = useMemo(() => {
    return scheduledClasses
      .filter((item) => {
        if (listFilter === 'upcoming') {
          return item.status === 'Programada' || item.status === 'Confirmada';
        }
        if (listFilter === 'completed') {
          return item.status === 'Completada';
        }
        return item.status === 'Cancelada';
      })
      .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
  }, [scheduledClasses, listFilter]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedIso(todayIso);
    setSelectedClassId(null);
  };

  const focusClassOnCalendar = (item: ScheduledClassItem) => {
    const [y, m] = item.date.split('-').map(Number);
    if (y && m) {
      setViewYear(y);
      setViewMonth(m - 1);
    }
    setSelectedIso(item.date);
    setSelectedClassId(item.id);
    calendarSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-10 pb-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Home', to: '/estudiante' }, { label: 'Mis clases' }]}
        onNavigate={navigate}
        kicker="Agenda y aprendizaje"
        title="Mis clases y calendario"
        subtitle="Consulta tus próximas sesiones y organiza tu agenda mensual desde un solo lugar."
        actions={
          <OrbiButton onClick={() => navigate('/estudiante/explorar')}>
            <Compass className="w-4 h-4" />
            Explorar profesores
          </OrbiButton>
        }
      />

      {/* ================================================================= */}
      {/* A. SECCIÓN SUPERIOR: PRÓXIMAS CLASES                              */}
      {/* ================================================================= */}
      <section aria-labelledby="upcoming-classes-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="upcoming-classes-heading"
              className="font-display text-[22px] sm:text-[24px] font-semibold tracking-[-0.018em] text-[#1A0B2E]"
            >
              Próximas clases
            </h2>
            <p className="text-[14.5px] text-[#5B526B]">
              Listado sincronizado con tu calendario de sesiones reservadas.
            </p>
          </div>
          {scheduledClasses.length > 0 && (
            <OrbiSegmentedTabs
              ariaLabel="Estado de clases"
              value={listFilter}
              onChange={setListFilter}
              tabs={[
                { id: 'upcoming', label: 'Próximas' },
                { id: 'completed', label: 'Completadas' },
                { id: 'cancelled', label: 'Canceladas' },
              ]}
            />
          )}
        </div>

        {scheduledClasses.length === 0 || filteredList.length === 0 ? (
          <OrbiEmptyState
            icon={<BookOpen className="w-4 h-4" />}
            title={
              scheduledClasses.length === 0
                ? 'Todavía no tienes clases programadas'
                : listFilter === 'completed'
                  ? 'Aún no registras clases completadas'
                  : listFilter === 'cancelled'
                    ? 'No tienes clases canceladas'
                    : 'Todavía no tienes clases programadas'
            }
            description={
              scheduledClasses.length === 0
                ? 'Cuando reserves una clase con un profesor disponible, aparecerá aquí y en tu calendario con acceso directo al aula virtual.'
                : 'No hay sesiones en esta categoría en este momento.'
            }
            action={
              <OrbiButton onClick={() => navigate('/estudiante/explorar')}>
                <Compass className="w-4 h-4" />
                Explorar profesores
              </OrbiButton>
            }
          />
        ) : (
          <div className="space-y-3">
            {filteredList.map((item) => {
              const statusMeta = getStatusMeta(item.status);
              return (
                <OrbiPanel
                  key={item.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-medium ${statusMeta.className}`}
                      >
                        {statusMeta.icon}
                        {statusMeta.label}
                      </span>
                      <span className="text-sm text-[#6E6480]">{item.area}</span>
                    </div>
                    <h3 className="font-display text-[19px] font-semibold text-[#1A0B2E]">
                      {item.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#5B526B]">
                      <span className="inline-flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#7C3AED]" />
                        {item.professorName}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarIcon className="w-3.5 h-3.5 text-[#7C3AED]" />
                        {formatLongDate(item.date)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-[#7C3AED]" />
                        {item.startTime}
                        {item.durationMinutes ? ` · ${item.durationMinutes} min` : ''}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <OrbiButton
                      variant="secondary"
                      size="sm"
                      onClick={() => focusClassOnCalendar(item)}
                    >
                      <CalendarIcon className="w-3.5 h-3.5" />
                      Ver en calendario
                    </OrbiButton>
                    {isValidClassroomSession(item) && (
                      <OrbiButton
                        size="sm"
                        onClick={() =>
                          navigate(`/estudiante/aula?clase=${encodeURIComponent(item.id)}`)
                        }
                      >
                        <MonitorPlay className="w-3.5 h-3.5" />
                        Entrar al aula virtual
                      </OrbiButton>
                    )}
                  </div>
                </OrbiPanel>
              );
            })}
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* B. SECCIÓN INFERIOR: CALENDARIO MENSUAL INTERACTIVO               */}
      {/* ================================================================= */}
      <section
        ref={calendarSectionRef}
        aria-labelledby="classes-calendar-heading"
        className="pt-8 border-t border-[#EAE2F5] space-y-5 scroll-mt-24"
      >
        <div className="space-y-1">
          <h2
            id="classes-calendar-heading"
            className="font-display text-[22px] sm:text-[24px] font-semibold tracking-[-0.018em] text-[#1A0B2E]"
          >
            Calendario
          </h2>
          <p className="text-[14.5px] text-[#5B526B]">
            Navega por mes y selecciona un día para revisar únicamente las clases agendadas en esa fecha.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <OrbiPanel className="lg:col-span-8 space-y-5 relative overflow-hidden">
            <div className="pointer-events-none opacity-45">
              <TileOrbitalAccent tone="sky" />
            </div>

            {/* Month Header Controls */}
            <div className="relative flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-xl orbi-icon-well-soft flex items-center justify-center text-[#55087C]">
                  <CalendarIcon className="w-[18px] h-[18px]" strokeWidth={1.7} />
                </span>
                <h3 className="font-display text-[22px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#1A0B2E]">
                  {formatMonthTitle(viewYear, viewMonth)}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goToday}
                  className="h-9 px-3 text-sm font-medium text-[#43076E] bg-[#F5EEFD] hover:bg-[#EBDCF9] rounded-[8px] border border-[#E2D5F5] transition-colors cursor-pointer"
                >
                  Hoy
                </button>
                <button
                  type="button"
                  onClick={goPrevMonth}
                  aria-label="Mes anterior"
                  title="Mes anterior"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-[8px] border border-[#E4D9F4] bg-white text-[#4E455F] hover:text-[#43076E] hover:border-[#C5B3E6] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goNextMonth}
                  aria-label="Mes siguiente"
                  title="Mes siguiente"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-[8px] border border-[#E4D9F4] bg-white text-[#4E455F] hover:text-[#43076E] hover:border-[#C5B3E6] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Weekday Headers */}
            <div className="relative grid grid-cols-7 gap-1.5 text-center">
              {WEEKDAYS.map((dayName) => (
                <div
                  key={dayName}
                  className="py-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#7D7292]"
                >
                  {dayName}
                </div>
              ))}

              {/* Month Days */}
              {calendarCells.map((cell) => {
                const dayClasses = classesByDate.get(cell.iso) ?? [];
                const hasActiveClass = dayClasses.some((c) => c.status !== 'Cancelada');
                const isSelected = cell.iso === selectedIso;
                const isToday = cell.iso === todayIso;

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => {
                      setSelectedIso(cell.iso);
                      setSelectedClassId(null);
                    }}
                    aria-label={`${formatLongDate(cell.iso)}${
                      dayClasses.length > 0 ? `, ${dayClasses.length} clase(s)` : ''
                    }`}
                    aria-pressed={isSelected}
                    className={`relative h-14 sm:h-16 rounded-xl border p-1.5 flex flex-col items-center justify-start gap-1 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6CE8] ${
                      isSelected
                        ? 'bg-gradient-to-b from-[#4F0A82] to-[#3B0663] text-white border-transparent shadow-[0_8px_18px_-10px_rgba(67,7,110,0.48)]'
                        : cell.inMonth
                          ? isToday
                            ? 'bg-[#F5EEFD] text-[#3B0663] border-[#C5B3E6] font-semibold'
                            : 'bg-white text-[#1A0B2E] border-[#EFE9F8] hover:border-[#C5B3E6] hover:bg-[#FAF7FD]'
                          : 'bg-[#FAF8FD] text-[#A297B5] border-transparent hover:bg-[#F3EEFA]'
                    }`}
                  >
                    <span className="text-sm tabular-nums leading-none mt-1">{cell.day}</span>
                    {dayClasses.length > 0 && (
                      <span
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[11px] font-medium tabular-nums ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : hasActiveClass
                              ? 'bg-[#E9DDFB] text-[#43076E]'
                              : 'bg-[#FEE2E2] text-[#B91C1C]'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected
                              ? 'bg-white'
                              : hasActiveClass
                                ? 'bg-[#7C3AED]'
                                : 'bg-[#DC2626]'
                          }`}
                        />
                        {dayClasses.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </OrbiPanel>

          {/* Right Column: Selected Day & Class Detail */}
          <OrbiPanel className="lg:col-span-4 space-y-4">
            <div className="pb-3 border-b border-[#EFE9F8] space-y-1">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8B6CE8]">
                Fecha seleccionada
              </p>
              <h3 className="font-display text-[19px] font-semibold leading-[1.24] text-[#1A0B2E]">
                {formatLongDate(selectedIso)}
              </h3>
            </div>

            {selectedDayClasses.length === 0 ? (
              <div className="py-8 text-center space-y-2.5">
                <span className="w-11 h-11 rounded-xl orbi-icon-well-soft flex items-center justify-center text-[#7C68B2] mx-auto">
                  <CalendarIcon className="w-5 h-5" strokeWidth={1.6} />
                </span>
                <p className="text-[15.5px] font-medium text-[#1A0B2E]">
                  Sin clases en esta fecha
                </p>
                <p className="text-[14px] text-[#5B526B] leading-relaxed">
                  Cuando tengas una clase programada para este día, podrás ver su horario, profesor y
                  acceso al aula virtual aquí.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedDayClasses.map((item) => {
                  const statusMeta = getStatusMeta(item.status);
                  const active = selectedClass?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedClassId(item.id)}
                      className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
                        active
                          ? 'bg-[#F6F0FD] border-[#8B6CE8]'
                          : 'bg-[#FCF9FE] border-[#EAE2F5] hover:border-[#C5B3E6]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[15.5px] font-semibold text-[#1A0B2E] leading-snug">
                          {item.title}
                        </p>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium shrink-0 ${statusMeta.className}`}
                        >
                          {statusMeta.icon}
                          {statusMeta.label}
                        </span>
                      </div>
                      <div className="space-y-1 text-[13.5px] text-[#5B526B]">
                        <p className="flex items-center gap-1.5 tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-[#7C3AED]" />
                          {item.startTime}
                          {item.durationMinutes ? ` · ${item.durationMinutes} min` : ''}
                        </p>
                        <p className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-[#7C3AED]" />
                          {item.professorName}
                        </p>
                      </div>
                    </button>
                  );
                })}

                {selectedClass && (
                  <div className="pt-3 border-t border-[#EFE9F8] space-y-3">
                    <div className="space-y-1 text-[14px] text-[#4E455F]">
                      <p>
                        <strong className="text-[#1A0B2E]">Área:</strong> {selectedClass.area}
                      </p>
                      {selectedClass.modality && (
                        <p>
                          <strong className="text-[#1A0B2E]">Modalidad:</strong>{' '}
                          {selectedClass.modality}
                        </p>
                      )}
                      {selectedClass.notes && (
                        <p>
                          <strong className="text-[#1A0B2E]">Notas:</strong> {selectedClass.notes}
                        </p>
                      )}
                    </div>

                    {isValidClassroomSession(selectedClass) && (
                      <OrbiButton
                        className="w-full"
                        onClick={() =>
                          navigate(`/estudiante/aula?clase=${encodeURIComponent(selectedClass.id)}`)
                        }
                      >
                        <MonitorPlay className="w-4 h-4" />
                        Entrar al aula virtual
                      </OrbiButton>
                    )}
                  </div>
                )}
              </div>
            )}
          </OrbiPanel>
        </div>
      </section>
    </div>
  );
}

export { StudentClassesAndCalendarPage as StudentCalendarPage };
