export type UserRole = 'student' | 'lawyer';

export interface DbUser {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatarUrl: string | null;
  createdAt: string;
}

export interface StudentProfile {
  id: number;
  userId: number;
  university: string;
  semester: number;
  bio: string;
  interests: string[];
}

export interface LawyerProfile {
  id: number;
  userId: number;
  slug: string;
  headline: string;
  bio: string;
  specialties: string[];
  experienceYears: number;
  education: string;
  languages: string[];
  professionalCardNumber: string;
  verificationStatus: string;
  hourlyRateCop: number;
  isPublic: boolean;
}

export interface ServiceItem {
  id: number;
  lawyerId: number;
  title: string;
  category: string;
  specialty: string;
  description: string;
  durationMinutes: number;
  priceCop: number;
  modality: string;
  isActive: boolean;
}

export interface LawyerDirectoryItem extends LawyerProfile {
  fullName: string;
  avatarUrl: string | null;
  services: ServiceItem[];
  availabilityCount: number;
}

export interface CourseItem {
  id: number;
  slug: string;
  title: string;
  description: string;
  area: string;
  level: string;
  durationLabel: string;
  priceCop: number;
  coverUrl: string | null;
  instructorName: string;
  syllabus: string[];
  modulesCount?: number;
  lessonsCount?: number;
  enrollment?: EnrollmentItem | null;
}

export interface LessonItem {
  id: number;
  moduleId: number;
  orderIndex: number;
  title: string;
  durationMinutes: number;
  contentMarkdown: string;
  resourceTitle: string | null;
  resourceSummary: string | null;
}

export interface CourseModuleItem {
  id: number;
  courseId: number;
  orderIndex: number;
  title: string;
  description: string | null;
  lessons: LessonItem[];
}

export interface EnrollmentItem {
  id: number;
  studentId: number;
  courseId: number;
  completedLessonIds: number[];
  lastLessonId: number | null;
  enrolledAt: string;
}

export interface BookingItem {
  id: number;
  studentId: number;
  lawyerId: number;
  serviceId: number | null;
  serviceTitle: string;
  scheduledDate: string;
  scheduledTime: string;
  durationMinutes: number;
  priceCop: number;
  status: string;
  notes: string | null;
  lawyerName?: string;
  lawyerAvatar?: string | null;
  lawyerSlug?: string | null;
  studentName?: string;
  studentEmail?: string;
  sessionCode?: string | null;
  sessionStatus?: string | null;
  sessionSummary?: string | null;
}

export interface AvailabilitySlot {
  id: number;
  lawyerId: number;
  dayOfWeek: number;
  specificDate: string | null;
  startTime: string;
  endTime: string;
  isBlocked: boolean;
}

export interface TemplateField {
  key: string;
  label: string;
  placeholder: string;
  type: 'text' | 'textarea' | 'date';
  required: boolean;
}

export interface LegalTemplateItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  docType: string;
  description: string;
  reviewedBy: string;
  updatedLabel: string;
  fieldsSchema: TemplateField[];
  templateBody: string;
  disclaimer: string;
}

export interface SavedLegalDocumentItem {
  id: number;
  userId: number;
  templateId: number | null;
  title: string;
  category: string;
  formValues: Record<string, string>;
  renderedText: string;
  createdAt: string;
}

export interface CommunityPostItem {
  id: number;
  authorId: number;
  authorName: string;
  authorRole: UserRole;
  category: string;
  postType: string;
  title: string;
  body: string;
  upvotesCount: number;
  commentsCount?: number;
  hasUpvoted?: boolean;
  createdAt: string;
}

export interface CommunityCommentItem {
  id: number;
  postId: number;
  authorId: number;
  authorName: string;
  authorRole: UserRole;
  body: string;
  createdAt: string;
}

export interface NotificationItem {
  id: number;
  title: string;
  body: string;
  linkUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface WhiteboardStroke {
  id: string;
  tool: 'pen' | 'eraser' | 'rect' | 'circle' | 'text';
  color: string;
  strokeWidth: number;
  points?: number[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  radius?: number;
  text?: string;
  authorName?: string;
}

export interface ClassroomMessageItem {
  id: number;
  sessionId: number;
  senderId: number;
  senderName: string;
  senderRole: string;
  content: string;
  createdAt: string;
}

export interface ClassroomDocumentItem {
  id: number;
  sessionId: number;
  uploaderId: number;
  uploaderName: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}
