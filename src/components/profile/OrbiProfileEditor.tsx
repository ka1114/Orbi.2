import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Camera,
  Check,
  ChevronDown,
  Eye,
  Plus,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import {
  useAuth,
  type NonLawyerProfileTrack,
  type ProfileCertificateItem,
} from '../../context/AuthContext.tsx';
import { formatCop, LEGAL_AREAS } from '../../lib/format.ts';
import {
  deleteStoredMedia,
  formatFileSize,
  uploadAvatarFile,
  uploadLawyerVideoFile,
  validateAvatarFile,
  validateVideoFile,
} from '../../services/mediaService.ts';
import {
  PLATFORM_INTEREST_OPTIONS,
  type PlatformInterestId,
} from '../../services/orbiDataService.ts';

type LawyerSectionId =
  | 'acerca'
  | 'foto'
  | 'descripcion'
  | 'video'
  | 'asignaturas'
  | 'precios'
  | 'conocimientos';

type StudentSectionId = 'acerca' | 'foto' | 'descripcion' | 'intereses' | 'estudios';
type CommunitySectionId = 'acerca' | 'foto' | 'descripcion' | 'intereses' | 'comunidad';
type AnySectionId = LawyerSectionId | StudentSectionId | CommunitySectionId;

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

const COUNTRIES = [
  'Colombia',
  'México',
  'España',
  'Argentina',
  'Chile',
  'Perú',
  'Ecuador',
  'Venezuela',
  'Uruguay',
  'Paraguay',
  'Bolivia',
  'Costa Rica',
  'Panamá',
  'Guatemala',
  'República Dominicana',
  'Estados Unidos',
  'Otro',
];

const COUNTRY_CODE_MAP: Record<string, string> = {
  Colombia: 'CO',
  México: 'MX',
  España: 'ES',
  Argentina: 'AR',
  Chile: 'CL',
  Perú: 'PE',
  Ecuador: 'EC',
  Venezuela: 'VE',
  Uruguay: 'UY',
  Paraguay: 'PY',
  Bolivia: 'BO',
  'Costa Rica': 'CR',
  Panamá: 'PA',
  Guatemala: 'GT',
  'República Dominicana': 'DO',
  'Estados Unidos': 'US',
};

const TIMEZONES = [
  'America/Bogota',
  'America/Mexico_City',
  'America/Lima',
  'America/Santiago',
  'America/Argentina/Buenos_Aires',
  'America/Guayaquil',
  'America/Caracas',
  'America/Montevideo',
  'America/Costa_Rica',
  'America/Panama',
  'America/Santo_Domingo',
  'America/New_York',
  'Europe/Madrid',
];

const CLASS_DURATIONS = [45, 60, 90, 120];

const LAWYER_SECTIONS: Array<{ id: LawyerSectionId; label: string }> = [
  { id: 'acerca', label: 'Acerca de' },
  { id: 'foto', label: 'Foto' },
  { id: 'descripcion', label: 'Descripción' },
  { id: 'video', label: 'Video' },
  { id: 'asignaturas', label: 'Asignaturas' },
  { id: 'precios', label: 'Precios' },
  { id: 'conocimientos', label: 'Conocimientos' },
];

const STUDENT_SECTIONS: Array<{ id: StudentSectionId; label: string }> = [
  { id: 'acerca', label: 'Acerca de' },
  { id: 'foto', label: 'Foto' },
  { id: 'descripcion', label: 'Descripción' },
  { id: 'intereses', label: 'Intereses' },
  { id: 'estudios', label: 'Estudios' },
];

const COMMUNITY_SECTIONS: Array<{ id: CommunitySectionId; label: string }> = [
  { id: 'acerca', label: 'Acerca de' },
  { id: 'foto', label: 'Foto' },
  { id: 'descripcion', label: 'Descripción' },
  { id: 'intereses', label: 'Intereses' },
  { id: 'comunidad', label: 'Qué busco en la comunidad' },
];

function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: '', lastName: '' };
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  const lastName = parts[parts.length - 1];
  const firstName = parts.slice(0, -1).join(' ');
  return { firstName, lastName };
}

function formatShortCardName(firstName: string, lastName: string, fallback: string): string {
  const first = firstName.trim();
  const last = lastName.trim();
  if (first && last) {
    return `${first} ${last[0].toUpperCase()}.`;
  }
  if (first) return first;
  if (last) return last;
  return fallback;
}

function getInitials(name: string, fallback: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function detectTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && TIMEZONES.includes(tz)) return tz;
  } catch {
    // ignore
  }
  return 'America/Bogota';
}

function formatTimezoneLabel(tz: string): string {
  try {
    const now = new Date();
    const timePart = new Intl.DateTimeFormat('es-CO', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: tz,
    }).format(now);
    const shortZone = tz.replace('/', ', ').replace(/_/g, ' ');
    return `${timePart} — ${shortZone}`;
  } catch {
    return tz.replace('/', ', ').replace(/_/g, ' ');
  }
}

function parseCopDigits(label: string): string {
  const digits = (label ?? '').replace(/[^\d]/g, '');
  return digits;
}

function isValidHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function CountryFlagBadge({ country }: { country: string }) {
  const code = COUNTRY_CODE_MAP[country];
  if (!code) return null;
  if (code === 'CO') {
    return (
      <svg
        width="18"
        height="13"
        viewBox="0 0 18 13"
        aria-label="Colombia"
        className="rounded-[2px] border border-[#DCDCE5] shrink-0"
      >
        <rect width="18" height="6.5" fill="#FCD116" />
        <rect y="6.5" width="18" height="3.25" fill="#003893" />
        <rect y="9.75" width="18" height="3.25" fill="#CE1126" />
      </svg>
    );
  }
  return (
    <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-[4px] bg-[#F2F2F7] text-[#4D4C5C] shrink-0">
      {code}
    </span>
  );
}

export function OrbiProfileEditor({ mode }: { mode: 'lawyer' | 'student' }) {
  const {
    user,
    studentProfile,
    lawyerProfile,
    updateDisplayName,
    updateStudentProfile,
    updateLawyerProfile,
  } = useAuth();

  const initialName = useMemo(() => {
    const storedFirst =
      mode === 'lawyer' ? lawyerProfile.firstName : studentProfile.firstName;
    const storedLast =
      mode === 'lawyer' ? lawyerProfile.lastName : studentProfile.lastName;
    if (storedFirst !== undefined || storedLast !== undefined) {
      return { firstName: storedFirst ?? '', lastName: storedLast ?? '' };
    }
    return splitFullName(user.fullName);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [activeTrack, setActiveTrack] = useState<NonLawyerProfileTrack>(
    studentProfile.profileTrack ?? 'student',
  );
  const [activeSection, setActiveSection] = useState<AnySectionId>('acerca');

  // Shared "Acerca de" state
  const [firstName, setFirstName] = useState(initialName.firstName);
  const [lastName, setLastName] = useState(initialName.lastName);
  const [country, setCountry] = useState(
    (mode === 'lawyer' ? lawyerProfile.country : studentProfile.country) ?? '',
  );
  const [timezone, setTimezone] = useState(
    (mode === 'lawyer' ? lawyerProfile.timezone : studentProfile.timezone) || detectTimezone(),
  );
  const [city, setCity] = useState(studentProfile.city ?? '');
  const [languages, setLanguages] = useState(lawyerProfile.languages ?? '');

  // Locked field visual behavior matching reference image (#DCDCE5)
  const [editingFirstName, setEditingFirstName] = useState(!initialName.firstName);
  const [editingLastName, setEditingLastName] = useState(!initialName.lastName);
  const [editingCountry, setEditingCountry] = useState(
    !((mode === 'lawyer' ? lawyerProfile.country : studentProfile.country) ?? ''),
  );

  // Description & presentation
  const [headline, setHeadline] = useState(lawyerProfile.headline ?? '');
  const [bio, setBio] = useState(
    (mode === 'lawyer' ? lawyerProfile.bio : studentProfile.bio) ?? '',
  );

  // Video (lawyer)
  const [introVideoLink, setIntroVideoLink] = useState(lawyerProfile.introVideoLink ?? '');
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoError, setVideoError] = useState('');
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Photo state
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoProgress, setPhotoProgress] = useState(0);
  const [photoError, setPhotoError] = useState('');
  const [photoBroken, setPhotoBroken] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Specialties / Interests
  const [specialties, setSpecialties] = useState<string[]>(lawyerProfile.specialties ?? []);
  const [customSpecialty, setCustomSpecialty] = useState('');
  const [interests, setInterests] = useState<string[]>(studentProfile.interests ?? []);
  const [platformInterests, setPlatformInterests] = useState<PlatformInterestId[]>(
    studentProfile.platformInterests ?? [],
  );

  // Pricing (lawyer)
  const [hourlyRateRaw, setHourlyRateRaw] = useState(() => {
    if (typeof lawyerProfile.hourlyRateCop === 'number' && lawyerProfile.hourlyRateCop > 0) {
      return String(lawyerProfile.hourlyRateCop);
    }
    return parseCopDigits(lawyerProfile.hourlyRateLabel);
  });
  const [classDurationMinutes, setClassDurationMinutes] = useState<number>(
    lawyerProfile.classDurationMinutes || 60,
  );

  // Knowledge / Education / Certificates (lawyer)
  const [education, setEducation] = useState(lawyerProfile.education ?? '');
  const [experienceYears, setExperienceYears] = useState(lawyerProfile.experienceYears ?? '');
  const [professionalCardNumber, setProfessionalCardNumber] = useState(
    lawyerProfile.professionalCardNumber ?? '',
  );
  const [certificates, setCertificates] = useState<ProfileCertificateItem[]>(
    lawyerProfile.certificates ?? [],
  );
  const [newCertTitle, setNewCertTitle] = useState('');
  const [newCertIssuer, setNewCertIssuer] = useState('');
  const [newCertYear, setNewCertYear] = useState('');

  // Student-only optional studies & Community goal
  const [university, setUniversity] = useState(studentProfile.university ?? '');
  const [semester, setSemester] = useState(studentProfile.semester ?? '');
  const [communityGoal, setCommunityGoal] = useState(studentProfile.communityGoal ?? '');

  // Preview modal & save feedback
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [saveError, setSaveError] = useState('');

  const isFirstRenderRef = useRef(true);
  const saveTimerRef = useRef<number | null>(null);
  const savedBadgeTimerRef = useRef<number | null>(null);

  const currentSections = useMemo(() => {
    if (mode === 'lawyer') return LAWYER_SECTIONS;
    return activeTrack === 'community' ? COMMUNITY_SECTIONS : STUDENT_SECTIONS;
  }, [mode, activeTrack]);

  // Keep valid section when toggling Estudiante <-> Miembro de la comunidad
  useEffect(() => {
    const valid = currentSections.some((s) => s.id === activeSection);
    if (!valid) {
      setActiveSection(currentSections[currentSections.length - 1].id);
    }
  }, [currentSections, activeSection]);

  const avatarUrl = mode === 'lawyer' ? lawyerProfile.avatarUrl : studentProfile.avatarUrl;
  const avatarFileName =
    mode === 'lawyer' ? lawyerProfile.avatarFileName : studentProfile.avatarFileName;

  useEffect(() => {
    setPhotoBroken(false);
  }, [avatarUrl]);

  // Close preview modal with Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Auto-save debounce effect (never wipes fields when switching track)
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    if (savedBadgeTimerRef.current) window.clearTimeout(savedBadgeTimerRef.current);

    // Inline validation before auto-saving
    if (mode === 'lawyer' && introVideoLink.trim() && !isValidHttpUrl(introVideoLink)) {
      setSaveState('error');
      setSaveError('El enlace del video debe empezar con https:// o http://.');
      return;
    }

    const rateNumber = hourlyRateRaw ? Number.parseInt(hourlyRateRaw, 10) : 0;
    if (mode === 'lawyer' && hourlyRateRaw && (!Number.isFinite(rateNumber) || rateNumber < 0)) {
      setSaveState('error');
      setSaveError('Ingresa un valor numérico válido en COP.');
      return;
    }

    setSaveError('');
    setSaveState('saving');

    saveTimerRef.current = window.setTimeout(() => {
      const combinedName = [firstName.trim(), lastName.trim()].filter(Boolean).join(' ');
      if (combinedName && combinedName !== user.fullName) {
        updateDisplayName(combinedName);
      }

      if (mode === 'lawyer') {
        const cleanRate =
          hourlyRateRaw && Number.isFinite(rateNumber) && rateNumber > 0 ? rateNumber : undefined;
        const nextLabel = cleanRate
          ? `${formatCop(cleanRate)} / ${classDurationMinutes} min`
          : '';

        updateLawyerProfile({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          country,
          timezone,
          languages: languages.trim(),
          headline: headline.trim(),
          bio,
          introVideoLink: introVideoLink.trim(),
          specialties,
          hourlyRateCop: cleanRate,
          classDurationMinutes,
          hourlyRateLabel: nextLabel,
          education: education.trim(),
          experienceYears: experienceYears.trim(),
          professionalCardNumber: professionalCardNumber.trim(),
          certificates,
        });
      } else {
        updateStudentProfile({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          country,
          timezone,
          city: city.trim(),
          profileTrack: activeTrack,
          bio,
          interests,
          platformInterests,
          university,
          semester,
          communityGoal,
        });
      }

      setSaveState('saved');
      savedBadgeTimerRef.current = window.setTimeout(() => {
        setSaveState('idle');
      }, 2800);
    }, 450);

    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [
    mode,
    firstName,
    lastName,
    country,
    timezone,
    city,
    languages,
    headline,
    bio,
    introVideoLink,
    specialties,
    hourlyRateRaw,
    classDurationMinutes,
    education,
    experienceYears,
    professionalCardNumber,
    certificates,
    activeTrack,
    interests,
    platformInterests,
    university,
    semester,
    communityGoal,
    user.fullName,
    updateDisplayName,
    updateLawyerProfile,
    updateStudentProfile,
  ]);

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError('');
    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = validateAvatarFile(file);
    if (validationError) {
      setPhotoError(validationError);
      if (photoInputRef.current) photoInputRef.current.value = '';
      return;
    }

    setPhotoUploading(true);
    setPhotoProgress(10);
    try {
      const uploaded = await uploadAvatarFile(file, (pct) => setPhotoProgress(pct));
      const oldFile = avatarFileName;
      if (mode === 'lawyer') {
        updateLawyerProfile({ avatarUrl: uploaded.url, avatarFileName: uploaded.fileName });
      } else {
        updateStudentProfile({ avatarUrl: uploaded.url, avatarFileName: uploaded.fileName });
      }
      if (oldFile && oldFile !== uploaded.fileName) {
        void deleteStoredMedia(oldFile);
      }
      setSaveState('saved');
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'No fue posible guardar la fotografía.');
    } finally {
      setPhotoUploading(false);
      setPhotoProgress(0);
      if (photoInputRef.current) photoInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = () => {
    const oldFile = avatarFileName;
    if (mode === 'lawyer') {
      updateLawyerProfile({ avatarUrl: '', avatarFileName: '' });
    } else {
      updateStudentProfile({ avatarUrl: '', avatarFileName: '' });
    }
    if (oldFile) void deleteStoredMedia(oldFile);
    setSaveState('saved');
  };

  const handleVideoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setVideoError('');
    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = validateVideoFile(file);
    if (validationError) {
      setVideoError(validationError);
      if (videoInputRef.current) videoInputRef.current.value = '';
      return;
    }

    setVideoUploading(true);
    setVideoProgress(8);
    try {
      const uploaded = await uploadLawyerVideoFile(file, (pct) => setVideoProgress(pct));
      const oldFile = lawyerProfile.introVideoFileName;
      updateLawyerProfile({
        introVideoUrl: uploaded.url,
        introVideoFileName: uploaded.fileName,
        introVideoMime: uploaded.mimeType,
        introVideoSize: uploaded.size,
      });
      if (oldFile && oldFile !== uploaded.fileName) {
        void deleteStoredMedia(oldFile);
      }
      setSaveState('saved');
    } catch (err) {
      setVideoError(err instanceof Error ? err.message : 'No fue posible subir el video.');
    } finally {
      setVideoUploading(false);
      setVideoProgress(0);
      if (videoInputRef.current) videoInputRef.current.value = '';
    }
  };

  const handleRemoveVideo = () => {
    const oldFile = lawyerProfile.introVideoFileName;
    updateLawyerProfile({
      introVideoUrl: '',
      introVideoFileName: '',
      introVideoMime: '',
      introVideoSize: 0,
    });
    if (oldFile) void deleteStoredMedia(oldFile);
    setSaveState('saved');
  };

  const toggleArea = (area: string, list: string[], setter: (next: string[]) => void) => {
    setter(list.includes(area) ? list.filter((item) => item !== area) : [...list, area]);
  };

  const handleAddCustomSpecialty = () => {
    const trimmed = customSpecialty.trim();
    if (!trimmed) return;
    if (!specialties.includes(trimmed)) {
      setSpecialties((prev) => [...prev, trimmed]);
    }
    setCustomSpecialty('');
  };

  const handleAddCertificate = () => {
    if (!newCertTitle.trim()) return;
    setCertificates((prev) => [
      ...prev,
      {
        id: `cert-${Date.now()}`,
        title: newCertTitle.trim(),
        issuer: newCertIssuer.trim(),
        year: newCertYear.trim(),
      },
    ]);
    setNewCertTitle('');
    setNewCertIssuer('');
    setNewCertYear('');
  };

  const shortCardName = formatShortCardName(
    firstName,
    lastName,
    mode === 'lawyer' ? 'Tu perfil' : 'Tu cuenta',
  );
  const fullDisplayName = [firstName.trim(), lastName.trim()].filter(Boolean).join(' ') || user.fullName || 'Tu nombre';
  const initials = getInitials(fullDisplayName, mode === 'lawyer' ? 'PR' : 'OR');

  // Strict honesty: verified badge ONLY if truly verified; share button ONLY if public route exists (none yet in App.tsx)
  const isVerifiedProfessor = mode === 'lawyer' && lawyerProfile.isVerified === true;
  const hasPublicProfileRoute = false;

  // Completion percentage (Universidad & Semestre NEVER count toward completeness!)
  const completion = useMemo(() => {
    if (mode === 'lawyer') {
      const checks = [
        { label: 'Nombre', ok: Boolean(firstName.trim()) },
        { label: 'Apellido', ok: Boolean(lastName.trim()) },
        { label: 'País', ok: Boolean(country.trim()) },
        { label: 'Foto', ok: Boolean(avatarUrl) },
        { label: 'Descripción', ok: Boolean(headline.trim() && bio.trim()) },
        { label: 'Asignaturas', ok: specialties.length > 0 },
        { label: 'Precio', ok: Boolean(hourlyRateRaw && Number.parseInt(hourlyRateRaw, 10) > 0) },
      ];
      const done = checks.filter((c) => c.ok).length;
      return {
        percent: Math.round((done / checks.length) * 100),
        missing: checks.filter((c) => !c.ok).map((c) => c.label),
      };
    }

    const baseChecks = [
      { label: 'Nombre', ok: Boolean(firstName.trim()) },
      { label: 'Apellido', ok: Boolean(lastName.trim()) },
      { label: 'País', ok: Boolean(country.trim()) },
      { label: 'Descripción', ok: Boolean(bio.trim()) },
      { label: 'Intereses', ok: interests.length > 0 },
    ];
    if (activeTrack === 'community') {
      baseChecks.push({
        label: 'Qué busco en la comunidad',
        ok: platformInterests.length > 0 || Boolean(communityGoal.trim()),
      });
    }
    const done = baseChecks.filter((c) => c.ok).length;
    return {
      percent: Math.round((done / baseChecks.length) * 100),
      missing: baseChecks.filter((c) => !c.ok).map((c) => c.label),
    };
  }, [
    mode,
    activeTrack,
    firstName,
    lastName,
    country,
    avatarUrl,
    headline,
    bio,
    specialties,
    hourlyRateRaw,
    interests,
    platformInterests,
    communityGoal,
  ]);

  const inputEditableClass =
    'w-full h-[58px] px-4 rounded-[8px] bg-white border border-[#DCDCE5] text-[15px] text-[#121117] placeholder:text-[#4D4C5C]/60 focus:border-[#121117] focus:outline-none transition-colors';
  const inputLockedClass =
    'w-full h-[58px] px-4 rounded-[8px] bg-[#DCDCE5] border border-transparent text-[15px] text-[#4D4C5C] cursor-default';
  const textareaClass =
    'w-full min-h-[140px] p-4 rounded-[8px] bg-white border border-[#DCDCE5] text-[15px] text-[#121117] leading-[1.55] placeholder:text-[#4D4C5C]/60 focus:border-[#121117] focus:outline-none transition-colors resize-y';

  const sectionMeta: Record<AnySectionId, { title: string; subtitle: string }> = {
    acerca: {
      title: 'Acerca de',
      subtitle:
        mode === 'lawyer'
          ? 'Comienza a configurar tu perfil de profesor. Cada apartado se guarda automáticamente mientras lo completas.'
          : activeTrack === 'community'
            ? 'Configura tus datos básicos como miembro de la comunidad. Cada cambio se guarda automáticamente.'
            : 'Completa tus datos básicos de estudiante. Cada apartado se guarda automáticamente mientras editas.',
    },
    foto: {
      title: 'Foto',
      subtitle:
        mode === 'lawyer'
          ? 'Sube una fotografía clara y profesional para que los estudiantes te reconozcan fácilmente.'
          : 'Opcional. Puedes subir una fotografía o dejar tus iniciales.',
    },
    descripcion: {
      title: 'Descripción',
      subtitle:
        mode === 'lawyer'
          ? 'Resume tu enfoque profesional y cómo acompañas a tus estudiantes en sus clases.'
          : 'Escribe una presentación breve sobre ti y los temas que te interesan.',
    },
    video: {
      title: 'Video',
      subtitle:
        'Opcional. Agrega un enlace o sube un video corto de presentación para que conozcan tu metodología.',
    },
    asignaturas: {
      title: 'Asignaturas',
      subtitle: 'Selecciona las áreas del Derecho en las que enseñas o acompañas casos.',
    },
    precios: {
      title: 'Precios',
      subtitle: 'Define el valor de referencia por clase en pesos colombianos (COP) y su duración.',
    },
    conocimientos: {
      title: 'Conocimientos',
      subtitle:
        'Registra tu formación, trayectoria y certificados. La tarjeta profesional y los certificados son privados.',
    },
    intereses: {
      title: 'Intereses',
      subtitle:
        'Elige las áreas del Derecho que más te interesan para priorizar lo que ves en ORBI.',
    },
    estudios: {
      title: 'Estudios',
      subtitle:
        'Universidad y semestre son siempre opcionales y no afectan el porcentaje de tu perfil.',
    },
    comunidad: {
      title: 'Qué busco en la comunidad',
      subtitle:
        'Indica qué espacios y actividades te gustaría aprovechar dentro de la comunidad de ORBI.',
    },
  };

  const renderStatusIndicator = () => {
    if (saveState === 'saving') {
      return <span className="text-[14px] text-[#4D4C5C]">Guardando…</span>;
    }
    if (saveState === 'saved') {
      return (
        <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#121117]">
          <Check className="w-4 h-4 text-[#065F46]" strokeWidth={2.2} />
          Guardado
        </span>
      );
    }
    if (saveState === 'error' && saveError) {
      return <span className="text-[14px] font-medium text-[#B91C1C]">{saveError}</span>;
    }
    return null;
  };

  const renderLockedOrEditableField = ({
    id,
    label,
    value,
    onChange,
    isEditing,
    onToggleEdit,
    placeholder,
    type = 'text',
  }: {
    id: string;
    label: string;
    value: string;
    onChange: (next: string) => void;
    isEditing: boolean;
    onToggleEdit: () => void;
    placeholder: string;
    type?: string;
  }) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[15px] font-normal text-[#121117]">
          {label}
        </label>
        {value.trim() && (
          <button
            type="button"
            onClick={onToggleEdit}
            className="text-[13px] font-medium text-[#4D4C5C] hover:text-[#121117] underline underline-offset-2 cursor-pointer"
          >
            {isEditing ? 'Listo' : 'Editar'}
          </button>
        )}
      </div>
      <input
        id={id}
        type={type}
        value={value}
        readOnly={!isEditing && Boolean(value.trim())}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={!isEditing && value.trim() ? inputLockedClass : inputEditableClass}
      />
    </div>
  );

  return (
    <div className="orbi-profile-figtree bg-white text-[#121117] min-h-[calc(100vh-8rem)] pb-16">
      <div className="max-w-[1160px] mx-auto pt-2 sm:pt-4 lg:pt-8">
        {/* Selector exclusivo para cuentas que no son de profesor (no altera rol ni borra datos) */}
        {mode === 'student' && (
          <div className="mb-8 flex flex-wrap items-center gap-3">
            <span className="text-[14px] font-medium text-[#4D4C5C]">Completar perfil como:</span>
            <div
              role="group"
              aria-label="Completar perfil como"
              className="inline-flex rounded-[8px] border border-[#DCDCE5] bg-white p-1 gap-1"
            >
              {(
                [
                  { id: 'student' as const, label: 'Estudiante' },
                  { id: 'community' as const, label: 'Miembro de la comunidad' },
                ]
              ).map((option) => {
                const active = activeTrack === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveTrack(option.id)}
                    className={`px-3.5 py-2 text-[14px] rounded-[6px] transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#121117] text-white font-semibold'
                        : 'text-[#4D4C5C] hover:text-[#121117] font-medium'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Layout de 3 columnas (1 columna en celular) */}
        <div className="grid grid-cols-1 lg:grid-cols-[200px_minmax(0,560px)_270px] gap-10 lg:gap-12 xl:gap-16 items-start">
          {/* Columna 1: Menú de secciones sin caja con barra rosada #FF7AAC */}
          <nav
            aria-label="Secciones del perfil"
            className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 -mx-1 px-1"
          >
            {currentSections.map((section) => {
              const active = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                  className={`relative text-left px-4 py-2.5 text-[15px] transition-colors whitespace-nowrap cursor-pointer shrink-0 ${
                    active
                      ? 'font-bold text-[#121117]'
                      : 'font-medium text-[#4D4C5C] hover:text-[#121117]'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="hidden lg:block absolute left-0 top-1 bottom-1 w-[4px] bg-[#FF7AAC] rounded-full"
                    />
                  )}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="lg:hidden absolute left-2 right-2 bottom-0 h-[3px] bg-[#FF7AAC] rounded-full"
                    />
                  )}
                  {section.label}
                </button>
              );
            })}
          </nav>

          {/* Columna 2: Formulario central (~560 px) */}
          <main className="w-full max-w-[560px] space-y-6">
            <header className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h1 className="text-[32px] sm:text-[36px] font-bold leading-[1.15] tracking-[-0.025em] text-[#121117]">
                  {sectionMeta[activeSection].title}
                </h1>
                {renderStatusIndicator()}
              </div>
              <p className="text-[15.5px] text-[#4D4C5C] leading-[1.55]">
                {sectionMeta[activeSection].subtitle}
              </p>
            </header>

            {/* ---------- SECCIÓN: ACERCA DE ---------- */}
            {activeSection === 'acerca' && (
              <div className="space-y-5 pt-2">
                {renderLockedOrEditableField({
                  id: 'orbi-pf-firstname',
                  label: 'Nombre',
                  value: firstName,
                  onChange: setFirstName,
                  isEditing: editingFirstName,
                  onToggleEdit: () => setEditingFirstName((v) => !v),
                  placeholder: 'Tu nombre',
                })}

                {renderLockedOrEditableField({
                  id: 'orbi-pf-lastname',
                  label: 'Apellido',
                  value: lastName,
                  onChange: setLastName,
                  isEditing: editingLastName,
                  onToggleEdit: () => setEditingLastName((v) => !v),
                  placeholder: 'Tu apellido',
                })}

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="orbi-pf-country" className="text-[15px] font-normal text-[#121117]">
                      País de nacimiento
                    </label>
                    {country && (
                      <button
                        type="button"
                        onClick={() => setEditingCountry((v) => !v)}
                        className="text-[13px] font-medium text-[#4D4C5C] hover:text-[#121117] underline underline-offset-2 cursor-pointer"
                      >
                        {editingCountry ? 'Listo' : 'Cambiar'}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <select
                      id="orbi-pf-country"
                      value={country}
                      disabled={!editingCountry && Boolean(country)}
                      onChange={(e) => {
                        setCountry(e.target.value);
                        if (e.target.value) setEditingCountry(false);
                      }}
                      className={`appearance-none pr-11 ${
                        !editingCountry && country ? inputLockedClass : inputEditableClass
                      }`}
                    >
                      <option value="">Selecciona tu país</option>
                      {COUNTRIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-5 h-5 text-[#121117] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="orbi-pf-timezone" className="text-[15px] font-normal text-[#121117]">
                    Zona horaria
                  </label>
                  <div className="relative">
                    <select
                      id="orbi-pf-timezone"
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className={`${inputEditableClass} appearance-none pr-11`}
                    >
                      {TIMEZONES.map((tz) => (
                        <option key={tz} value={tz}>
                          {formatTimezoneLabel(tz)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-5 h-5 text-[#121117] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {mode === 'lawyer' ? (
                  <div className="space-y-2">
                    <label htmlFor="orbi-pf-languages" className="text-[15px] font-normal text-[#121117]">
                      Idiomas que hablas
                    </label>
                    <input
                      id="orbi-pf-languages"
                      type="text"
                      value={languages}
                      onChange={(e) => setLanguages(e.target.value)}
                      placeholder="Ej. Español, Inglés"
                      className={inputEditableClass}
                    />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label htmlFor="orbi-pf-city" className="text-[15px] font-normal text-[#121117]">
                      Ciudad (opcional)
                    </label>
                    <input
                      id="orbi-pf-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Ej. Bogotá"
                      className={inputEditableClass}
                    />
                  </div>
                )}

                {user.email && (
                  <div className="space-y-2">
                    <label htmlFor="orbi-pf-email" className="text-[15px] font-normal text-[#121117]">
                      Correo electrónico (privado)
                    </label>
                    <input
                      id="orbi-pf-email"
                      type="email"
                      value={user.email}
                      readOnly
                      className={inputLockedClass}
                    />
                  </div>
                )}
              </div>
            )}

            {/* ---------- SECCIÓN: FOTO ---------- */}
            {activeSection === 'foto' && (
              <div className="space-y-6 pt-2">
                <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                  <div className="w-[104px] h-[104px] rounded-[8px] overflow-hidden bg-[#DCDCE5] flex items-center justify-center shrink-0">
                    {avatarUrl && !photoBroken ? (
                      <img
                        src={avatarUrl}
                        alt={`Fotografía de ${fullDisplayName}`}
                        onError={() => setPhotoBroken(true)}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <span className="text-[28px] font-bold text-[#4D4C5C] select-none">
                        {initials}
                      </span>
                    )}
                  </div>

                  <div className="space-y-3">
                    <p className="text-[14px] text-[#4D4C5C]">
                      JPG, PNG o WEBP · Máximo 5 MB. Encuadre cuadrado automático.
                    </p>
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={handlePhotoUpload}
                      className="hidden"
                      aria-label="Seleccionar fotografía de perfil"
                    />
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        disabled={photoUploading}
                        onClick={() => photoInputRef.current?.click()}
                        className="inline-flex items-center justify-center gap-2 h-[46px] px-5 rounded-[8px] border-[1.5px] border-[#121117] bg-white text-[14.5px] font-semibold text-[#121117] hover:bg-[#F7F7FA] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Camera className="w-4 h-4" strokeWidth={1.8} />
                        {avatarUrl ? 'Reemplazar foto' : 'Subir foto'}
                      </button>

                      {avatarUrl && (
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="inline-flex items-center justify-center gap-2 h-[46px] px-4 rounded-[8px] border border-[#DCDCE5] bg-white text-[14.5px] font-medium text-[#4D4C5C] hover:text-[#B91C1C] hover:border-[#FECACA] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.8} />
                          Quitar
                        </button>
                      )}
                    </div>

                    {photoUploading && (
                      <p className="text-[14px] text-[#4D4C5C] tabular-nums">
                        Subiendo… {photoProgress}%
                      </p>
                    )}
                    {photoError && (
                      <p className="text-[14px] font-medium text-[#B91C1C]">{photoError}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ---------- SECCIÓN: DESCRIPCIÓN ---------- */}
            {activeSection === 'descripcion' && (
              <div className="space-y-5 pt-2">
                {mode === 'lawyer' && (
                  <div className="space-y-2">
                    <label htmlFor="orbi-pf-headline" className="text-[15px] font-normal text-[#121117]">
                      Título profesional
                    </label>
                    <input
                      id="orbi-pf-headline"
                      type="text"
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      placeholder="Ej. Abogada especialista en Derecho Laboral"
                      className={inputEditableClass}
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <label htmlFor="orbi-pf-bio" className="text-[15px] font-normal text-[#121117]">
                    {mode === 'lawyer' ? 'Presentación profesional' : 'Presentación breve'}
                  </label>
                  <textarea
                    id="orbi-pf-bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder={
                      mode === 'lawyer'
                        ? 'Cuéntales a los estudiantes tu experiencia, enfoque y metodología de enseñanza...'
                        : 'Cuéntanos brevemente sobre ti y los temas jurídicos que te interesan...'
                    }
                    className={textareaClass}
                  />
                </div>
              </div>
            )}

            {/* ---------- SECCIÓN: VIDEO (solo Profesor) ---------- */}
            {activeSection === 'video' && mode === 'lawyer' && (
              <div className="space-y-6 pt-2">
                <div className="space-y-2">
                  <label htmlFor="orbi-pf-videolink" className="text-[15px] font-normal text-[#121117]">
                    Enlace de video (opcional)
                  </label>
                  <input
                    id="orbi-pf-videolink"
                    type="url"
                    value={introVideoLink}
                    onChange={(e) => setIntroVideoLink(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className={inputEditableClass}
                  />
                </div>

                <div className="space-y-3 pt-2 border-t border-[#DCDCE5]">
                  <p className="text-[15px] font-normal text-[#121117]">
                    O sube un archivo de video (opcional)
                  </p>
                  <input
                    ref={videoInputRef}
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    onChange={handleVideoUpload}
                    className="hidden"
                    aria-label="Seleccionar video de presentación"
                  />

                  {lawyerProfile.introVideoUrl ? (
                    <div className="space-y-3">
                      <video
                        src={lawyerProfile.introVideoUrl}
                        controls
                        className="w-full rounded-[8px] border border-[#DCDCE5] bg-[#121117]"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-3 text-[14px] text-[#4D4C5C]">
                        <span className="truncate">
                          {lawyerProfile.introVideoFileName || 'Video guardado'}{' '}
                          {lawyerProfile.introVideoSize
                            ? `(${formatFileSize(lawyerProfile.introVideoSize)})`
                            : ''}
                        </span>
                        <button
                          type="button"
                          onClick={handleRemoveVideo}
                          className="inline-flex items-center gap-1.5 font-medium text-[#B91C1C] hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                          Eliminar video
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={videoUploading}
                      onClick={() => videoInputRef.current?.click()}
                      className="inline-flex items-center justify-center gap-2 h-[48px] px-5 rounded-[8px] border-[1.5px] border-[#121117] bg-white text-[14.5px] font-semibold text-[#121117] hover:bg-[#F7F7FA] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {videoUploading ? (
                        <Upload className="w-4 h-4" />
                      ) : (
                        <Video className="w-4 h-4" />
                      )}
                      {videoUploading ? `Subiendo… ${videoProgress}%` : 'Subir video'}
                    </button>
                  )}

                  {videoError && (
                    <p className="text-[14px] font-medium text-[#B91C1C]">{videoError}</p>
                  )}
                </div>
              </div>
            )}

            {/* ---------- SECCIÓN: ASIGNATURAS (solo Profesor) ---------- */}
            {activeSection === 'asignaturas' && mode === 'lawyer' && (
              <div className="space-y-6 pt-2">
                <div className="flex flex-wrap gap-2.5">
                  {LEGAL_AREAS.filter((a) => a !== 'Todas').map((area) => {
                    const active = specialties.includes(area);
                    return (
                      <button
                        key={area}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleArea(area, specialties, setSpecialties)}
                        className={`px-4 py-2.5 rounded-[8px] text-[14.5px] border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#121117] text-white border-[#121117] font-semibold'
                            : 'bg-white text-[#121117] border-[#DCDCE5] hover:border-[#121117] font-normal'
                        }`}
                      >
                        {area}
                      </button>
                    );
                  })}
                </div>

                {specialties.filter((s) => !LEGAL_AREAS.includes(s)).length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[14px] font-medium text-[#4D4C5C]">Especialidades agregadas</p>
                    <div className="flex flex-wrap gap-2">
                      {specialties
                        .filter((s) => !LEGAL_AREAS.includes(s))
                        .map((item) => (
                          <span
                            key={item}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#F2F2F7] text-[#121117] text-[14px]"
                          >
                            {item}
                            <button
                              type="button"
                              onClick={() =>
                                setSpecialties((prev) => prev.filter((s) => s !== item))
                              }
                              aria-label={`Quitar ${item}`}
                              className="text-[#4D4C5C] hover:text-[#121117] cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2 pt-2">
                  <label htmlFor="orbi-pf-custom-spec" className="text-[15px] font-normal text-[#121117]">
                    Otra especialidad (opcional)
                  </label>
                  <div className="flex gap-2.5">
                    <input
                      id="orbi-pf-custom-spec"
                      type="text"
                      value={customSpecialty}
                      onChange={(e) => setCustomSpecialty(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomSpecialty();
                        }
                      }}
                      placeholder="Ej. Derecho Deportivo o Propiedad Intelectual"
                      className={inputEditableClass}
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomSpecialty}
                      className="h-[58px] px-5 rounded-[8px] border-[1.5px] border-[#121117] bg-white text-[14.5px] font-semibold text-[#121117] hover:bg-[#F7F7FA] transition-colors shrink-0 cursor-pointer"
                    >
                      Agregar
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ---------- SECCIÓN: PRECIOS (solo Profesor) ---------- */}
            {activeSection === 'precios' && mode === 'lawyer' && (
              <div className="space-y-5 pt-2">
                <div className="space-y-2">
                  <label htmlFor="orbi-pf-rate" className="text-[15px] font-normal text-[#121117]">
                    Valor por clase (COP)
                  </label>
                  <input
                    id="orbi-pf-rate"
                    type="text"
                    inputMode="numeric"
                    value={hourlyRateRaw}
                    onChange={(e) => setHourlyRateRaw(e.target.value.replace(/[^\d]/g, ''))}
                    placeholder="Ej. 85000"
                    className={`${inputEditableClass} tabular-nums`}
                  />
                  {hourlyRateRaw && Number.parseInt(hourlyRateRaw, 10) > 0 && (
                    <p className="text-[14px] text-[#4D4C5C] tabular-nums">
                      Vista en directorio: {formatCop(Number.parseInt(hourlyRateRaw, 10))} /{' '}
                      {classDurationMinutes} min
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="orbi-pf-duration" className="text-[15px] font-normal text-[#121117]">
                    Duración de la clase
                  </label>
                  <div className="relative">
                    <select
                      id="orbi-pf-duration"
                      value={classDurationMinutes}
                      onChange={(e) => setClassDurationMinutes(Number(e.target.value))}
                      className={`${inputEditableClass} appearance-none pr-11`}
                    >
                      {CLASS_DURATIONS.map((mins) => (
                        <option key={mins} value={mins}>
                          {mins} minutos
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-5 h-5 text-[#121117] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ---------- SECCIÓN: CONOCIMIENTOS (solo Profesor) ---------- */}
            {activeSection === 'conocimientos' && mode === 'lawyer' && (
              <div className="space-y-5 pt-2">
                <div className="space-y-2">
                  <label htmlFor="orbi-pf-edu" className="text-[15px] font-normal text-[#121117]">
                    Formación académica
                  </label>
                  <input
                    id="orbi-pf-edu"
                    type="text"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    placeholder="Universidad, especialización o maestría"
                    className={inputEditableClass}
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="orbi-pf-exp" className="text-[15px] font-normal text-[#121117]">
                    Trayectoria / experiencia
                  </label>
                  <input
                    id="orbi-pf-exp"
                    type="text"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    placeholder="Ej. 6 años litigando y dictando clases"
                    className={inputEditableClass}
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="orbi-pf-card" className="text-[15px] font-normal text-[#121117]">
                    Tarjeta profesional (privado)
                  </label>
                  <input
                    id="orbi-pf-card"
                    type="text"
                    value={professionalCardNumber}
                    onChange={(e) => setProfessionalCardNumber(e.target.value)}
                    placeholder="Número de registro"
                    className={inputEditableClass}
                  />
                </div>

                <div className="space-y-4 pt-4 border-t border-[#DCDCE5]">
                  <div>
                    <p className="text-[15px] font-semibold text-[#121117]">
                      Certificados (privados)
                    </p>
                    <p className="text-[14px] text-[#4D4C5C] mt-0.5">
                      No se muestran en tu ficha pública.
                    </p>
                  </div>

                  {certificates.length > 0 && (
                    <div className="divide-y divide-[#DCDCE5] border-t border-b border-[#DCDCE5]">
                      {certificates.map((cert) => (
                        <div
                          key={cert.id}
                          className="py-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-[15px] font-medium text-[#121117] truncate">
                              {cert.title}
                            </p>
                            <p className="text-[13.5px] text-[#4D4C5C] truncate">
                              {[cert.issuer, cert.year].filter(Boolean).join(' · ') || 'Registrado'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setCertificates((prev) => prev.filter((c) => c.id !== cert.id))
                            }
                            aria-label={`Eliminar certificado ${cert.title}`}
                            className="p-2 text-[#4D4C5C] hover:text-[#B91C1C] cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={newCertTitle}
                      onChange={(e) => setNewCertTitle(e.target.value)}
                      placeholder="Nombre del certificado"
                      className={`${inputEditableClass} sm:col-span-3`}
                    />
                    <input
                      type="text"
                      value={newCertIssuer}
                      onChange={(e) => setNewCertIssuer(e.target.value)}
                      placeholder="Institución"
                      className={`${inputEditableClass} sm:col-span-2`}
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      value={newCertYear}
                      onChange={(e) => setNewCertYear(e.target.value.replace(/[^\d]/g, '').slice(0, 4))}
                      placeholder="Año"
                      className={`${inputEditableClass} tabular-nums`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddCertificate}
                    className="inline-flex items-center justify-center gap-2 h-[44px] px-4 rounded-[8px] border-[1.5px] border-[#121117] bg-white text-[14px] font-semibold text-[#121117] hover:bg-[#F7F7FA] transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Añadir certificado
                  </button>
                </div>
              </div>
            )}

            {/* ---------- SECCIÓN: INTERESES (Estudiante / Comunidad) ---------- */}
            {activeSection === 'intereses' && mode === 'student' && (
              <div className="space-y-6 pt-2">
                <div className="flex flex-wrap gap-2.5">
                  {LEGAL_AREAS.filter((a) => a !== 'Todas').map((area) => {
                    const active = interests.includes(area);
                    return (
                      <button
                        key={area}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleArea(area, interests, setInterests)}
                        className={`px-4 py-2.5 rounded-[8px] text-[14.5px] border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#121117] text-white border-[#121117] font-semibold'
                            : 'bg-white text-[#121117] border-[#DCDCE5] hover:border-[#121117] font-normal'
                        }`}
                      >
                        {area}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ---------- SECCIÓN: ESTUDIOS (solo Estudiante, siempre opcional) ---------- */}
            {activeSection === 'estudios' && mode === 'student' && activeTrack === 'student' && (
              <div className="space-y-5 pt-2">
                <div className="space-y-2">
                  <label htmlFor="orbi-pf-uni" className="text-[15px] font-normal text-[#121117]">
                    Universidad (opcional)
                  </label>
                  <input
                    id="orbi-pf-uni"
                    type="text"
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    placeholder="Nombre de tu facultad o universidad"
                    className={inputEditableClass}
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="orbi-pf-sem" className="text-[15px] font-normal text-[#121117]">
                    Semestre (opcional)
                  </label>
                  <input
                    id="orbi-pf-sem"
                    type="text"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    placeholder="Ej. 6.º semestre"
                    className={inputEditableClass}
                  />
                </div>
              </div>
            )}

            {/* ---------- SECCIÓN: QUÉ BUSCO EN LA COMUNIDAD ---------- */}
            {activeSection === 'comunidad' &&
              mode === 'student' &&
              activeTrack === 'community' && (
                <div className="space-y-6 pt-2">
                  <div className="space-y-2.5">
                    {PLATFORM_INTEREST_OPTIONS.map((opt) => {
                      const active = platformInterests.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            setPlatformInterests((prev) =>
                              prev.includes(opt.id)
                                ? prev.filter((id) => id !== opt.id)
                                : [...prev, opt.id],
                            )
                          }
                          className={`w-full text-left px-4 py-3.5 rounded-[8px] border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#121117] text-white border-[#121117]'
                              : 'bg-white text-[#121117] border-[#DCDCE5] hover:border-[#121117]'
                          }`}
                        >
                          <span className="block text-[15px] font-semibold">{opt.label}</span>
                          <span
                            className={`block text-[13.5px] mt-0.5 ${
                              active ? 'text-white/80' : 'text-[#4D4C5C]'
                            }`}
                          >
                            {opt.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="orbi-pf-goal" className="text-[15px] font-normal text-[#121117]">
                      Cuéntanos qué buscas o qué te gustaría compartir (opcional)
                    </label>
                    <textarea
                      id="orbi-pf-goal"
                      value={communityGoal}
                      onChange={(e) => setCommunityGoal(e.target.value)}
                      placeholder="Ej. Participar en clubes de lectura, asistir a charlas de derecho laboral..."
                      className={textareaClass}
                    />
                  </div>
                </div>
              )}
          </main>

          {/* Columna 3: Tarjeta de vista previa con sombra suave */}
          <aside className="lg:sticky lg:top-8 w-full">
            <div
              className="bg-white rounded-[12px] p-5 space-y-4"
              style={{ boxShadow: '0 8px 32px rgba(18, 17, 23, 0.08), 0 1px 4px rgba(18, 17, 23, 0.04)' }}
            >
              <div className="w-[68px] h-[68px] rounded-[6px] overflow-hidden bg-[#DCDCE5] flex items-center justify-center">
                {avatarUrl && !photoBroken ? (
                  <img
                    src={avatarUrl}
                    alt={`Fotografía de ${fullDisplayName}`}
                    onError={() => setPhotoBroken(true)}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <span className="text-[20px] font-bold text-[#4D4C5C] select-none">
                    {initials}
                  </span>
                )}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="text-[20px] font-bold text-[#121117] leading-tight">
                    {shortCardName}
                  </p>
                  {isVerifiedProfessor && (
                    <BadgeCheck
                      className="w-4 h-4 text-[#121117] shrink-0"
                      aria-label="Perfil verificado"
                    />
                  )}
                  {country && <CountryFlagBadge country={country} />}
                </div>

                {mode === 'lawyer' && specialties.length > 0 && (
                  <p className="text-[13.5px] text-[#4D4C5C] truncate">{specialties[0]}</p>
                )}
                {mode === 'student' && interests.length > 0 && (
                  <p className="text-[13.5px] text-[#4D4C5C] truncate">
                    {interests.slice(0, 2).join(' · ')}
                  </p>
                )}
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="w-full h-[46px] px-4 rounded-[8px] border-[1.5px] border-[#121117] bg-white text-[14.5px] font-semibold text-[#121117] hover:bg-[#F7F7FA] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Eye className="w-[18px] h-[18px]" strokeWidth={1.9} />
                  Previsualizar perfil
                </button>

                {/* Compartir tu perfil SOLO se muestra cuando exista un perfil público real */}
                {hasPublicProfileRoute && null}
              </div>

              <div className="pt-3 border-t border-[#ECECF2] space-y-1.5">
                <div className="flex items-center justify-between text-[13px] text-[#4D4C5C]">
                  <span>Perfil completo</span>
                  <span className="font-semibold text-[#121117] tabular-nums">
                    {completion.percent}%
                  </span>
                </div>
                <div className="h-[5px] w-full rounded-full bg-[#ECECF2] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#FF7AAC] transition-all duration-300"
                    style={{ width: `${completion.percent}%` }}
                  />
                </div>
                {completion.missing.length > 0 && (
                  <p className="text-[12.5px] text-[#4D4C5C] leading-snug pt-0.5">
                    Falta: {completion.missing.join(', ')}.
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Modal de vista previa del perfil (oculta datos privados y certificados) */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121117]/45"
          role="dialog"
          aria-modal="true"
          aria-label="Vista previa del perfil"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="w-full max-w-[520px] max-h-[90vh] overflow-y-auto rounded-[12px] bg-white p-6 sm:p-7 space-y-5"
            style={{ boxShadow: '0 20px 50px rgba(18, 17, 23, 0.22)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-[72px] h-[72px] rounded-[8px] overflow-hidden bg-[#DCDCE5] flex items-center justify-center shrink-0">
                  {avatarUrl && !photoBroken ? (
                    <img
                      src={avatarUrl}
                      alt={`Fotografía de ${fullDisplayName}`}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <span className="text-[22px] font-bold text-[#4D4C5C]">{initials}</span>
                  )}
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h2 className="text-[22px] font-bold text-[#121117] leading-tight">
                      {shortCardName}
                    </h2>
                    {isVerifiedProfessor && (
                      <BadgeCheck className="w-4 h-4 text-[#121117]" aria-label="Verificado" />
                    )}
                    {country && <CountryFlagBadge country={country} />}
                  </div>
                  <p className="text-[14px] text-[#4D4C5C]">
                    {mode === 'lawyer'
                      ? headline || 'Profesor de Derecho'
                      : activeTrack === 'community'
                        ? 'Miembro de la comunidad'
                        : 'Estudiante'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Cerrar vista previa"
                className="p-1.5 rounded-[8px] text-[#4D4C5C] hover:text-[#121117] hover:bg-[#F2F2F7] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bio && <p className="text-[15px] text-[#121117] leading-[1.6]">{bio}</p>}

            {mode === 'lawyer' && specialties.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {specialties.map((sp) => (
                  <span
                    key={sp}
                    className="px-3 py-1 rounded-[6px] bg-[#F2F2F7] text-[#121117] text-[13.5px] font-medium"
                  >
                    {sp}
                  </span>
                ))}
              </div>
            )}

            {mode === 'student' && interests.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {interests.map((area) => (
                  <span
                    key={area}
                    className="px-3 py-1 rounded-[6px] bg-[#F2F2F7] text-[#121117] text-[13.5px] font-medium"
                  >
                    {area}
                  </span>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-[#ECECF2] space-y-1.5 text-[14px] text-[#4D4C5C]">
              {country && (
                <p>
                  <strong className="font-semibold text-[#121117]">País:</strong> {country}
                </p>
              )}
              {mode === 'lawyer' && languages && (
                <p>
                  <strong className="font-semibold text-[#121117]">Idiomas:</strong> {languages}
                </p>
              )}
              {mode === 'lawyer' &&
                hourlyRateRaw &&
                Number.parseInt(hourlyRateRaw, 10) > 0 && (
                  <p className="tabular-nums">
                    <strong className="font-semibold text-[#121117]">Tarifa:</strong>{' '}
                    {formatCop(Number.parseInt(hourlyRateRaw, 10))} / {classDurationMinutes} min
                  </p>
                )}
              {mode === 'lawyer' && education && (
                <p>
                  <strong className="font-semibold text-[#121117]">Formación:</strong> {education}
                </p>
              )}
              {mode === 'lawyer' && experienceYears && (
                <p>
                  <strong className="font-semibold text-[#121117]">Experiencia:</strong>{' '}
                  {experienceYears}
                </p>
              )}
              {mode === 'student' && activeTrack === 'community' && communityGoal && (
                <p>
                  <strong className="font-semibold text-[#121117]">Qué busca en la comunidad:</strong>{' '}
                  {communityGoal}
                </p>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="h-[44px] px-5 rounded-[8px] border-[1.5px] border-[#121117] bg-white text-[14.5px] font-semibold text-[#121117] hover:bg-[#F7F7FA] cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
