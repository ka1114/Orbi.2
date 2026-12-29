import {
  COMMUNITY_SPACES,
  getCommunitySpaceBySlug,
  type CommunitySpaceDefinition,
  type CommunitySpaceSlug,
} from '../data/orbiCommunity.ts';
import {
  ORBI_COMMUNITY_FORMATS,
  ORBI_DOCUMENT_TYPES,
  ORBI_HOW_IT_WORKS_STEPS,
  ORBI_LEGAL_SERVICE_CATEGORIES,
  ORBI_PILLARS,
  type CommunityFormat,
  type DocumentTypeOption,
  type LegalServiceCategory,
  type OrbiPillar,
} from '../data/orbiInstitutional.ts';

/**
 * Capa de servicios de ORBI preparada para futura integración con Supabase.
 * Actualmente opera de forma autónoma sin requerir base de datos ni mostrar
 * perfiles, reseñas, clases o estadísticas ficticias.
 */

export interface DirectoryFilters {
  area?: string;
  query?: string;
  modality?: string;
}

export interface DirectoryResult {
  lawyers: never[];
  courses: never[];
  isReady: boolean;
  emptyMessage: string;
}

export interface DocumentRequestDraft {
  id: string;
  documentType: string;
  area: string;
  title: string;
  summary: string;
  contactEmail: string;
  urgency: 'Normal' | 'Prioritaria';
  createdAt: string;
  status: 'Registrada en sesión local';
}

export interface LocalClassDraft {
  id: string;
  title: string;
  area: string;
  modality: 'Individual' | 'Grupal';
  durationMinutes: number;
  description: string;
}

export interface LocalServiceDraft {
  id: string;
  title: string;
  category: string;
  specialty: string;
  modality: 'Virtual' | 'Documento escrito';
  description: string;
}

export interface LocalAvailabilitySlot {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  isBlocked: boolean;
}

export type ScheduledClassStatus = 'Programada' | 'Confirmada' | 'Completada' | 'Cancelada';

export interface ScheduledClassItem {
  id: string;
  title: string;
  area: string;
  /** Formato ISO local: YYYY-MM-DD */
  date: string;
  /** Formato 24h: HH:mm */
  startTime: string;
  durationMinutes?: number;
  professorName: string;
  status: ScheduledClassStatus;
  modality?: 'Virtual' | 'Mixta';
  classroomId?: string;
  notes?: string;
}

export interface CommunityActivityRecord {
  id: string;
  spaceSlug: CommunitySpaceSlug;
  title: string;
  summary: string;
  categoryTag?: string;
  area?: string;
  materialType?: string;
  modality?: string;
  dateLabel?: string;
  scheduleLabel?: string;
  sessionsCount?: number;
  mentorName?: string;
  membersCount?: number;
  participantsCount?: number;
  status?: 'Abierto' | 'Programado' | 'En curso' | 'Finalizado';
}

export type PlatformInterestId =
  | 'learn-professors'
  | 'join-clubs'
  | 'attend-events'
  | 'legal-advice'
  | 'connect-community';

export interface PlatformInterestOption {
  id: PlatformInterestId;
  label: string;
  description: string;
  homeGroup: 'learning' | 'community' | 'services';
}

export const PLATFORM_INTEREST_OPTIONS: PlatformInterestOption[] = [
  {
    id: 'learn-professors',
    label: 'Aprender con profesores de Derecho',
    description: 'Clases particulares, tutorías y preparación académica.',
    homeGroup: 'learning',
  },
  {
    id: 'join-clubs',
    label: 'Participar en clubes y actividades académicas',
    description: 'Clubes de estudio, lectura jurídica y mesas de discusión.',
    homeGroup: 'community',
  },
  {
    id: 'attend-events',
    label: 'Asistir a charlas y seminarios',
    description: 'Talleres prácticos, conversatorios y ciclos temáticos.',
    homeGroup: 'community',
  },
  {
    id: 'legal-advice',
    label: 'Encontrar asesoría jurídica',
    description: 'Orientación legal, revisión y elaboración de documentos.',
    homeGroup: 'services',
  },
  {
    id: 'connect-community',
    label: 'Conectar con otros miembros de la comunidad',
    description: 'Mentorías grupales y espacios colaborativos.',
    homeGroup: 'community',
  },
];

