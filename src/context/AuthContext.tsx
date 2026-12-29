import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  DocumentRequestDraft,
  LocalAvailabilitySlot,
  LocalClassDraft,
  LocalServiceDraft,
  PlatformInterestId,
  ScheduledClassItem,
  ServiceRequestDraft,
  WorkspaceNotification,
} from '../services/orbiDataService.ts';
import type { UserRole } from '../types/orbi.ts';

export interface WorkspaceUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  isAuthenticated: boolean;
}

export interface ProfileMediaInfo {
  url: string;
  fileName: string;
  mimeType?: string;
  size?: number;
}

export interface ProfileCertificateItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
}

export type NonLawyerProfileTrack = 'student' | 'community';

export interface StudentProfileDraft {
  firstName?: string;
  lastName?: string;
  country?: string;
  timezone?: string;
  profileTrack?: NonLawyerProfileTrack;
  communityGoal?: string;
  university: string;
  semester: string;
  city: string;
  bio: string;
  interests: string[];
  platformInterests: PlatformInterestId[];
  avatarUrl: string;
  avatarFileName: string;
  hasExploredProfessors?: boolean;
}

export interface LawyerProfileDraft {
  firstName?: string;
  lastName?: string;
  country?: string;
  timezone?: string;
  headline: string;
  bio: string;
  specialties: string[];
  experienceYears: string;
  education: string;
  professionalCardNumber: string;
  languages: string;
  hourlyRateLabel: string;
  hourlyRateCop?: number;
  classDurationMinutes?: number;
  certificates?: ProfileCertificateItem[];
  isVerified?: boolean;
  avatarUrl: string;
  avatarFileName: string;
  introVideoUrl: string;
  introVideoLink?: string;
  introVideoFileName: string;
  introVideoMime: string;
  introVideoSize: number;
}

export interface WorkspacePreferences {
  emailNotifications: boolean;
  sessionReminders: boolean;
  communityUpdates: boolean;
  defaultModality: 'Virtual sincrónica' | 'Mixta';
}

interface WorkspaceSessionState {
  user: WorkspaceUser;
  studentProfile: StudentProfileDraft;
  lawyerProfile: LawyerProfileDraft;
  preferences: WorkspacePreferences;
  documentRequests: DocumentRequestDraft[];
  serviceRequests: ServiceRequestDraft[];
  notifications: WorkspaceNotification[];
  scheduledClasses: ScheduledClassItem[];
  lawyerClasses: LocalClassDraft[];
  lawyerServices: LocalServiceDraft[];
  lawyerAvailability: LocalAvailabilitySlot[];
}

interface SavedAccountSnapshot {
  fullName: string;
  role?: UserRole;
  studentProfile: StudentProfileDraft;
  lawyerProfile: LawyerProfileDraft;
  preferences: WorkspacePreferences;
  documentRequests: DocumentRequestDraft[];
  serviceRequests?: ServiceRequestDraft[];
  notifications?: WorkspaceNotification[];
  scheduledClasses?: ScheduledClassItem[];
  lawyerClasses: LocalClassDraft[];
  lawyerServices: LocalServiceDraft[];
  lawyerAvailability: LocalAvailabilitySlot[];
}

const STORAGE_KEY = 'orbi_workspace_session_v1';
const ACCOUNTS_STORAGE_KEY = 'orbi_account_profiles_v1';
const GUEST_ACCOUNT_KEY = '__guest__';

const DEFAULT_STUDENT_PROFILE: StudentProfileDraft = {
  university: '',
  semester: '',
  city: '',
  bio: '',
  interests: [],
  platformInterests: [],
  avatarUrl: '',
  avatarFileName: '',
  hasExploredProfessors: false,
};

const DEFAULT_LAWYER_PROFILE: LawyerProfileDraft = {
  headline: '',
  bio: '',
  specialties: [],
  experienceYears: '',
  education: '',
  professionalCardNumber: '',
  languages: '',
  hourlyRateLabel: '',
  avatarUrl: '',
  avatarFileName: '',
  introVideoUrl: '',
  introVideoFileName: '',
  introVideoMime: '',
  introVideoSize: 0,
};

