import type {
  CommunityAvailabilityStatus,
  CommunityGroupRecord,
  CommunityMembership,
  PlatformInterestId,
} from '../services/orbiDataService.ts';
import type { CommunitySpaceDefinition, CommunitySpaceSlug } from '../data/orbiCommunity.ts';
import { normalizeText } from './realProfessors.ts';

export const COMMUNITY_GROUPS_STORAGE_KEY = 'orbi_community_groups_v1';
export const COMMUNITY_MEMBERSHIPS_STORAGE_KEY = 'orbi_community_memberships_v1';

const EVENT_SPACE_SLUGS = new Set<CommunitySpaceSlug>([
  'charlas-y-conversatorios',
  'talleres-practicos',
  'seminarios-especializados',
  'mentorias-grupales',
]);

export function inferSpaceKind(spaceSlug: CommunitySpaceSlug): 'permanent-club' | 'scheduled-event' {
  return EVENT_SPACE_SLUGS.has(spaceSlug) ? 'scheduled-event' : 'permanent-club';
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase() || '__local__';
}

/**
 * Lee exclusivamente grupos y actividades reales almacenados en la plataforma.
 * Devuelve [] mientras no existan registros reales (nunca inventa grupos, fechas ni cupos).
 */
export function readCommunityGroups(): CommunityGroupRecord[] {
  try {
    const raw = window.localStorage.getItem(COMMUNITY_GROUPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as CommunityGroupRecord[]) : [];
  } catch {
    return [];
  }
}

export function readAllMemberships(): CommunityMembership[] {
  try {
    const raw = window.localStorage.getItem(COMMUNITY_MEMBERSHIPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as CommunityMembership[]) : [];
  } catch {
    return [];
  }
}

