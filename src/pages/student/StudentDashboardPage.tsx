import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  GraduationCap,
  MonitorPlay,
  Star,
  User,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { OrbiButton } from '../../components/ui/OrbiPrimitives.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useRouter } from '../../context/RouterContext.tsx';
import { LEGAL_AREAS } from '../../lib/format.ts';
import type { ScheduledClassItem, ScheduledClassStatus } from '../../services/orbiDataService.ts';

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const ACCOUNTS_STORAGE_KEY = 'orbi_account_profiles_v1';

interface RealProfessorProfile {
  id: string;
  fullName: string;
  headline: string;
  bio: string;
  specialties: string[];
  education: string;
  experienceYears: string;
  hourlyRateLabel: string;
  languages: string;
  avatarUrl: string;
  /** Solo presente si existe una valoración real en el registro */
  rating?: number;
  reviewCount?: number;
}

interface StoredAccountEntry {
  fullName?: string;
  role?: 'student' | 'lawyer';
  lawyerProfile?: {
    headline?: string;
    bio?: string;
    specialties?: string[];
    education?: string;
    experienceYears?: string;
    hourlyRateLabel?: string;
    languages?: string;
    avatarUrl?: string;
  };
}

/**
 * Lee exclusivamente cuentas reales con rol 'lawyer' almacenadas localmente
 * que tengan nombre y al menos un dato profesional completado.
 * Nunca genera ni consulta perfiles ficticios o de demostración.
 */
