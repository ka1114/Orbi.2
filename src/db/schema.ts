import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export interface TemplateField {
  key: string;
  label: string;
  placeholder: string;
  type: 'text' | 'textarea' | 'date';
  required: boolean;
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

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  fullName: text('full_name').notNull(),
  role: text('role').notNull(), // 'student' | 'lawyer'
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const studentProfiles = pgTable('student_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  university: text('university').default(''),
  semester: integer('semester').default(1),
  bio: text('bio').default(''),
  interests: jsonb('interests').$type<string[]>().default([]).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const lawyerProfiles = pgTable('lawyer_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  slug: text('slug').notNull().unique(),
  headline: text('headline').notNull(),
  bio: text('bio').notNull(),
  specialties: jsonb('specialties').$type<string[]>().default([]).notNull(),
  experienceYears: integer('experience_years').default(1).notNull(),
  education: text('education').default('').notNull(),
  languages: jsonb('languages').$type<string[]>().default(['Español']).notNull(),
  professionalCardNumber: text('professional_card_number').default(''),
  verificationStatus: text('verification_status').default('pending_review').notNull(),
  hourlyRateCop: integer('hourly_rate_cop').default(120000).notNull(),
  isPublic: boolean('is_public').default(true).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const courses = pgTable('courses', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  area: text('area').notNull(),
  level: text('level').notNull(),
  durationLabel: text('duration_label').notNull(),
  priceCop: integer('price_cop').default(0).notNull(),
  coverUrl: text('cover_url'),
  instructorId: integer('instructor_id').references(() => users.id, { onDelete: 'set null' }),
  instructorName: text('instructor_name').notNull(),
  syllabus: jsonb('syllabus').$type<string[]>().default([]).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const courseModules = pgTable('course_modules', {
  id: serial('id').primaryKey(),
  courseId: integer('course_id')
    .references(() => courses.id, { onDelete: 'cascade' })
    .notNull(),
  orderIndex: integer('order_index').notNull(),
  title: text('title').notNull(),
  description: text('description').default(''),
});

export const lessons = pgTable('lessons', {
  id: serial('id').primaryKey(),
  moduleId: integer('module_id')
    .references(() => courseModules.id, { onDelete: 'cascade' })
    .notNull(),
  orderIndex: integer('order_index').notNull(),
  title: text('title').notNull(),
  durationMinutes: integer('duration_minutes').default(25).notNull(),
  contentMarkdown: text('content_markdown').notNull(),
  resourceTitle: text('resource_title'),
  resourceSummary: text('resource_summary'),
});

export const enrollments = pgTable(
  'enrollments',
  {
    id: serial('id').primaryKey(),
    studentId: integer('student_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    courseId: integer('course_id')
      .references(() => courses.id, { onDelete: 'cascade' })
      .notNull(),
    completedLessonIds: jsonb('completed_lesson_ids').$type<number[]>().default([]).notNull(),
    lastLessonId: integer('last_lesson_id'),
    enrolledAt: timestamp('enrolled_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('enrollments_student_course_idx').on(table.studentId, table.courseId)],
);

export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  lawyerId: integer('lawyer_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  category: text('category').notNull(), // 'Clase particular' | 'Asesoría jurídica' | 'Mentoría profesional' | 'Elaboración de documento'
  specialty: text('specialty').notNull(),
  description: text('description').notNull(),
  durationMinutes: integer('duration_minutes').default(60).notNull(),
  priceCop: integer('price_cop').notNull(),
  modality: text('modality').default('Virtual (Classroom ORBI)').notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const availabilitySlots = pgTable('availability_slots', {
  id: serial('id').primaryKey(),
  lawyerId: integer('lawyer_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  dayOfWeek: integer('day_of_week').notNull(), // 0 (Dom) - 6 (Sáb)
  specificDate: text('specific_date'), // YYYY-MM-DD when blocking or overriding a specific day
  startTime: text('start_time').notNull(), // HH:mm
  endTime: text('end_time').notNull(), // HH:mm
  isBlocked: boolean('is_blocked').default(false).notNull(),
});

export const bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  studentId: integer('student_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  lawyerId: integer('lawyer_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  serviceId: integer('service_id').references(() => services.id, { onDelete: 'set null' }),
  serviceTitle: text('service_title').notNull(),
  scheduledDate: text('scheduled_date').notNull(), // YYYY-MM-DD
  scheduledTime: text('scheduled_time').notNull(), // HH:mm
  durationMinutes: integer('duration_minutes').default(60).notNull(),
  priceCop: integer('price_cop').notNull(),
  status: text('status').default('confirmed').notNull(), // 'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes: text('notes').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const classroomSessions = pgTable('classroom_sessions', {
  id: serial('id').primaryKey(),
  sessionCode: text('session_code').notNull().unique(),
  bookingId: integer('booking_id')
    .references(() => bookings.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  studentId: integer('student_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  lawyerId: integer('lawyer_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  status: text('status').default('scheduled').notNull(), // 'scheduled' | 'active' | 'ended'
  whiteboardState: jsonb('whiteboard_state').$type<WhiteboardStroke[]>().default([]).notNull(),
  sessionSummary: text('session_summary').default(''),
  startedAt: timestamp('started_at'),
  endedAt: timestamp('ended_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const classroomMessages = pgTable('classroom_messages', {
  id: serial('id').primaryKey(),
  sessionId: integer('session_id')
    .references(() => classroomSessions.id, { onDelete: 'cascade' })
    .notNull(),
  senderId: integer('sender_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  senderName: text('sender_name').notNull(),
  senderRole: text('sender_role').notNull(),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const classroomDocuments = pgTable('classroom_documents', {
  id: serial('id').primaryKey(),
  sessionId: integer('session_id')
    .references(() => classroomSessions.id, { onDelete: 'cascade' })
    .notNull(),
  uploaderId: integer('uploader_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  uploaderName: text('uploader_name').notNull(),
  fileName: text('file_name').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  contentBase64: text('content_base64').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const legalDocumentTemplates = pgTable('legal_document_templates', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  docType: text('doc_type').notNull(),
  description: text('description').notNull(),
  reviewedBy: text('reviewed_by').notNull(),
  updatedLabel: text('updated_label').notNull(),
  fieldsSchema: jsonb('fields_schema').$type<TemplateField[]>().notNull(),
  templateBody: text('template_body').notNull(),
  disclaimer: text('disclaimer').notNull(),
});

export const savedLegalDocuments = pgTable('saved_legal_documents', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  templateId: integer('template_id').references(() => legalDocumentTemplates.id, {
    onDelete: 'set null',
  }),
  title: text('title').notNull(),
  category: text('category').notNull(),
  formValues: jsonb('form_values').$type<Record<string, string>>().notNull(),
  renderedText: text('rendered_text').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const communityPosts = pgTable('community_posts', {
  id: serial('id').primaryKey(),
  authorId: integer('author_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  authorName: text('author_name').notNull(),
  authorRole: text('author_role').notNull(),
  category: text('category').notNull(),
  postType: text('post_type').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  upvotesCount: integer('upvotes_count').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const communityComments = pgTable('community_comments', {
  id: serial('id').primaryKey(),
  postId: integer('post_id')
    .references(() => communityPosts.id, { onDelete: 'cascade' })
    .notNull(),
  authorId: integer('author_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  authorName: text('author_name').notNull(),
  authorRole: text('author_role').notNull(),
  body: text('body').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const communityReactions = pgTable(
  'community_reactions',
  {
    id: serial('id').primaryKey(),
    postId: integer('post_id')
      .references(() => communityPosts.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
  },
  (table) => [uniqueIndex('community_reactions_post_user_idx').on(table.postId, table.userId)],
);

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  linkUrl: text('link_url'),
  isRead: boolean('is_read').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
