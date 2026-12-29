import { LEGAL_AREAS } from './format.ts';
import type {
  LocalAvailabilitySlot,
  LocalClassDraft,
} from '../services/orbiDataService.ts';

export const ACCOUNTS_STORAGE_KEY = 'orbi_account_profiles_v1';

/** Áreas principales del Derecho sin incluir 'Todas' ni 'Otros' */
export const MAIN_LEGAL_AREAS = LEGAL_AREAS.filter((area) => area !== 'Todas');

/** Opciones de filtro para «Explorar profesores» incluyendo «Otros» */
export const EXPLORE_LEGAL_AREAS = [...LEGAL_AREAS, 'Otros'];

export interface RealProfessorProfile {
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
  /** Solo presente si el profesor realmente configuró clases o franjas en su cuenta */
  classes?: LocalClassDraft[];
  availability?: LocalAvailabilitySlot[];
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
  lawyerClasses?: LocalClassDraft[];
  lawyerAvailability?: LocalAvailabilitySlot[];
}

/** Normaliza texto para comparaciones sin tildes ni distinción de mayúsculas */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const NORMALIZED_MAIN_AREAS = new Set(MAIN_LEGAL_AREAS.map(normalizeText));

/** Extrae el valor numérico aproximado de una etiqueta de tarifa (p. ej. "$80.000 COP" -> 80000) */
export function parsePriceNumber(label: string): number | null {
  if (!label) return null;
  const digits = label.replace(/[^\d]/g, '');
  if (!digits) return null;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

/** Indica si una especialidad pertenece a una categoría distinta de las principales */
export function isOtherSpecialty(specialty: string): boolean {
  const normalized = normalizeText(specialty);
  if (!normalized) return false;
  return !NORMALIZED_MAIN_AREAS.has(normalized);
}

/** Comprueba si un profesor coincide con el filtro de área (incluyendo «Todas» y «Otros») */
export function matchesSpecialtyFilter(
  professor: RealProfessorProfile,
  selectedArea: string,
): boolean {
  if (!selectedArea || selectedArea === 'Todas') return true;
  if (selectedArea === 'Otros') {
    return professor.specialties.some((sp) => isOtherSpecialty(sp));
  }
  const target = normalizeText(selectedArea);
  return professor.specialties.some((sp) => normalizeText(sp) === target);
}

/** Comprueba si un profesor coincide con la búsqueda general (nombre, especialidad, nicho o precio) */
export function matchesProfessorQuery(
  professor: RealProfessorProfile,
  rawQuery: string,
): boolean {
  const q = normalizeText(rawQuery);
  if (!q) return true;

  const haystack = normalizeText(
    [
      professor.fullName,
      professor.headline,
      professor.bio,
      professor.specialties.join(' '),
      professor.education,
      professor.languages,
      professor.hourlyRateLabel,
    ].join(' '),
  );

  if (haystack.includes(q)) return true;

  // Coincidencia numérica flexible para precios (p. ej. "80000" frente a "$80.000 COP")
  const queryDigits = rawQuery.replace(/[^\d]/g, '');
  if (queryDigits.length >= 2) {
    const priceDigits = professor.hourlyRateLabel.replace(/[^\d]/g, '');
    if (priceDigits && priceDigits.includes(queryDigits)) return true;
  }

  return false;
}

/** Comprueba si un profesor cumple el rango mínimo/máximo de precio */
export function matchesPriceRange(
  professor: RealProfessorProfile,
  minPrice: number | null,
  maxPrice: number | null,
): boolean {
  if (minPrice === null && maxPrice === null) return true;
  const numericPrice = parsePriceNumber(professor.hourlyRateLabel);
  if (numericPrice === null) return false;
  if (minPrice !== null && numericPrice < minPrice) return false;
  if (maxPrice !== null && numericPrice > maxPrice) return false;
  return true;
}

export function getProfessorInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

/**
 * Lee exclusivamente cuentas reales con rol 'lawyer' almacenadas localmente
 * que tengan nombre y al menos un dato profesional completado.
 * Nunca genera ni consulta perfiles ficticios o de demostración.
 */
export function readRealRegisteredProfessors(): RealProfessorProfile[] {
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
        classes: Array.isArray(entry.lawyerClasses) ? entry.lawyerClasses : [],
        availability: Array.isArray(entry.lawyerAvailability)
          ? entry.lawyerAvailability.filter((slot) => !slot.isBlocked)
          : [],
      });
    }
    return results;
  } catch {
    return [];
  }
}