function readRealRegisteredProfessors(): RealProfessorProfile[] {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return [];
    const store = JSON.parse(raw) as Record<string, StoredAccountEntry>;
    if (!store || typeof store !== 'object') return [];

    const results: RealProfessorProfile[] = [];
    for (const [key, entry] of Object.entries(store)) {
      if (key === '__guest__' || entry?.role !== 'lawyer') continue;
      const fullName = (entry.fullName ?? '').trim();
      const lp = entry.lawyerProfile;
      if (!fullName || !lp) continue;

      const headline = (lp.headline ?? '').trim();
      const bio = (lp.bio ?? '').trim();
      const specialties = Array.isArray(lp.specialties)
        ? lp.specialties.filter((s) => typeof s === 'string' && s.trim())
        : [];
      const avatarUrl = (lp.avatarUrl ?? '').trim();

      const hasPublicInfo = Boolean(headline || bio || specialties.length > 0 || avatarUrl);
      if (!hasPublicInfo) continue;

      results.push({
        id: key,
        fullName,
        headline,
        bio,
        specialties,
        education: (lp.education ?? '').trim(),
        experienceYears: (lp.experienceYears ?? '').trim(),
        hourlyRateLabel: (lp.hourlyRateLabel ?? '').trim(),
        languages: (lp.languages ?? '').trim(),
        avatarUrl,
      });
    }
    return results;
  } catch {
    return [];
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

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

function formatDayHeading(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const label = new Intl.DateTimeFormat('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(y, m - 1, d));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function formatCompactDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(y, m - 1, d));
}

function getStatusMeta(status: ScheduledClassStatus) {
  switch (status) {
    case 'Confirmada':
      return {
        label: 'Confirmada',
        badgeClass: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
        accentClass: 'border-l-[#059669]',
        icon: <CheckCircle2 className="w-3.5 h-3.5" />,
        canEnterClassroom: true,
      };
    case 'Completada':
      return {
        label: 'Completada',
        badgeClass: 'bg-[#F3ECFC] text-[#43076E] border-[#DFD1F5]',
        accentClass: 'border-l-[#7C3AED]',
        icon: <CheckCircle2 className="w-3.5 h-3.5" />,
        canEnterClassroom: false,
      };
    case 'Cancelada':
      return {
        label: 'Cancelada',
        badgeClass: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
        accentClass: 'border-l-[#DC2626]',
        icon: <XCircle className="w-3.5 h-3.5" />,
        canEnterClassroom: false,
      };
    default:
      return {
        label: 'Programada',
        badgeClass: 'bg-[#F4F0FE] text-[#4F46E5] border-[#D8CEF8]',
        accentClass: 'border-l-[#6366F1]',
        icon: <Clock className="w-3.5 h-3.5" />,
        canEnterClassroom: true,
      };
  }
}

export function StudentDashboardPage() {
  const { user, scheduledClasses } = useAuth();
  const { navigate } = useRouter();

  const today = useMemo(() => new Date(), []);
  const todayIso = useMemo(() => toIsoDate(today), [today]);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedIso, setSelectedIso] = useState(todayIso);
  const [agendaMode, setAgendaMode] = useState<'day' | 'upcoming'>('upcoming');
  const [selectedArea, setSelectedArea] = useState('Todas');
  const [activeProfessor, setActiveProfessor] = useState<RealProfessorProfile | null>(null);

  const greetingFirstName = useMemo(() => {
    const first = user.fullName.trim().split(/\s+/)[0];
    return first ? `, ${first}` : '';
  }, [user.fullName]);

  // Real classes only (empty by default, zero invented dates)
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

  const upcomingClasses = useMemo(
    () =>
      scheduledClasses
        .filter((item) => item.status === 'Programada' || item.status === 'Confirmada')
        .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)),
    [scheduledClasses],
  );

  const selectedDayClasses = useMemo(
    () => classesByDate.get(selectedIso) ?? [],
    [classesByDate, selectedIso],
  );

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const startOffset = (firstOfMonth.getDay() + 6) % 7;

    const cells: Array<{ iso: string; day: number; inMonth: boolean }> = [];
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

    for (let i = startOffset - 1; i >= 0; i -= 1) {
      const d = prevMonthDays - i;
      cells.push({ iso: toIsoDate(new Date(viewYear, viewMonth - 1, d)), day: d, inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({ iso: toIsoDate(new Date(viewYear, viewMonth, d)), day: d, inMonth: true });
    }
    const trailing = (7 - (cells.length % 7)) % 7;
    for (let d = 1; d <= trailing; d += 1) {
      cells.push({ iso: toIsoDate(new Date(viewYear, viewMonth + 1, d)), day: d, inMonth: false });
    }
    return cells;
  }, [viewYear, viewMonth]);

  // Real registered professors only (never pulls seeded fake DB rows)
  const realProfessors = useMemo(() => readRealRegisteredProfessors(), []);

  const filteredProfessors = useMemo(() => {
    if (selectedArea === 'Todas') return realProfessors;
    return realProfessors.filter((prof) =>
      prof.specialties.some((sp) => sp.toLowerCase() === selectedArea.toLowerCase()),
    );
  }, [realProfessors, selectedArea]);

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
    setAgendaMode('day');
  };

  const visibleAgendaClasses = agendaMode === 'day' ? selectedDayClasses : upcomingClasses;

  const startSteps = [
    {
      num: '01',
      title: 'Encuentra tu profesor',
      description:
        'Explora los perfiles de abogados y profesores, conoce sus especialidades y encuentra a la persona que mejor se adapte a tus objetivos.',
      icon: <Compass className="w-5 h-5" strokeWidth={1.65} />,
      accent: 'from-[#5A0E8F] to-[#43076E]',
    },
    {
      num: '02',
      title: 'Agenda una clase de prueba',
      description:
        'Agenda una clase de prueba de 25 minutos para conocer al profesor, conversar sobre tus objetivos y descubrir su metodología de enseñanza.',
      icon: <Clock className="w-5 h-5" strokeWidth={1.65} />,
      accent: 'from-[#7C3AED] to-[#6D28D9]',
    },
    {
      num: '03',
      title: 'Continúa aprendiendo',
      description:
        'Después de tu clase de prueba, podrás continuar tu aprendizaje mediante las modalidades de clases o paquetes disponibles en ORBI.',
      icon: <GraduationCap className="w-5 h-5" strokeWidth={1.65} />,
      accent: 'from-[#A21CAF] to-[#C026D3]',
    },
  ];

  return (
    <div className="space-y-12 pb-8 max-w-[1200px] mx-auto">
      {/* Minimal personal greeting */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
        <div className="space-y-1">
          <p className="text-sm font-medium text-[#7D6AB5]">Tu espacio de aprendizaje</p>
          <h1 className="font-display text-[30px] sm:text-[36px] font-semibold tracking-[-0.024em] text-[#1A0B2E] leading-[1.12]">
            Hola{greetingFirstName}
          </h1>
        </div>
        <OrbiButton
          variant="secondary"
          size="sm"
          onClick={() => navigate('/estudiante/explorar')}
        >
          <Compass className="w-4 h-4 text-[#55087C]" />
          Explorar profesores
        </OrbiButton>
      </header>

      {/* ================================================================ */}
      {/* SECCIÓN 1: MIS CLASES (Calendario + Agenda limpia)               */}
      {/* ================================================================ */}
      <section aria-labelledby="student-classes-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="student-classes-heading"
              className="font-display text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] text-[#1A0B2E] leading-[1.2]"
            >
              Mis clases
            </h2>
            <p className="text-[15.5px] text-[#5B526B] leading-relaxed">
              Organiza tus próximas clases y mantente al día con tu aprendizaje.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/estudiante/calendario')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#43076E] hover:text-[#C026D3] transition-colors self-start sm:self-auto cursor-pointer whitespace-nowrap"
          >
            Ver calendario completo
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {/* Clean 2-pane architectural calendar composition inspired by reference */}
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl bg-white border border-[#E7DDF4] shadow-[0_14px_38px_-24px_rgba(43,4,79,0.22)] overflow-hidden">
          {/* Left Pane: Monthly Interactive Calendar */}
          <div className="lg:col-span-7 p-5 sm:p-7 space-y-5 border-b lg:border-b-0 lg:border-r border-[#EFE9F8]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CalendarIcon className="w-5 h-5 text-[#6D28D9]" strokeWidth={1.7} />
                <h3 className="font-display text-[20px] sm:text-[22px] font-semibold tracking-[-0.018em] text-[#1A0B2E]">
                  {formatMonthTitle(viewYear, viewMonth)}
                </h3>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={goToday}
                  className="h-8 px-3 text-xs font-semibold text-[#43076E] bg-[#F5EEFD] hover:bg-[#EBDCF9] rounded-lg transition-colors cursor-pointer"
                >
                  Hoy
                </button>
                <button
                  type="button"
                  onClick={goPrevMonth}
                  aria-label="Mes anterior"
                  className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#E6DDF4] text-[#4E455F] hover:text-[#43076E] hover:bg-[#FAF7FD] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goNextMonth}
                  aria-label="Mes siguiente"
                  className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#E6DDF4] text-[#4E455F] hover:text-[#43076E] hover:bg-[#FAF7FD] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center">
              {WEEKDAYS.map((dayName) => (
                <div
                  key={dayName}
                  className="pb-2 text-[11.5px] sm:text-xs font-semibold uppercase tracking-[0.06em] text-[#837798]"
                >
                  {dayName}
                </div>
              ))}

              {calendarCells.map((cell) => {
                const dayClasses = classesByDate.get(cell.iso) ?? [];
                const hasActive = dayClasses.some((c) => c.status !== 'Cancelada');
                const isSelected = cell.iso === selectedIso;
                const isToday = cell.iso === todayIso;

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => {
                      setSelectedIso(cell.iso);
                      setAgendaMode('day');
                    }}
                    aria-label={`${formatDayHeading(cell.iso)}${
                      dayClasses.length > 0 ? `, ${dayClasses.length} clase(s)` : ''
                    }`}
                    aria-pressed={isSelected}
                    className={`relative h-12 sm:h-14 rounded-xl flex flex-col items-center justify-center gap-1 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6CE8] ${
                      isSelected
                        ? 'bg-[#3B0663] text-white shadow-[0_8px_18px_-10px_rgba(59,6,99,0.55)] font-semibold'
                        : cell.inMonth
                          ? isToday
                            ? 'bg-[#F4EDFD] text-[#3B0663] font-semibold ring-1 ring-inset ring-[#D8C5F2]'
                            : 'text-[#1A0B2E] hover:bg-[#F7F3FC]'
                          : 'text-[#B2A7C4] hover:bg-[#FAF8FD]'
                    }`}
                  >
                    <span className="text-[14px] sm:text-[15px] tabular-nums leading-none">
                      {cell.day}
                    </span>
                    {dayClasses.length > 0 && (
                      <span
                        className={`flex items-center gap-0.5 ${
                          isSelected ? 'opacity-95' : 'opacity-100'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected
                              ? 'bg-[#F0ABFC]'
                              : hasActive
                                ? 'bg-[#C026D3]'
                                : 'bg-[#DC2626]'
                          }`}
                        />
                        {dayClasses.length > 1 && (
                          <span
                            className={`text-[10px] font-semibold leading-none tabular-nums ${
                              isSelected ? 'text-white' : 'text-[#55087C]'
                            }`}
                          >
                            {dayClasses.length}
                          </span>
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Pane: Selected Date / Upcoming Agenda */}
          <div className="lg:col-span-5 bg-[#FAF8FE] p-5 sm:p-7 flex flex-col justify-between gap-5">
            {scheduledClasses.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-6 px-3 space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-white border border-[#E6DDF4] text-[#6D28D9] flex items-center justify-center shadow-[0_8px_20px_-12px_rgba(67,7,110,0.22)]">
                  <CalendarIcon className="w-5 h-5" strokeWidth={1.6} />
                </div>
                <div className="space-y-1.5 max-w-xs">
                  <h3 className="font-display text-[20px] font-semibold text-[#1A0B2E] leading-snug">
                    Todavía no tienes clases programadas
                  </h3>
                  <p className="text-[14.5px] text-[#5B526B] leading-relaxed">
                    Encuentra un profesor para comenzar a organizar tus sesiones y acceder al aula
                    virtual.
                  </p>
                </div>
                <OrbiButton
                  size="sm"
                  onClick={() => navigate('/estudiante/explorar')}
                >
                  Explorar profesores
                  <ArrowRight className="w-4 h-4" />
                </OrbiButton>
              </div>
            ) : (
              <div className="flex-1 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#837798]">
                      {agendaMode === 'day' ? 'Clases del día' : 'Próximas sesiones'}
                    </p>
                    <h3 className="font-display text-[19px] font-semibold text-[#1A0B2E] truncate">
                      {agendaMode === 'day'
                        ? formatDayHeading(selectedIso)
                        : `${upcomingClasses.length} ${
                            upcomingClasses.length === 1 ? 'clase' : 'clases'
                          }`}
                    </h3>
                  </div>

                  <div className="inline-flex p-0.5 bg-[#EFE8FA] rounded-lg shrink-0">
                    <button
                      type="button"
                      onClick={() => setAgendaMode('upcoming')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        agendaMode === 'upcoming'
                          ? 'bg-white text-[#3B0663] shadow-sm'
                          : 'text-[#5B526B] hover:text-[#1A0B2E]'
                      }`}
                    >
                      Próximas
                    </button>
                    <button
                      type="button"
                      onClick={() => setAgendaMode('day')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        agendaMode === 'day'
                          ? 'bg-white text-[#3B0663] shadow-sm'
                          : 'text-[#5B526B] hover:text-[#1A0B2E]'
                      }`}
                    >
                      Día
                    </button>
                  </div>
                </div>

                {visibleAgendaClasses.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-8 space-y-2">
                    <p className="text-[15px] font-medium text-[#1A0B2E]">
                      Sin clases para esta fecha
                    </p>
                    <p className="text-[14px] text-[#5B526B]">
                      Selecciona otro día marcado o consulta tus próximas clases.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 overflow-y-auto max-h-[340px] pr-0.5">
                    {visibleAgendaClasses.map((item) => {
                      const meta = getStatusMeta(item.status);
                      return (
                        <article
                          key={item.id}
                          className={`bg-white rounded-xl border border-[#E7DDF4] border-l-[3px] ${meta.accentClass} p-4 space-y-2.5 shadow-[0_6px_18px_-14px_rgba(43,4,79,0.2)]`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="font-display text-[16.5px] font-semibold text-[#1A0B2E] leading-snug">
                                {item.title}
                              </h4>
                              <p className="flex items-center gap-1.5 text-[13.5px] text-[#5B526B] mt-0.5">
                                <User className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                                <span className="truncate">{item.professorName}</span>
                              </p>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11.5px] font-medium shrink-0 ${meta.badgeClass}`}
                            >
                              {meta.icon}
                              {meta.label}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F3EEF9]">
                            <div className="flex flex-wrap items-center gap-3 text-[13px] text-[#5B526B] tabular-nums">
                              <span>{formatCompactDate(item.date)}</span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-[#7C3AED]" />
                                {item.startTime}
                                {item.durationMinutes ? ` · ${item.durationMinutes} min` : ''}
                              </span>
                            </div>

                            {meta.canEnterClassroom && (
                              <button
                                type="button"
                                onClick={() =>
                                  navigate(`/estudiante/aula?clase=${encodeURIComponent(item.id)}`)
                                }
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#43076E] hover:text-[#C026D3] transition-colors cursor-pointer"
                              >
                                <MonitorPlay className="w-3.5 h-3.5" />
                                Entrar al aula
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* SECCIÓN 2: ENCUENTRA TU PRÓXIMO PROFESOR                         */}
      {/* ================================================================ */}
      <section
        aria-labelledby="student-professors-heading"
        className="pt-8 border-t border-[#EAE2F5] space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="student-professors-heading"
              className="font-display text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] text-[#1A0B2E] leading-[1.2]"
            >
              Encuentra tu próximo profesor
            </h2>
            <p className="text-[15.5px] text-[#5B526B] leading-relaxed">
              Aprende directamente con abogados expertos en diferentes áreas del Derecho.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/estudiante/explorar')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#43076E] hover:text-[#C026D3] transition-colors self-start sm:self-auto cursor-pointer whitespace-nowrap"
          >
            Explorar áreas
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {/* Clean specialty filters */}
        {realProfessors.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {LEGAL_AREAS.map((area) => {
              const active = selectedArea === area;
              return (
                <button
                  key={area}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedArea(area)}
                  className={`px-3.5 py-2 text-sm font-medium rounded-lg border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#3B0663] text-white border-[#3B0663]'
                      : 'bg-white text-[#5B526B] border-[#E4DAF3] hover:border-[#8B6CE8] hover:text-[#1A0B2E]'
                  }`}
                >
                  {area}
                </button>
              );
            })}
          </div>
        )}

        {filteredProfessors.length === 0 ? (
          <div className="rounded-2xl bg-[#F7F3FC]/80 border border-[#E8DFF5] px-6 py-12 sm:py-14 flex flex-col items-center text-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white border border-[#E4D9F4] text-[#55087C] flex items-center justify-center shadow-[0_8px_20px_-14px_rgba(67,7,110,0.22)]">
              <Users className="w-5 h-5" strokeWidth={1.6} />
            </div>
            <div className="space-y-2 max-w-md">
              <h3 className="font-display text-[21px] sm:text-[22px] font-semibold text-[#1A0B2E] leading-[1.26]">
                {selectedArea !== 'Todas'
                  ? `No hay profesores en ${selectedArea}`
                  : 'Estamos preparando este espacio para que puedas descubrir a tus próximos profesores'}
              </h3>
              <p className="text-[15px] text-[#5B526B] leading-relaxed">
                {selectedArea !== 'Todas'
                  ? 'Prueba con otra especialidad o revisa todas las áreas jurídicas.'
                  : 'A medida que abogados y profesores reales completen su perfil en ORBI, los encontrarás aquí.'}
              </p>
            </div>
            {selectedArea !== 'Todas' ? (
              <OrbiButton variant="secondary" size="sm" onClick={() => setSelectedArea('Todas')}>
                Mostrar todas las áreas
              </OrbiButton>
            ) : (
              <OrbiButton
                variant="secondary"
                size="sm"
                onClick={() => navigate('/estudiante/explorar')}
              >
                Explorar áreas jurídicas
                <ArrowRight className="w-4 h-4" />
              </OrbiButton>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProfessors.map((prof) => (
              <article
                key={prof.id}
                className="group rounded-2xl bg-white border border-[#E7DDF4] overflow-hidden flex flex-col justify-between shadow-[0_10px_28px_-20px_rgba(43,4,79,0.22)] hover:border-[#C5B3E6] hover:shadow-[0_18px_36px_-22px_rgba(67,7,110,0.28)] transition-all duration-200"
              >
                <div>
                  {/* Photo-forward portrait header */}
                  <div className="aspect-[16/11] bg-gradient-to-br from-[#F2EAFB] via-[#FAF7FE] to-[#E6D9F9] overflow-hidden flex items-center justify-center">
                    {prof.avatarUrl ? (
                      <img
                        src={prof.avatarUrl}
                        alt={`Fotografía de ${prof.fullName}`}
                        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <span className="font-display text-[38px] font-semibold text-[#55087C]/70 select-none">
                        {getInitials(prof.fullName)}
                      </span>
                    )}
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-display text-[19px] font-semibold text-[#1A0B2E] leading-snug truncate">
                          {prof.fullName}
                        </h3>
                        {prof.specialties.length > 0 && (
                          <p className="text-sm font-medium text-[#6D28D9] truncate mt-0.5">
                            {prof.specialties[0]}
                            {prof.specialties.length > 1 ? ` · +${prof.specialties.length - 1}` : ''}
                          </p>
                        )}
                      </div>

                      {typeof prof.rating === 'number' && prof.reviewCount && prof.reviewCount > 0 ? (
                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#1A0B2E] shrink-0 tabular-nums">
                          <Star className="w-3.5 h-3.5 text-[#C026D3] fill-[#C026D3]" />
                          {prof.rating.toFixed(1)}
                        </span>
                      ) : null}
                    </div>

                    {(prof.headline || prof.bio) && (
                      <p className="text-[14.5px] text-[#5B526B] leading-relaxed line-clamp-2">
                        {prof.headline || prof.bio}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-[#F2ECF9] flex items-center justify-between gap-3">
                  {prof.hourlyRateLabel ? (
                    <span className="text-sm font-semibold text-[#1A0B2E] tabular-nums">
                      {prof.hourlyRateLabel}
                    </span>
                  ) : (
                    <span className="text-sm text-[#7D7292]">Perfil registrado</span>
                  )}

                  <OrbiButton
                    size="sm"
                    variant="secondary"
                    onClick={() => setActiveProfessor(prof)}
                  >
                    Ver perfil
                  </OrbiButton>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ================================================================ */}
      {/* SECCIÓN 3: COMIENZA A APRENDER EN ORBI (3 pasos visuales)        */}
      {/* ================================================================ */}
      <section
        aria-labelledby="student-steps-heading"
        className="pt-8 border-t border-[#EAE2F5] space-y-8"
      >
        <div className="max-w-xl space-y-1.5">
          <h2
            id="student-steps-heading"
            className="font-display text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] text-[#1A0B2E] leading-[1.2]"
          >
            Comienza a aprender en ORBI
          </h2>
          <p className="text-[15.5px] text-[#5B526B] leading-relaxed">
            Encuentra un profesor, conoce su metodología y comienza tu aprendizaje.
          </p>
        </div>

        {/* Open horizontal 3-step journey with subtle connecting lines */}
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
          {/* Desktop subtle connecting line behind step markers */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-10 right-10 top-6 h-px bg-gradient-to-r from-[#D5C3F0] via-[#E5C9F4] to-[#E9D7F7]"
          />

          {startSteps.map((step) => (
            <div key={step.num} className="group relative space-y-4">
              <div className="flex items-center gap-3.5">
                <span
                  className={`relative z-10 w-12 h-12 rounded-2xl bg-gradient-to-br ${step.accent} text-white flex items-center justify-center shadow-[0_10px_22px_-12px_rgba(67,7,110,0.48)] transition-transform duration-200 group-hover:-translate-y-0.5`}
                >
                  {step.icon}
                </span>
                <span className="font-mono text-sm font-medium text-[#8B6CE8] bg-[#FAF8FE] pr-2">
                  Paso {step.num}
                </span>
              </div>

              <div className="space-y-2 pr-2">
                <h3 className="font-display text-[20px] font-semibold tracking-[-0.016em] text-[#1A0B2E] leading-[1.24]">
                  {step.title}
                </h3>
                <p className="text-[15px] text-[#5B526B] leading-[1.64]">{step.description}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="text-sm text-[#7D7292] leading-relaxed flex items-center gap-2 pt-1">
          <BookOpen className="w-4 h-4 text-[#8B6CE8] shrink-0" />
          <span>
            Las clases de prueba de 25 minutos y los paquetes de aprendizaje se habilitarán
            próximamente junto con la apertura del directorio de profesores.
          </span>
        </p>
      </section>

      {/* Lightweight real professor detail modal */}
      {activeProfessor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A0B2E]/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={`Perfil de ${activeProfessor.fullName}`}
          onClick={() => setActiveProfessor(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white border border-[#E4D9F4] shadow-[0_24px_60px_-20px_rgba(26,11,46,0.4)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 p-6 border-b border-[#EFE9F8]">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-[#F2EAFB] border border-[#E2D6F4] flex items-center justify-center shrink-0">
                  {activeProfessor.avatarUrl ? (
                    <img
                      src={activeProfessor.avatarUrl}
                      alt={`Fotografía de ${activeProfessor.fullName}`}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <span className="font-display text-[20px] font-semibold text-[#55087C]">
                      {getInitials(activeProfessor.fullName)}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-[22px] font-semibold text-[#1A0B2E] leading-tight truncate">
                    {activeProfessor.fullName}
                  </h3>
                  {activeProfessor.headline && (
                    <p className="text-sm text-[#5B526B] mt-0.5">{activeProfessor.headline}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveProfessor(null)}
                aria-label="Cerrar perfil"
                className="p-1.5 rounded-lg text-[#6E6480] hover:text-[#1A0B2E] hover:bg-[#F3ECFC] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {activeProfessor.specialties.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {activeProfessor.specialties.map((sp) => (
                    <span
                      key={sp}
                      className="px-3 py-1 rounded-full bg-[#F5EEFD] text-[#43076E] text-xs font-medium"
                    >
                      {sp}
                    </span>
                  ))}
                </div>
              )}

              {activeProfessor.bio && (
                <p className="text-[15px] text-[#4E455F] leading-relaxed">{activeProfessor.bio}</p>
              )}

              <div className="pt-3 border-t border-[#EFE9F8] space-y-1.5 text-sm text-[#4E455F]">
                {activeProfessor.education && (
                  <p>
                    <strong className="text-[#1A0B2E]">Formación:</strong>{' '}
                    {activeProfessor.education}
                  </p>
                )}
                {activeProfessor.experienceYears && (
                  <p>
                    <strong className="text-[#1A0B2E]">Experiencia:</strong>{' '}
                    {activeProfessor.experienceYears}
                  </p>
                )}
                {activeProfessor.languages && (
                  <p>
                    <strong className="text-[#1A0B2E]">Idiomas:</strong>{' '}
                    {activeProfessor.languages}
                  </p>
                )}
                {activeProfessor.hourlyRateLabel && (
                  <p>
                    <strong className="text-[#1A0B2E]">Tarifa orientativa:</strong>{' '}
                    {activeProfessor.hourlyRateLabel}
                  </p>
                )}
              </div>

              <div className="pt-2 flex justify-end">
                <OrbiButton variant="secondary" size="sm" onClick={() => setActiveProfessor(null)}>
                  Cerrar
                </OrbiButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