const DEFAULT_PREFERENCES: WorkspacePreferences = {
  emailNotifications: true,
  sessionReminders: true,
  communityUpdates: false,
  defaultModality: 'Virtual sincrónica',
};

const DEFAULT_STATE: WorkspaceSessionState = {
  user: {
    id: 'local-guest',
    email: '',
    fullName: '',
    role: 'student',
    isAuthenticated: false,
  },
  studentProfile: DEFAULT_STUDENT_PROFILE,
  lawyerProfile: DEFAULT_LAWYER_PROFILE,
  preferences: DEFAULT_PREFERENCES,
  documentRequests: [],
  serviceRequests: [],
  notifications: [],
  scheduledClasses: [],
  lawyerClasses: [],
  lawyerServices: [],
  lawyerAvailability: [],
};

function normalizeAccountKey(email?: string): string {
  const cleaned = (email ?? '').trim().toLowerCase();
  return cleaned || GUEST_ACCOUNT_KEY;
}

function readAccountStore(): Record<string, SavedAccountSnapshot> {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SavedAccountSnapshot>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeAccountSnapshot(emailKey: string, state: WorkspaceSessionState) {
  try {
    const store = readAccountStore();
    store[emailKey] = {
      fullName: state.user.fullName,
      role: state.user.isAuthenticated ? state.user.role : store[emailKey]?.role,
      studentProfile: state.studentProfile,
      lawyerProfile: state.lawyerProfile,
      preferences: state.preferences,
      documentRequests: state.documentRequests,
      serviceRequests: state.serviceRequests,
      notifications: state.notifications,
      scheduledClasses: state.scheduledClasses,
      lawyerClasses: state.lawyerClasses,
      lawyerServices: state.lawyerServices,
      lawyerAvailability: state.lawyerAvailability,
    };
    window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

function hydrateStateFromSnapshot(
  base: WorkspaceSessionState,
  snap?: Partial<SavedAccountSnapshot>,
): WorkspaceSessionState {
  if (!snap) return base;
  return {
    ...base,
    user: {
      ...base.user,
      fullName: base.user.fullName || snap.fullName || '',
    },
    studentProfile: { ...DEFAULT_STUDENT_PROFILE, ...(snap.studentProfile ?? {}) },
    lawyerProfile: { ...DEFAULT_LAWYER_PROFILE, ...(snap.lawyerProfile ?? {}) },
    preferences: { ...DEFAULT_PREFERENCES, ...(snap.preferences ?? {}) },
    documentRequests: Array.isArray(snap.documentRequests) ? snap.documentRequests : [],
    serviceRequests: Array.isArray(snap.serviceRequests) ? snap.serviceRequests : [],
    notifications: Array.isArray(snap.notifications) ? snap.notifications : [],
    scheduledClasses: Array.isArray(snap.scheduledClasses) ? snap.scheduledClasses : [],
    lawyerClasses: Array.isArray(snap.lawyerClasses) ? snap.lawyerClasses : [],
    lawyerServices: Array.isArray(snap.lawyerServices) ? snap.lawyerServices : [],
    lawyerAvailability: Array.isArray(snap.lawyerAvailability) ? snap.lawyerAvailability : [],
  };
}

function loadInitialState(): WorkspaceSessionState {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ?? window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const store = readAccountStore();
      return hydrateStateFromSnapshot(DEFAULT_STATE, store[GUEST_ACCOUNT_KEY]);
    }
    const parsed = JSON.parse(raw) as Partial<WorkspaceSessionState>;
    const merged: WorkspaceSessionState = {
      ...DEFAULT_STATE,
      ...parsed,
      user: { ...DEFAULT_STATE.user, ...(parsed.user ?? {}) },
      studentProfile: { ...DEFAULT_STUDENT_PROFILE, ...(parsed.studentProfile ?? {}) },
      lawyerProfile: { ...DEFAULT_LAWYER_PROFILE, ...(parsed.lawyerProfile ?? {}) },
      preferences: { ...DEFAULT_PREFERENCES, ...(parsed.preferences ?? {}) },
      documentRequests: Array.isArray(parsed.documentRequests) ? parsed.documentRequests : [],
      serviceRequests: Array.isArray(parsed.serviceRequests) ? parsed.serviceRequests : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      scheduledClasses: Array.isArray(parsed.scheduledClasses) ? parsed.scheduledClasses : [],
      lawyerClasses: Array.isArray(parsed.lawyerClasses) ? parsed.lawyerClasses : [],
      lawyerServices: Array.isArray(parsed.lawyerServices) ? parsed.lawyerServices : [],
      lawyerAvailability: Array.isArray(parsed.lawyerAvailability) ? parsed.lawyerAvailability : [],
    };
    return merged;
  } catch {
    return DEFAULT_STATE;
  }
}

interface SignInPayload {
  email: string;
  fullName?: string;
  role: UserRole;
  intent?: 'login' | 'register';
}

interface AuthContextValue {
  user: WorkspaceUser;
  studentProfile: StudentProfileDraft;
  lawyerProfile: LawyerProfileDraft;
  preferences: WorkspacePreferences;
  documentRequests: DocumentRequestDraft[];
  serviceRequests: ServiceRequestDraft[];
  notifications: WorkspaceNotification[];
  scheduledClasses: ScheduledClassItem[];
  unreadMessagesCount: number;
  lawyerClasses: LocalClassDraft[];
  lawyerServices: LocalServiceDraft[];
  lawyerAvailability: LocalAvailabilitySlot[];
  signInLocal: (payload: SignInPayload) => UserRole;
  signOutLocal: () => void;
  updateDisplayName: (fullName: string) => void;
  updateStudentProfile: (patch: Partial<StudentProfileDraft>) => void;
  updateLawyerProfile: (patch: Partial<LawyerProfileDraft>) => void;
  updatePreferences: (patch: Partial<WorkspacePreferences>) => void;
  addDocumentRequest: (draft: Omit<DocumentRequestDraft, 'id' | 'createdAt' | 'status'>) => DocumentRequestDraft;
  removeDocumentRequest: (id: string) => void;
  addServiceRequest: (draft: Omit<ServiceRequestDraft, 'id' | 'createdAt' | 'status'>) => ServiceRequestDraft;
  removeServiceRequest: (id: string) => void;
  bookClass: (item: Omit<ScheduledClassItem, 'id' | 'status'>) => ScheduledClassItem;
  cancelScheduledClass: (id: string) => void;
  addNotification: (item: Omit<WorkspaceNotification, 'id' | 'isRead' | 'createdAt'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addLawyerClass: (draft: Omit<LocalClassDraft, 'id'>) => void;
  removeLawyerClass: (id: string) => void;
  addLawyerService: (draft: Omit<LocalServiceDraft, 'id'>) => void;
  removeLawyerService: (id: string) => void;
  addAvailabilitySlot: (slot: Omit<LocalAvailabilitySlot, 'id'>) => void;
  removeAvailabilitySlot: (id: string) => void;
  toggleAvailabilityBlocked: (id: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WorkspaceSessionState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      const key = state.user.isAuthenticated
        ? normalizeAccountKey(state.user.email)
        : GUEST_ACCOUNT_KEY;
      writeAccountSnapshot(key, state);
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const signInLocal = useCallback((payload: SignInPayload): UserRole => {
    const normalizedEmail = payload.email.trim();
    const accountKey = normalizeAccountKey(normalizedEmail);
    const store = readAccountStore();
    const saved = store[accountKey];
    const resolvedRole: UserRole =
      payload.intent === 'login' && saved?.role ? saved.role : payload.role;

    setState((prev) => {
      const prevKey = prev.user.isAuthenticated
        ? normalizeAccountKey(prev.user.email)
        : GUEST_ACCOUNT_KEY;
      writeAccountSnapshot(prevKey, prev);

      const nextUser: WorkspaceUser = {
        id: `local-${Date.now()}`,
        email: normalizedEmail,
        fullName: (payload.fullName ?? '').trim() || saved?.fullName || '',
        role: resolvedRole,
        isAuthenticated: true,
      };

      if (saved) {
        return hydrateStateFromSnapshot({ ...DEFAULT_STATE, user: nextUser }, saved);
      }

      // Preserve any draft profile prepared before first sign-in for the matching role only
      return {
        ...DEFAULT_STATE,
        user: nextUser,
        studentProfile: resolvedRole === 'student' ? prev.studentProfile : DEFAULT_STUDENT_PROFILE,
        lawyerProfile: resolvedRole === 'lawyer' ? prev.lawyerProfile : DEFAULT_LAWYER_PROFILE,
        preferences: prev.preferences,
        documentRequests: prev.documentRequests,
      };
    });

    return resolvedRole;
  }, []);

  const signOutLocal = useCallback(() => {
    setState((prev) => {
      const activeKey = prev.user.isAuthenticated
        ? normalizeAccountKey(prev.user.email)
        : GUEST_ACCOUNT_KEY;
      writeAccountSnapshot(activeKey, prev);

      return {
        ...prev,
        user: DEFAULT_STATE.user,
      };
    });
  }, []);

  const updateDisplayName = useCallback((fullName: string) => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, fullName: fullName.trim() },
    }));
  }, []);

  const updateStudentProfile = useCallback((patch: Partial<StudentProfileDraft>) => {
    setState((prev) => ({
      ...prev,
      studentProfile: { ...prev.studentProfile, ...patch },
    }));
  }, []);

  const updateLawyerProfile = useCallback((patch: Partial<LawyerProfileDraft>) => {
    setState((prev) => ({
      ...prev,
      lawyerProfile: { ...prev.lawyerProfile, ...patch },
    }));
  }, []);

  const updatePreferences = useCallback((patch: Partial<WorkspacePreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const addNotification = useCallback(
    (item: Omit<WorkspaceNotification, 'id' | 'isRead' | 'createdAt'>) => {
      setState((prev) => {
        if (item.eventKey && prev.notifications.some((n) => n.eventKey === item.eventKey)) {
          return prev;
        }
        const next: WorkspaceNotification = {
          ...item,
          id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          isRead: false,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          notifications: [next, ...prev.notifications].slice(0, 40),
        };
      });
    },
    [],
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
    }));
  }, []);

  const addDocumentRequest = useCallback(
    (draft: Omit<DocumentRequestDraft, 'id' | 'createdAt' | 'status'>): DocumentRequestDraft => {
      const next: DocumentRequestDraft = {
        ...draft,
        id: `doc-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'Registrada en sesión local',
      };
      const ntf: WorkspaceNotification = {
        id: `ntf-doc-${Date.now()}`,
        eventKey: `doc-created-${next.id}`,
        category: 'document',
        title: 'Solicitud documental registrada',
        detail: `${next.title} (${next.documentType}).`,
        linkUrl: '/estudiante/mi-actividad?tab=solicitudes',
        isRead: false,
        createdAt: next.createdAt,
      };
      setState((prev) => ({
        ...prev,
        documentRequests: [next, ...prev.documentRequests],
        notifications: [ntf, ...prev.notifications].slice(0, 40),
      }));
      return next;
    },
    [],
  );

  const removeDocumentRequest = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      documentRequests: prev.documentRequests.filter((item) => item.id !== id),
    }));
  }, []);

  const addServiceRequest = useCallback(
    (draft: Omit<ServiceRequestDraft, 'id' | 'createdAt' | 'status'>): ServiceRequestDraft => {
      const next: ServiceRequestDraft = {
        ...draft,
        id: `srvreq-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'Registrada',
      };
      const ntf: WorkspaceNotification = {
        id: `ntf-srv-${Date.now()}`,
        eventKey: `srv-created-${next.id}`,
        category: 'service',
        title: 'Solicitud de servicio registrada',
        detail: `${next.categoryTitle}: ${next.title}.`,
        linkUrl: '/estudiante/mi-actividad?tab=solicitudes',
        isRead: false,
        createdAt: next.createdAt,
      };
      setState((prev) => ({
        ...prev,
        serviceRequests: [next, ...prev.serviceRequests],
        notifications: [ntf, ...prev.notifications].slice(0, 40),
      }));
      return next;
    },
    [],
  );

  const removeServiceRequest = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      serviceRequests: prev.serviceRequests.filter((item) => item.id !== id),
    }));
  }, []);

  const bookClass = useCallback(
    (item: Omit<ScheduledClassItem, 'id' | 'status'>): ScheduledClassItem => {
      const next: ScheduledClassItem = {
        ...item,
        id: `book-${Date.now()}`,
        status: 'Confirmada',
      };
      const ntf: WorkspaceNotification = {
        id: `ntf-cls-${Date.now()}`,
        eventKey: `class-booked-${next.id}`,
        category: 'class',
        title: 'Clase confirmada',
        detail: `${next.title} con ${next.professorName} (${next.date} · ${next.startTime}).`,
        linkUrl: '/estudiante/mi-actividad?tab=clases',
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        scheduledClasses: [next, ...prev.scheduledClasses],
        notifications: [ntf, ...prev.notifications].slice(0, 40),
      }));
      return next;
    },
    [],
  );

  const cancelScheduledClass = useCallback((id: string) => {
    setState((prev) => {
      const target = prev.scheduledClasses.find((c) => c.id === id);
      if (!target) return prev;
      const ntf: WorkspaceNotification = {
        id: `ntf-cancel-${Date.now()}`,
        eventKey: `class-cancelled-${id}`,
        category: 'class',
        title: 'Reserva cancelada',
        detail: `Cancelaste tu clase «${target.title}» (${target.date} · ${target.startTime}).`,
        linkUrl: '/estudiante/mi-actividad?tab=clases',
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        scheduledClasses: prev.scheduledClasses.map((c) =>
          c.id === id ? { ...c, status: 'Cancelada' } : c,
        ),
        notifications: [ntf, ...prev.notifications].slice(0, 40),
      };
    });
  }, []);

  const addLawyerClass = useCallback((draft: Omit<LocalClassDraft, 'id'>) => {
    setState((prev) => ({
      ...prev,
      lawyerClasses: [{ ...draft, id: `cls-${Date.now()}` }, ...prev.lawyerClasses],
    }));
  }, []);

  const removeLawyerClass = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      lawyerClasses: prev.lawyerClasses.filter((item) => item.id !== id),
    }));
  }, []);

  const addLawyerService = useCallback((draft: Omit<LocalServiceDraft, 'id'>) => {
    setState((prev) => ({
      ...prev,
      lawyerServices: [{ ...draft, id: `srv-${Date.now()}` }, ...prev.lawyerServices],
    }));
  }, []);

  const removeLawyerService = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      lawyerServices: prev.lawyerServices.filter((item) => item.id !== id),
    }));
  }, []);

  const addAvailabilitySlot = useCallback((slot: Omit<LocalAvailabilitySlot, 'id'>) => {
    setState((prev) => ({
      ...prev,
      lawyerAvailability: [...prev.lawyerAvailability, { ...slot, id: `slot-${Date.now()}` }],
    }));
  }, []);

  const removeAvailabilitySlot = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      lawyerAvailability: prev.lawyerAvailability.filter((item) => item.id !== id),
    }));
  }, []);

  const toggleAvailabilityBlocked = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      lawyerAvailability: prev.lawyerAvailability.map((item) =>
        item.id === id ? { ...item, isBlocked: !item.isBlocked } : item,
      ),
    }));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        studentProfile: state.studentProfile,
        lawyerProfile: state.lawyerProfile,
        preferences: state.preferences,
        documentRequests: state.documentRequests,
        serviceRequests: state.serviceRequests,
        notifications: state.notifications,
        scheduledClasses: state.scheduledClasses,
        unreadMessagesCount: 0,
        lawyerClasses: state.lawyerClasses,
        lawyerServices: state.lawyerServices,
        lawyerAvailability: state.lawyerAvailability,
        signInLocal,
        signOutLocal,
        updateDisplayName,
        updateStudentProfile,
        updateLawyerProfile,
        updatePreferences,
        addDocumentRequest,
        removeDocumentRequest,
        addServiceRequest,
        removeServiceRequest,
        bookClass,
        cancelScheduledClass,
        addNotification,
        markNotificationRead,
        markAllNotificationsRead,
        addLawyerClass,
        removeLawyerClass,
        addLawyerService,
        removeLawyerService,
        addAvailabilitySlot,
        removeAvailabilitySlot,
        toggleAvailabilityBlocked,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