export type CommunityActivityKind = 'permanent-club' | 'scheduled-event';

export type CommunityAvailabilityStatus =
  | 'Inscripciones abiertas'
  | 'Próximamente'
  | 'Inscripciones cerradas'
  | 'Cupos agotados';

export interface CommunityGroupRecord {
  id: string;
  spaceSlug: CommunitySpaceSlug;
  kind: CommunityActivityKind;
  title: string;
  area: string;
  description: string;
  objective?: string;
  audience?: string;
  requirements?: string;
  modality?: 'Virtual' | 'Presencial' | 'Híbrida';
  meetingSchedule: string;
  nextMeetingDate?: string; // ISO YYYY-MM-DD
  nextMeetingTime?: string; // HH:mm
  nextMeetingUrl?: string;
  isFree: boolean;
  priceLabel?: string;
  maxSpots?: number;
  requiresApproval: boolean;
  organizerName?: string;
  status: 'Abierto' | 'Próximamente' | 'Cerrado';
}

export type CommunityMembershipStatus = 'joined' | 'pending' | 'rejected';

export interface CommunityMembership {
  groupId: string;
  userEmail: string;
  status: CommunityMembershipStatus;
  requestedAt: string;
  confirmedAt?: string;
}

export type ServiceRequestStatus = 'Registrada' | 'En revisión' | 'Respondida' | 'Cerrada';

export interface ServiceRequestDraft {
  id: string;
  categoryId: string;
  categoryTitle: string;
  area: string;
  title: string;
  summary: string;
  preferredLawyerName?: string;
  contactEmail: string;
  createdAt: string;
  status: ServiceRequestStatus;
}

export type NotificationCategory =
  | 'class'
  | 'community'
  | 'service'
  | 'document'
  | 'message';

export interface WorkspaceNotification {
  id: string;
  eventKey?: string;
  category: NotificationCategory;
  title: string;
  detail: string;
  linkUrl: string;
  isRead: boolean;
  createdAt: string;
}

export const orbiDataService = {
  getPillars(): OrbiPillar[] {
    return ORBI_PILLARS;
  },

  getLegalServiceCategories(): LegalServiceCategory[] {
    return ORBI_LEGAL_SERVICE_CATEGORIES;
  },

  getDocumentTypes(): DocumentTypeOption[] {
    return ORBI_DOCUMENT_TYPES;
  },

  getCommunityFormats(): CommunityFormat[] {
    return ORBI_COMMUNITY_FORMATS;
  },

  getCommunitySpaceDefinitions(): CommunitySpaceDefinition[] {
    return COMMUNITY_SPACES;
  },

  getCommunitySpaceBySlug(slug: string): CommunitySpaceDefinition | undefined {
    return getCommunitySpaceBySlug(slug);
  },

  /**
   * Futuro endpoint de registros reales por espacio de Comunidad.
   * Devuelve [] mientras no existan actividades reales publicadas.
   */
  getCommunitySpaceItems(_slug: CommunitySpaceSlug): CommunityActivityRecord[] {
    return [];
  },

  getHowItWorksSteps() {
    return ORBI_HOW_IT_WORKS_STEPS;
  },

  /**
   * Futuro endpoint Supabase: SELECT * FROM lawyer_profiles WHERE is_public = true
   * Mientras no existan abogados reales registrados, devuelve un resultado vacío honesto.
   */
  getDirectoryCatalog(_filters?: DirectoryFilters): DirectoryResult {
    return {
      lawyers: [],
      courses: [],
      isReady: false,
      emptyMessage:
        'Estamos preparando nuestro directorio de profesionales. Próximamente podrás encontrar abogados especializados en diferentes áreas del derecho.',
    };
  },

  /**
   * Futuro endpoint Supabase: SELECT * FROM community_spaces
   */
  getCommunitySpaces() {
    return {
      posts: [] as never[],
      spaces: COMMUNITY_SPACES,
      formats: ORBI_COMMUNITY_FORMATS,
      emptyMessage:
        'La comunidad ORBI está en construcción. Selecciona cualquiera de los espacios para conocer su estructura y futuras actividades.',
    };
  },
};