function writeAllMemberships(items: CommunityMembership[]) {
  try {
    window.localStorage.setItem(COMMUNITY_MEMBERSHIPS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function getUserMemberships(userEmail: string): CommunityMembership[] {
  const key = normalizeEmail(userEmail);
  return readAllMemberships().filter((m) => normalizeEmail(m.userEmail) === key);
}

export function getOccupiedSpots(
  groupId: string,
  memberships?: CommunityMembership[],
): number {
  const source = memberships ?? readAllMemberships();
  return source.filter((m) => m.groupId === groupId && m.status === 'joined').length;
}

export function getRemainingSpots(
  group: CommunityGroupRecord,
  memberships?: CommunityMembership[],
): number | null {
  if (typeof group.maxSpots !== 'number' || group.maxSpots <= 0) return null;
  const occupied = getOccupiedSpots(group.id, memberships);
  return Math.max(0, group.maxSpots - occupied);
}

/** Calcula el estado real de disponibilidad de una actividad */
export function getAvailabilityStatus(
  group: CommunityGroupRecord,
  memberships?: CommunityMembership[],
): CommunityAvailabilityStatus {
  if (group.status === 'Próximamente') return 'Próximamente';
  if (group.status === 'Cerrado') return 'Inscripciones cerradas';
  const remaining = getRemainingSpots(group, memberships);
  if (remaining !== null && remaining <= 0) return 'Cupos agotados';
  return 'Inscripciones abiertas';
}

export function getJoinActionLabel(
  group: CommunityGroupRecord,
  availability: CommunityAvailabilityStatus,
): string {
  if (availability === 'Próximamente') return 'Consultar disponibilidad';
  if (availability === 'Inscripciones cerradas') return 'Inscripciones cerradas';
  if (availability === 'Cupos agotados') return 'Cupos agotados';
  if (group.requiresApproval) return 'Solicitar ingreso';
  return group.kind === 'scheduled-event' ? 'Inscribirse' : 'Unirse';
}

export interface JoinGroupResult {
  ok: boolean;
  error?: string;
  membership?: CommunityMembership;
}

export function joinCommunityGroup(
  group: CommunityGroupRecord,
  userEmail: string,
): JoinGroupResult {
  const all = readAllMemberships();
  const availability = getAvailabilityStatus(group, all);

  if (availability === 'Próximamente') {
    return { ok: false, error: 'Esta actividad aún no ha abierto inscripciones.' };
  }
  if (availability === 'Inscripciones cerradas') {
    return { ok: false, error: 'Las inscripciones para esta actividad están cerradas.' };
  }
  if (availability === 'Cupos agotados') {
    return { ok: false, error: 'Los cupos de esta actividad están agotados.' };
  }

  const key = normalizeEmail(userEmail);
  const existing = all.find(
    (m) => m.groupId === group.id && normalizeEmail(m.userEmail) === key,
  );
  if (existing && (existing.status === 'joined' || existing.status === 'pending')) {
    return { ok: true, membership: existing };
  }

  const now = new Date().toISOString();
  const nextStatus = group.requiresApproval ? 'pending' : 'joined';
  const nextMembership: CommunityMembership = {
    groupId: group.id,
    userEmail: key,
    status: nextStatus,
    requestedAt: now,
    confirmedAt: nextStatus === 'joined' ? now : undefined,
  };

  const filtered = all.filter(
    (m) => !(m.groupId === group.id && normalizeEmail(m.userEmail) === key),
  );
  writeAllMemberships([nextMembership, ...filtered]);
  return { ok: true, membership: nextMembership };
}

export function leaveCommunityGroup(groupId: string, userEmail: string): void {
  const key = normalizeEmail(userEmail);
  const next = readAllMemberships().filter(
    (m) => !(m.groupId === groupId && normalizeEmail(m.userEmail) === key),
  );
  writeAllMemberships(next);
}

export function formatMeetingDate(isoDate?: string, startTime?: string): string {
  if (!isoDate) return startTime ? `${startTime}` : '';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return startTime ? `${isoDate} · ${startTime}` : isoDate;
  try {
    const label = new Intl.DateTimeFormat('es-CO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date(y, m - 1, d));
    const capitalized = label.charAt(0).toUpperCase() + label.slice(1);
    return startTime ? `${capitalized} · ${startTime}` : capitalized;
  } catch {
    return startTime ? `${isoDate} · ${startTime}` : isoDate;
  }
}

export function matchesInterestsText(text: string, interests: string[]): boolean {
  if (!interests.length) return false;
  const hay = normalizeText(text);
  return interests.some((raw) => {
    const clean = normalizeText(raw).replace(/^derecho\s+/i, '').trim();
    return clean.length >= 3 && hay.includes(clean);
  });
}

export function sortCommunitySpacesByInterests(
  spaces: CommunitySpaceDefinition[],
  interests: string[],
  platformInterests: PlatformInterestId[] = [],
): CommunitySpaceDefinition[] {
  const wantsClubs = platformInterests.includes('join-clubs');
  const wantsEvents = platformInterests.includes('attend-events');

  return [...spaces].sort((a, b) => {
    const aText = [a.title, a.description, a.filterOptions.map((o) => o.label).join(' ')].join(' ');
    const bText = [b.title, b.description, b.filterOptions.map((o) => o.label).join(' ')].join(' ');

    let aScore = matchesInterestsText(aText, interests) ? 2 : 0;
    let bScore = matchesInterestsText(bText, interests) ? 2 : 0;

    if (wantsEvents && inferSpaceKind(a.slug) === 'scheduled-event') aScore += 1;
    if (wantsEvents && inferSpaceKind(b.slug) === 'scheduled-event') bScore += 1;
    if (wantsClubs && inferSpaceKind(a.slug) === 'permanent-club') aScore += 1;
    if (wantsClubs && inferSpaceKind(b.slug) === 'permanent-club') bScore += 1;

    return bScore - aScore;
  });
}

export function resolveHomeSectionOrder(
  platformInterests: PlatformInterestId[],
): Array<'professors' | 'community' | 'services'> {
  if (!platformInterests.length) {
    return ['professors', 'community', 'services'];
  }

  let learningScore = 0;
  let communityScore = 0;
  let servicesScore = 0;

  for (const item of platformInterests) {
    if (item === 'learn-professors') learningScore += 2;
    if (item === 'join-clubs' || item === 'attend-events' || item === 'connect-community') {
      communityScore += item === 'join-clubs' || item === 'attend-events' ? 2 : 1;
    }
    if (item === 'legal-advice') servicesScore += 2;
  }

  // Tie-breaker preserves natural student order: professors -> community -> services
  const entries: Array<{ id: 'professors' | 'community' | 'services'; score: number; order: number }> = [
    { id: 'professors', score: learningScore, order: 0 },
    { id: 'community', score: communityScore, order: 1 },
    { id: 'services', score: servicesScore, order: 2 },
  ];

  entries.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.order - b.order));
  return entries.map((e) => e.id);
}
