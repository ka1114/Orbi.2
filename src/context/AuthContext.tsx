import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  DocumentRequestDraft,
  LocalAvailabilitySlot,
  LocalClassDraft,
  LocalServiceDraft,
  ScheduledClassItem,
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

export interface StudentProfileDraft {
  university: string;
  semester: string;
  city: string;
  bio: string;
  interests: string[];
  avatarUrl: string;
  avatarFileName: string;
}

export interface LawyerProfileDraft {
  headline: string;
  bio: string;
  specialties: string[];
  experienceYears: string;
  education: string;
  professionalCardNumber: string;
  languages: string;
  hourlyRateLabel: string;
  avatarUrl: string;
  avatarFileName: string;
  introVideoUrl: string;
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
  avatarUrl: '',
  avatarFileName: '',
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
  scheduledClasses: ScheduledClassItem[];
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

  const addDocumentRequest = useCallback(
    (draft: Omit<DocumentRequestDraft, 'id' | 'createdAt' | 'status'>): DocumentRequestDraft => {
      const next: DocumentRequestDraft = {
        ...draft,
        id: `doc-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'Registrada en sesión local',
      };
      setState((prev) => ({
        ...prev,
        documentRequests: [next, ...prev.documentRequests],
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
        scheduledClasses: state.scheduledClasses,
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
