import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import { and, asc, desc, eq, ne, sql } from 'drizzle-orm';
import { createServer as createViteServer } from 'vite';
import { WebSocketServer, type WebSocket } from 'ws';
import { db } from './src/db/index.ts';
import {
  availabilitySlots,
  bookings,
  classroomDocuments,
  classroomMessages,
  classroomSessions,
  communityComments,
  communityPosts,
  communityReactions,
  courseModules,
  courses,
  enrollments,
  lawyerProfiles,
  legalDocumentTemplates,
  lessons,
  notifications,
  savedLegalDocuments,
  services,
  studentProfiles,
  users,
  type WhiteboardStroke,
} from './src/db/schema.ts';
import { ensureSeeded } from './src/db/seed.ts';
import { adminAuth } from './src/lib/firebase-admin.ts';
import {
  requireDbUser,
  requireFirebaseAuth,
  requireRole,
  type AuthRequest,
} from './src/middleware/auth.ts';

const PORT = 3000;

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

async function resolveOptionalUser(req: express.Request) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const found = await db.select().from(users).where(eq(users.uid, decoded.uid)).limit(1);
    return found[0] ?? null;
  } catch {
    return null;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  const server = http.createServer(app);

  // ============================================================
  // REAL-TIME CLASSROOM WEBSOCKET SERVER (/ws/classroom)
  // ============================================================
  interface ConnectedPeer {
    ws: WebSocket;
    userId: number;
    fullName: string;
    role: string;
    sessionCode: string;
  }

  const rooms = new Map<string, Set<ConnectedPeer>>();
  const wss = new WebSocketServer({ noServer: true });

  function broadcastToRoom(sessionCode: string, payload: unknown, excludeWs?: WebSocket) {
    const peers = rooms.get(sessionCode);
    if (!peers) return;
    const message = JSON.stringify(payload);
    for (const peer of peers) {
      if (peer.ws !== excludeWs && peer.ws.readyState === 1) {
        peer.ws.send(message);
      }
    }
  }

  server.on('upgrade', async (request, socket, head) => {
    try {
      const reqUrl = new URL(request.url ?? '', `http://${request.headers.host}`);
      if (reqUrl.pathname !== '/ws/classroom') {
        return;
      }

      const token = reqUrl.searchParams.get('token') ?? '';
      const sessionCode = reqUrl.searchParams.get('sessionCode') ?? '';
      if (!token || !sessionCode) {
        socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
        socket.destroy();
        return;
      }

      const decoded = await adminAuth.verifyIdToken(token);
      const userRows = await db.select().from(users).where(eq(users.uid, decoded.uid)).limit(1);
      const dbUser = userRows[0];
      if (!dbUser) {
        socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
        socket.destroy();
        return;
      }

      const sessionRows = await db
        .select()
        .from(classroomSessions)
        .where(eq(classroomSessions.sessionCode, sessionCode))
        .limit(1);
      const session = sessionRows[0];
      if (!session || (session.studentId !== dbUser.id && session.lawyerId !== dbUser.id)) {
        socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
        socket.destroy();
        return;
      }

      wss.handleUpgrade(request, socket, head, (ws) => {
        const peer: ConnectedPeer = {
          ws,
          userId: dbUser.id,
          fullName: dbUser.fullName,
          role: dbUser.role,
          sessionCode,
        };
        if (!rooms.has(sessionCode)) {
          rooms.set(sessionCode, new Set());
        }
        const roomPeers = rooms.get(sessionCode)!;
        roomPeers.add(peer);

        // Send current presence list to newcomer
        const activeList = Array.from(roomPeers).map((p) => ({
          userId: p.userId,
          fullName: p.fullName,
          role: p.role,
        }));
        ws.send(JSON.stringify({ type: 'presence:state', peers: activeList }));

        broadcastToRoom(
          sessionCode,
          {
            type: 'presence:joined',
            peer: { userId: peer.userId, fullName: peer.fullName, role: peer.role },
          },
          ws,
        );

        ws.on('message', async (raw) => {
          try {
            const msg = JSON.parse(raw.toString()) as { type: string; [key: string]: unknown };
            if (!msg || typeof msg.type !== 'string') return;

            if (msg.type === 'chat:send' && typeof msg.content === 'string') {
              const content = msg.content.trim().slice(0, 2000);
              if (!content) return;
              const [saved] = await db
                .insert(classroomMessages)
                .values({
                  sessionId: session.id,
                  senderId: dbUser.id,
                  senderName: dbUser.fullName,
                  senderRole: dbUser.role,
                  content,
                })
                .returning();
              broadcastToRoom(sessionCode, { type: 'chat:message', message: saved });
              return;
            }

            if (msg.type === 'whiteboard:stroke' && msg.stroke) {
              const stroke = msg.stroke as WhiteboardStroke;
              const current = await db
                .select({ whiteboardState: classroomSessions.whiteboardState })
                .from(classroomSessions)
                .where(eq(classroomSessions.id, session.id))
                .limit(1);
              const strokes = Array.isArray(current[0]?.whiteboardState)
                ? [...current[0].whiteboardState]
                : [];
              if (!strokes.some((s) => s.id === stroke.id)) {
                strokes.push(stroke);
                await db
                  .update(classroomSessions)
                  .set({ whiteboardState: strokes })
                  .where(eq(classroomSessions.id, session.id));
              }
              broadcastToRoom(sessionCode, { type: 'whiteboard:stroke', stroke }, ws);
              return;
            }

            if (msg.type === 'whiteboard:clear') {
              await db
                .update(classroomSessions)
                .set({ whiteboardState: [] })
                .where(eq(classroomSessions.id, session.id));
              broadcastToRoom(sessionCode, { type: 'whiteboard:clear' }, ws);
              return;
            }

            if (
              msg.type === 'webrtc:offer' ||
              msg.type === 'webrtc:answer' ||
              msg.type === 'webrtc:ice-candidate' ||
              msg.type === 'webrtc:media-state' ||
              msg.type === 'webrtc:ready'
            ) {
              broadcastToRoom(
                sessionCode,
                {
                  ...msg,
                  fromUserId: dbUser.id,
                  fromName: dbUser.fullName,
                  fromRole: dbUser.role,
                },
                ws,
              );
            }
          } catch (err) {
            console.error('WebSocket message error:', err);
          }
        });

        ws.on('close', () => {
          roomPeers.delete(peer);
          if (roomPeers.size === 0) {
            rooms.delete(sessionCode);
          } else {
            broadcastToRoom(sessionCode, {
              type: 'presence:left',
              userId: peer.userId,
              fullName: peer.fullName,
            });
          }
        });
      });
    } catch (err) {
      console.error('WebSocket upgrade error:', err);
      socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
      socket.destroy();
    }
  });

  // ============================================================
  // AUTH & PROFILE ROUTES
  // ============================================================
  app.get('/api/auth/me', requireFirebaseAuth, async (req: AuthRequest, res) => {
    try {
      await ensureSeeded();
      const uid = req.firebaseUser!.uid;
      const found = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
      if (!found[0]) {
        res.json({
          registered: false,
          firebase: {
            uid,
            email: req.firebaseUser!.email ?? '',
            name: req.firebaseUser!.name ?? '',
            picture: req.firebaseUser!.picture ?? '',
          },
        });
        return;
      }

      const dbUser = found[0];
      let studentProfile = null;
      let lawyerProfile = null;

      if (dbUser.role === 'student') {
        const rows = await db
          .select()
          .from(studentProfiles)
          .where(eq(studentProfiles.userId, dbUser.id))
          .limit(1);
        studentProfile = rows[0] ?? null;
      } else if (dbUser.role === 'lawyer') {
        const rows = await db
          .select()
          .from(lawyerProfiles)
          .where(eq(lawyerProfiles.userId, dbUser.id))
          .limit(1);
        lawyerProfile = rows[0] ?? null;
      }

      res.json({
        registered: true,
        user: dbUser,
        studentProfile,
        lawyerProfile,
      });
    } catch (error) {
      console.error('GET /api/auth/me failed:', error);
      res.status(500).json({ error: 'No fue posible consultar tu sesión.' });
    }
  });

  app.post('/api/auth/register', requireFirebaseAuth, async (req: AuthRequest, res) => {
    try {
      await ensureSeeded();
      const uid = req.firebaseUser!.uid;
      const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
      if (existing[0]) {
        res.status(409).json({
          error: 'Tu cuenta ya está registrada. El rol asignado no puede modificarse desde el navegador.',
        });
        return;
      }

      const body = req.body as {
        role?: string;
        fullName?: string;
        university?: string;
        semester?: number;
        headline?: string;
        bio?: string;
        specialties?: string[];
        experienceYears?: number;
        education?: string;
        professionalCardNumber?: string;
        hourlyRateCop?: number;
      };

      if (body.role !== 'student' && body.role !== 'lawyer') {
        res.status(400).json({ error: 'Selecciona un rol válido: estudiante o abogado.' });
        return;
      }

      const fullName = (body.fullName ?? req.firebaseUser!.name ?? '').trim();
      if (fullName.length < 3) {
        res.status(400).json({ error: 'Ingresa tu nombre completo (mínimo 3 caracteres).' });
        return;
      }

      const email = req.firebaseUser!.email ?? '';
      const avatarUrl = req.firebaseUser!.picture ?? null;

      const [createdUser] = await db
        .insert(users)
        .values({
          uid,
          email,
          fullName,
          role: body.role,
          avatarUrl,
        })
        .returning();

      if (body.role === 'student') {
        const [studentProfile] = await db
          .insert(studentProfiles)
          .values({
            userId: createdUser.id,
            university: (body.university ?? '').trim(),
            semester: Number(body.semester) > 0 ? Math.min(Number(body.semester), 12) : 1,
            bio: (body.bio ?? '').trim(),
            interests: Array.isArray(body.specialties) ? body.specialties.slice(0, 6) : [],
          })
          .returning();

        await db.insert(notifications).values({
          userId: createdUser.id,
          title: 'Bienvenido a ORBI',
          body: 'Tu cuenta de estudiante está activa. Explora cursos, reserva tu primera mentoría o prueba las herramientas jurídicas.',
          linkUrl: '/dashboard/aprender',
        });

        res.status(201).json({ user: createdUser, studentProfile, lawyerProfile: null });
        return;
      }

      const baseSlug = slugify(fullName) || 'abogado';
      const uniqueSlug = `${baseSlug}-${createdUser.id}`;
      const specialties =
        Array.isArray(body.specialties) && body.specialties.length > 0
          ? body.specialties.slice(0, 6)
          : ['Derecho Civil'];

      const [lawyerProfile] = await db
        .insert(lawyerProfiles)
        .values({
          userId: createdUser.id,
          slug: uniqueSlug,
          headline:
            (body.headline ?? '').trim() ||
            `Abogado especialista en ${specialties[0]}`,
          bio:
            (body.bio ?? '').trim() ||
            'Profesional del Derecho en Colombia disponible para mentorías académicas, clases particulares y asesorías jurídicas en ORBI.',
          specialties,
          experienceYears: Math.max(0, Number(body.experienceYears ?? 2)),
          education: (body.education ?? '').trim(),
          languages: ['Español'],
          professionalCardNumber: (body.professionalCardNumber ?? '').trim(),
          verificationStatus: body.professionalCardNumber ? 'pending_review' : 'pending_review',
          hourlyRateCop: Math.max(40000, Number(body.hourlyRateCop ?? 120000)),
          isPublic: true,
        })
        .returning();

      // Default weekday availability
      for (const day of [1, 2, 3, 4, 5]) {
        await db.insert(availabilitySlots).values({
          lawyerId: createdUser.id,
          dayOfWeek: day,
          startTime: '09:00',
          endTime: '17:00',
          isBlocked: false,
        });
      }

      await db.insert(notifications).values({
        userId: createdUser.id,
        title: 'Perfil profesional creado',
        body: 'Publica tus servicios de mentoría o clases en la sección Mis servicios para empezar a recibir reservas.',
        linkUrl: '/lawyer/services',
      });

      res.status(201).json({ user: createdUser, studentProfile: null, lawyerProfile });
    } catch (error) {
      console.error('POST /api/auth/register failed:', error);
      res.status(500).json({ error: 'No fue posible completar el registro.' });
    }
  });

  app.patch('/api/profile', requireFirebaseAuth, requireDbUser, async (req: AuthRequest, res) => {
    try {
      const dbUser = req.dbUser!;
      const body = req.body as Record<string, unknown>;

      // Never allow client to alter role
      const fullName =
        typeof body.fullName === 'string' && body.fullName.trim().length >= 3
          ? body.fullName.trim()
          : dbUser.fullName;

      const [updatedUser] = await db
        .update(users)
        .set({ fullName })
        .where(eq(users.id, dbUser.id))
        .returning();

      if (dbUser.role === 'student') {
        const university = typeof body.university === 'string' ? body.university.trim() : '';
        const semester =
          typeof body.semester === 'number' && body.semester >= 1 && body.semester <= 12
            ? body.semester
            : 1;
        const bio = typeof body.bio === 'string' ? body.bio.trim() : '';
        const interests = Array.isArray(body.interests)
          ? body.interests.filter((i): i is string => typeof i === 'string').slice(0, 8)
          : [];

        const [updatedProfile] = await db
          .insert(studentProfiles)
          .values({
            userId: dbUser.id,
            university,
            semester,
            bio,
            interests,
            updatedAt: new Date(),
          })
          .onConflictDoUpdate({
            target: studentProfiles.userId,
            set: { university, semester, bio, interests, updatedAt: new Date() },
          })
          .returning();

        res.json({ user: updatedUser, studentProfile: updatedProfile });
        return;
      }

      const headline = typeof body.headline === 'string' ? body.headline.trim() : '';
      const bio = typeof body.bio === 'string' ? body.bio.trim() : '';
      const education = typeof body.education === 'string' ? body.education.trim() : '';
      const experienceYears =
        typeof body.experienceYears === 'number' ? Math.max(0, body.experienceYears) : 1;
      const hourlyRateCop =
        typeof body.hourlyRateCop === 'number' ? Math.max(30000, body.hourlyRateCop) : 120000;
      const professionalCardNumber =
        typeof body.professionalCardNumber === 'string' ? body.professionalCardNumber.trim() : '';
      const specialties = Array.isArray(body.specialties)
        ? body.specialties.filter((s): s is string => typeof s === 'string').slice(0, 8)
        : [];
      const languages = Array.isArray(body.languages)
        ? body.languages.filter((l): l is string => typeof l === 'string').slice(0, 5)
        : ['Español'];
      const isPublic = typeof body.isPublic === 'boolean' ? body.isPublic : true;

      const [updatedLawyer] = await db
        .update(lawyerProfiles)
        .set({
          headline,
          bio,
          education,
          experienceYears,
          hourlyRateCop,
          professionalCardNumber,
          specialties,
          languages,
          isPublic,
          updatedAt: new Date(),
        })
        .where(eq(lawyerProfiles.userId, dbUser.id))
        .returning();

      res.json({ user: updatedUser, lawyerProfile: updatedLawyer });
    } catch (error) {
      console.error('PATCH /api/profile failed:', error);
      res.status(500).json({ error: 'No fue posible actualizar tu perfil.' });
    }
  });

  // ============================================================
  // COURSES & LEARNING
  // ============================================================
  app.get('/api/courses', async (req, res) => {
    try {
      await ensureSeeded();
      const optionalUser = await resolveOptionalUser(req);
      const areaFilter = typeof req.query.area === 'string' ? req.query.area : '';
      const allCourses = await db.select().from(courses).orderBy(asc(courses.id));

      const filtered = areaFilter && areaFilter !== 'Todas'
        ? allCourses.filter((c) => c.area === areaFilter)
        : allCourses;

      const allModules = await db.select().from(courseModules);
      const allLessons = await db.select().from(lessons);
      const studentEnrollments =
        optionalUser && optionalUser.role === 'student'
          ? await db.select().from(enrollments).where(eq(enrollments.studentId, optionalUser.id))
          : [];

      const enriched = filtered.map((c) => {
        const mods = allModules.filter((m) => m.courseId === c.id);
        const modIds = new Set(mods.map((m) => m.id));
        const courseLessons = allLessons.filter((l) => modIds.has(l.moduleId));
        const enrollment = studentEnrollments.find((e) => e.courseId === c.id) ?? null;
        return {
          ...c,
          modulesCount: mods.length,
          lessonsCount: courseLessons.length,
          enrollment,
        };
      });

      res.json({ courses: enriched });
    } catch (error) {
      console.error('GET /api/courses failed:', error);
      res.status(500).json({ error: 'Error al cargar el catálogo de cursos.' });
    }
  });

  app.get('/api/courses/:slug', async (req, res) => {
    try {
      await ensureSeeded();
      const optionalUser = await resolveOptionalUser(req);
      const courseRows = await db
        .select()
        .from(courses)
        .where(eq(courses.slug, req.params.slug))
        .limit(1);
      const course = courseRows[0];
      if (!course) {
        res.status(404).json({ error: 'Curso no encontrado.' });
        return;
      }

      const mods = await db
        .select()
        .from(courseModules)
        .where(eq(courseModules.courseId, course.id))
        .orderBy(asc(courseModules.orderIndex));

      const allLessons = await db.select().from(lessons).orderBy(asc(lessons.orderIndex));
      const structuredModules = mods.map((m) => ({
        ...m,
        lessons: allLessons.filter((l) => l.moduleId === m.id),
      }));

      let enrollment = null;
      if (optionalUser && optionalUser.role === 'student') {
        const enrRows = await db
          .select()
          .from(enrollments)
          .where(and(eq(enrollments.studentId, optionalUser.id), eq(enrollments.courseId, course.id)))
          .limit(1);
        enrollment = enrRows[0] ?? null;
      }

      res.json({ course, modules: structuredModules, enrollment });
    } catch (error) {
      console.error('GET /api/courses/:slug failed:', error);
      res.status(500).json({ error: 'Error al cargar el detalle del curso.' });
    }
  });

  app.post(
    '/api/courses/:courseId/enroll',
    requireFirebaseAuth,
    requireDbUser,
    requireRole('student'),
    async (req: AuthRequest, res) => {
      try {
        const courseId = Number(req.params.courseId);
        if (!Number.isInteger(courseId)) {
          res.status(400).json({ error: 'ID de curso inválido.' });
          return;
        }
        const [course] = await db.select().from(courses).where(eq(courses.id, courseId)).limit(1);
        if (!course) {
          res.status(404).json({ error: 'Curso no encontrado.' });
          return;
        }

        const existing = await db
          .select()
          .from(enrollments)
          .where(and(eq(enrollments.studentId, req.dbUser!.id), eq(enrollments.courseId, courseId)))
          .limit(1);
        if (existing[0]) {
          res.json({ enrollment: existing[0] });
          return;
        }

        const [created] = await db
          .insert(enrollments)
          .values({
            studentId: req.dbUser!.id,
            courseId,
            completedLessonIds: [],
          })
          .returning();

        await db.insert(notifications).values({
          userId: req.dbUser!.id,
          title: 'Inscripción confirmada',
          body: `Te inscribiste en "${course.title}". Ya puedes acceder al contenido y material complementario.`,
          linkUrl: `/dashboard/aprender/${course.slug}`,
        });

        res.status(201).json({ enrollment: created });
      } catch (error) {
        console.error('POST /api/courses/:courseId/enroll failed:', error);
        res.status(500).json({ error: 'No fue posible completar la inscripción.' });
      }
    },
  );

  app.post(
    '/api/courses/:courseId/progress',
    requireFirebaseAuth,
    requireDbUser,
    requireRole('student'),
    async (req: AuthRequest, res) => {
      try {
        const courseId = Number(req.params.courseId);
        const { lessonId, completed } = req.body as { lessonId?: number; completed?: boolean };
        if (!Number.isInteger(courseId) || !Number.isInteger(lessonId)) {
          res.status(400).json({ error: 'Datos de progreso inválidos.' });
          return;
        }

        const existing = await db
          .select()
          .from(enrollments)
          .where(and(eq(enrollments.studentId, req.dbUser!.id), eq(enrollments.courseId, courseId)))
          .limit(1);

        if (!existing[0]) {
          res.status(404).json({ error: 'No estás inscrito en este curso.' });
          return;
        }

        const currentSet = new Set(existing[0].completedLessonIds ?? []);
        if (completed === false) {
          currentSet.delete(lessonId!);
        } else {
          currentSet.add(lessonId!);
        }

        const [updated] = await db
          .update(enrollments)
          .set({
            completedLessonIds: Array.from(currentSet),
            lastLessonId: lessonId!,
          })
          .where(eq(enrollments.id, existing[0].id))
          .returning();

        res.json({ enrollment: updated });
      } catch (error) {
        console.error('POST /api/courses/:courseId/progress failed:', error);
        res.status(500).json({ error: 'No fue posible guardar el progreso.' });
      }
    },
  );

  // ============================================================
  // LAWYERS MARKETPLACE & PUBLIC PROFILES
  // ============================================================
  app.get('/api/lawyers', async (req, res) => {
    try {
      await ensureSeeded();
      const specialty = typeof req.query.specialty === 'string' ? req.query.specialty : '';
      const maxPrice = Number(req.query.maxPrice ?? 0);
      const search = typeof req.query.search === 'string' ? req.query.search.toLowerCase().trim() : '';

      const rows = await db
        .select({
          user: users,
          profile: lawyerProfiles,
        })
        .from(lawyerProfiles)
        .innerJoin(users, eq(lawyerProfiles.userId, users.id))
        .where(eq(lawyerProfiles.isPublic, true));

      const allServices = await db.select().from(services).where(eq(services.isActive, true));
      const allAvailability = await db.select().from(availabilitySlots);

      let result = rows.map(({ user, profile }) => ({
        fullName: user.fullName,
        avatarUrl: user.avatarUrl,
        ...profile,
        services: allServices.filter((s) => s.lawyerId === user.id),
        availabilityCount: allAvailability.filter((a) => a.lawyerId === user.id && !a.isBlocked).length,
      }));

      if (specialty && specialty !== 'Todas') {
        result = result.filter((l) => l.specialties.includes(specialty));
      }
      if (maxPrice > 0) {
        result = result.filter((l) => l.hourlyRateCop <= maxPrice);
      }
      if (search) {
        result = result.filter(
          (l) =>
            l.fullName.toLowerCase().includes(search) ||
            l.headline.toLowerCase().includes(search) ||
            l.specialties.some((s) => s.toLowerCase().includes(search)),
        );
      }

      res.json({ lawyers: result });
    } catch (error) {
      console.error('GET /api/lawyers failed:', error);
      res.status(500).json({ error: 'Error al cargar el directorio de abogados.' });
    }
  });

  app.get('/api/lawyers/:slug', async (req, res) => {
    try {
      await ensureSeeded();
      const rows = await db
        .select({ user: users, profile: lawyerProfiles })
        .from(lawyerProfiles)
        .innerJoin(users, eq(lawyerProfiles.userId, users.id))
        .where(eq(lawyerProfiles.slug, req.params.slug))
        .limit(1);

      if (!rows[0]) {
        res.status(404).json({ error: 'Perfil profesional no encontrado.' });
        return;
      }

      const { user, profile } = rows[0];
      const lawyerServices = await db
        .select()
        .from(services)
        .where(and(eq(services.lawyerId, user.id), eq(services.isActive, true)))
        .orderBy(asc(services.id));

      const availability = await db
        .select()
        .from(availabilitySlots)
        .where(eq(availabilitySlots.lawyerId, user.id));

      const activeBookings = await db
        .select({
          scheduledDate: bookings.scheduledDate,
          scheduledTime: bookings.scheduledTime,
          status: bookings.status,
        })
        .from(bookings)
        .where(and(eq(bookings.lawyerId, user.id), ne(bookings.status, 'cancelled')));

      res.json({
        lawyer: {
          fullName: user.fullName,
          avatarUrl: user.avatarUrl,
          ...profile,
        },
        services: lawyerServices,
        availability,
        bookedSlots: activeBookings,
      });
    } catch (error) {
      console.error('GET /api/lawyers/:slug failed:', error);
      res.status(500).json({ error: 'Error al cargar el perfil del abogado.' });
    }
  });

  // ============================================================
  // STUDENT DASHBOARD & BOOKINGS
  // ============================================================
  app.get(
    '/api/student/dashboard',
    requireFirebaseAuth,
    requireDbUser,
    requireRole('student'),
    async (req: AuthRequest, res) => {
      try {
        await ensureSeeded();
        const studentId = req.dbUser!.id;

        const myBookings = await db
          .select({
            booking: bookings,
            lawyerName: users.fullName,
            lawyerAvatar: users.avatarUrl,
            sessionCode: classroomSessions.sessionCode,
            sessionStatus: classroomSessions.status,
          })
          .from(bookings)
          .innerJoin(users, eq(bookings.lawyerId, users.id))
          .leftJoin(classroomSessions, eq(classroomSessions.bookingId, bookings.id))
          .where(eq(bookings.studentId, studentId))
          .orderBy(desc(bookings.createdAt));

        const myEnrollments = await db
          .select({
            enrollment: enrollments,
            course: courses,
          })
          .from(enrollments)
          .innerJoin(courses, eq(enrollments.courseId, courses.id))
          .where(eq(enrollments.studentId, studentId));

        const myDocs = await db
          .select({
            id: savedLegalDocuments.id,
            title: savedLegalDocuments.title,
            category: savedLegalDocuments.category,
            createdAt: savedLegalDocuments.createdAt,
          })
          .from(savedLegalDocuments)
          .where(eq(savedLegalDocuments.userId, studentId))
          .orderBy(desc(savedLegalDocuments.createdAt))
          .limit(5);

        const recLawyers = await db
          .select({
            userId: users.id,
            fullName: users.fullName,
            avatarUrl: users.avatarUrl,
            slug: lawyerProfiles.slug,
            headline: lawyerProfiles.headline,
            specialties: lawyerProfiles.specialties,
            hourlyRateCop: lawyerProfiles.hourlyRateCop,
          })
          .from(lawyerProfiles)
          .innerJoin(users, eq(lawyerProfiles.userId, users.id))
          .where(eq(lawyerProfiles.isPublic, true))
          .limit(3);

        const recentPosts = await db
          .select()
          .from(communityPosts)
          .orderBy(desc(communityPosts.createdAt))
          .limit(3);

        res.json({
          bookings: myBookings.map((row) => ({
            ...row.booking,
            lawyerName: row.lawyerName,
            lawyerAvatar: row.lawyerAvatar,
            sessionCode: row.sessionCode,
            sessionStatus: row.sessionStatus,
          })),
          enrollments: myEnrollments,
          recentDocuments: myDocs,
          recommendedLawyers: recLawyers,
          recentCommunityPosts: recentPosts,
        });
      } catch (error) {
        console.error('GET /api/student/dashboard failed:', error);
        res.status(500).json({ error: 'Error al cargar tu panel de estudiante.' });
      }
    },
  );

  app.get(
    '/api/student/bookings',
    requireFirebaseAuth,
    requireDbUser,
    requireRole('student'),
    async (req: AuthRequest, res) => {
      try {
        const rows = await db
          .select({
            booking: bookings,
            lawyerName: users.fullName,
            lawyerAvatar: users.avatarUrl,
            lawyerSlug: lawyerProfiles.slug,
            sessionCode: classroomSessions.sessionCode,
            sessionStatus: classroomSessions.status,
            sessionSummary: classroomSessions.sessionSummary,
          })
          .from(bookings)
          .innerJoin(users, eq(bookings.lawyerId, users.id))
          .leftJoin(lawyerProfiles, eq(lawyerProfiles.userId, users.id))
          .leftJoin(classroomSessions, eq(classroomSessions.bookingId, bookings.id))
          .where(eq(bookings.studentId, req.dbUser!.id))
          .orderBy(desc(bookings.createdAt));

        res.json({
          bookings: rows.map((r) => ({
            ...r.booking,
            lawyerName: r.lawyerName,
            lawyerAvatar: r.lawyerAvatar,
            lawyerSlug: r.lawyerSlug,
            sessionCode: r.sessionCode,
            sessionStatus: r.sessionStatus,
            sessionSummary: r.sessionSummary,
          })),
        });
      } catch (error) {
        console.error('GET /api/student/bookings failed:', error);
        res.status(500).json({ error: 'Error al cargar tus mentorías.' });
      }
    },
  );

  app.post(
    '/api/bookings',
    requireFirebaseAuth,
    requireDbUser,
    requireRole('student'),
    async (req: AuthRequest, res) => {
      try {
        const studentId = req.dbUser!.id;
        const { lawyerId, serviceId, scheduledDate, scheduledTime, notes } = req.body as {
          lawyerId?: number;
          serviceId?: number;
          scheduledDate?: string;
          scheduledTime?: string;
          notes?: string;
        };

        if (
          !Number.isInteger(lawyerId) ||
          !Number.isInteger(serviceId) ||
          !scheduledDate ||
          !scheduledTime
        ) {
          res.status(400).json({ error: 'Completa el servicio, la fecha y la hora para reservar.' });
          return;
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(scheduledDate) || !/^\d{2}:\d{2}$/.test(scheduledTime)) {
          res.status(400).json({ error: 'Formato de fecha u hora inválido.' });
          return;
        }

        const [svc] = await db
          .select()
          .from(services)
          .where(
            and(
              eq(services.id, serviceId!),
              eq(services.lawyerId, lawyerId!),
              eq(services.isActive, true),
            ),
          )
          .limit(1);

        if (!svc) {
          res.status(404).json({ error: 'Servicio no disponible para este abogado.' });
          return;
        }

        // Check blocked date
        const blocked = await db
          .select()
          .from(availabilitySlots)
          .where(
            and(
              eq(availabilitySlots.lawyerId, lawyerId!),
              eq(availabilitySlots.specificDate, scheduledDate),
              eq(availabilitySlots.isBlocked, true),
            ),
          )
          .limit(1);

        if (blocked[0]) {
          res.status(409).json({ error: 'El abogado bloqueó esa fecha en su agenda.' });
          return;
        }

        // Prevent double booking
        const conflict = await db
          .select()
          .from(bookings)
          .where(
            and(
              eq(bookings.lawyerId, lawyerId!),
              eq(bookings.scheduledDate, scheduledDate),
              eq(bookings.scheduledTime, scheduledTime),
              ne(bookings.status, 'cancelled'),
            ),
          )
          .limit(1);

        if (conflict[0]) {
          res.status(409).json({
            error: 'Ese horario ya fue reservado. Por favor elige otra hora disponible.',
          });
          return;
        }

        const [lawyerUser] = await db
          .select()
          .from(users)
          .where(eq(users.id, lawyerId!))
          .limit(1);

        const [createdBooking] = await db
          .insert(bookings)
          .values({
            studentId,
            lawyerId: lawyerId!,
            serviceId: svc.id,
            serviceTitle: svc.title,
            scheduledDate,
            scheduledTime,
            durationMinutes: svc.durationMinutes,
            priceCop: svc.priceCop,
            status: 'confirmed',
            notes: (notes ?? '').trim().slice(0, 1000),
          })
          .returning();

        const sessionCode = `orbi-${crypto.randomBytes(4).toString('hex')}`;
        const [createdSession] = await db
          .insert(classroomSessions)
          .values({
            sessionCode,
            bookingId: createdBooking.id,
            studentId,
            lawyerId: lawyerId!,
            status: 'scheduled',
            whiteboardState: [],
          })
          .returning();

        await db.insert(notifications).values([
          {
            userId: studentId,
            title: 'Sesión reservada en ORBI',
            body: `Confirmada: ${svc.title} con ${lawyerUser?.fullName ?? 'tu abogado'} el ${scheduledDate} a las ${scheduledTime}.`,
            linkUrl: `/classroom/${sessionCode}`,
          },
          {
            userId: lawyerId!,
            title: 'Nueva reserva de estudiante',
            body: `${req.dbUser!.fullName} reservó "${svc.title}" para el ${scheduledDate} a las ${scheduledTime}.`,
            linkUrl: `/classroom/${sessionCode}`,
          },
        ]);

        res.status(201).json({
          booking: createdBooking,
          sessionCode: createdSession.sessionCode,
        });
      } catch (error) {
        console.error('POST /api/bookings failed:', error);
        res.status(500).json({ error: 'No fue posible confirmar la reserva.' });
      }
    },
  );

  app.patch(
    '/api/bookings/:id/cancel',
    requireFirebaseAuth,
    requireDbUser,
    async (req: AuthRequest, res) => {
      try {
        const bookingId = Number(req.params.id);
        const [booking] = await db
          .select()
          .from(bookings)
          .where(eq(bookings.id, bookingId))
          .limit(1);

        if (
          !booking ||
          (booking.studentId !== req.dbUser!.id && booking.lawyerId !== req.dbUser!.id)
        ) {
          res.status(404).json({ error: 'Reserva no encontrada.' });
          return;
        }

        const [updated] = await db
          .update(bookings)
          .set({ status: 'cancelled' })
          .where(eq(bookings.id, bookingId))
          .returning();

        res.json({ booking: updated });
      } catch (error) {
        console.error('PATCH /api/bookings/:id/cancel failed:', error);
        res.status(500).json({ error: 'No fue posible cancelar la reserva.' });
      }
    },
  );

  // ============================================================
  // LEGAL TOOLS & TEMPLATES
  // ============================================================
  app.get('/api/legal-tools/templates', async (req, res) => {
    try {
      await ensureSeeded();
      const category = typeof req.query.category === 'string' ? req.query.category : '';
      const all = await db
        .select()
        .from(legalDocumentTemplates)
        .orderBy(asc(legalDocumentTemplates.id));

      const templates =
        category && category !== 'Todas' ? all.filter((t) => t.category === category) : all;

      res.json({ templates });
    } catch (error) {
      console.error('GET /api/legal-tools/templates failed:', error);
      res.status(500).json({ error: 'Error al cargar las herramientas jurídicas.' });
    }
  });

  app.get(
    '/api/legal-tools/saved',
    requireFirebaseAuth,
    requireDbUser,
    async (req: AuthRequest, res) => {
      try {
        const docs = await db
          .select()
          .from(savedLegalDocuments)
          .where(eq(savedLegalDocuments.userId, req.dbUser!.id))
          .orderBy(desc(savedLegalDocuments.createdAt));
        res.json({ documents: docs });
      } catch (error) {
        console.error('GET /api/legal-tools/saved failed:', error);
        res.status(500).json({ error: 'Error al cargar tus documentos guardados.' });
      }
    },
  );

  app.post(
    '/api/legal-tools/saved',
    requireFirebaseAuth,
    requireDbUser,
    async (req: AuthRequest, res) => {
      try {
        const { templateId, customTitle, formValues } = req.body as {
          templateId?: number;
          customTitle?: string;
          formValues?: Record<string, string>;
        };
        if (!Number.isInteger(templateId) || !formValues || typeof formValues !== 'object') {
          res.status(400).json({ error: 'Completa los campos del modelo jurídico.' });
          return;
        }

        const [tpl] = await db
          .select()
          .from(legalDocumentTemplates)
          .where(eq(legalDocumentTemplates.id, templateId!))
          .limit(1);

        if (!tpl) {
          res.status(404).json({ error: 'Plantilla jurídica no encontrada.' });
          return;
        }

        let rendered = tpl.templateBody;
        for (const field of tpl.fieldsSchema) {
          const val = String(formValues[field.key] ?? '').trim();
          if (field.required && !val) {
            res.status(400).json({ error: `El campo "${field.label}" es obligatorio.` });
            return;
          }
          rendered = rendered.replaceAll(`{{${field.key}}}`, val || `[${field.label}]`);
        }

        const [saved] = await db
          .insert(savedLegalDocuments)
          .values({
            userId: req.dbUser!.id,
            templateId: tpl.id,
            title: (customTitle ?? '').trim() || tpl.title,
            category: tpl.category,
            formValues,
            renderedText: rendered,
          })
          .returning();

        res.status(201).json({ document: saved });
      } catch (error) {
        console.error('POST /api/legal-tools/saved failed:', error);
        res.status(500).json({ error: 'No fue posible guardar el documento.' });
      }
    },
  );

  app.delete(
    '/api/legal-tools/saved/:id',
    requireFirebaseAuth,
    requireDbUser,
    async (req: AuthRequest, res) => {
      try {
        const id = Number(req.params.id);
        await db
          .delete(savedLegalDocuments)
          .where(and(eq(savedLegalDocuments.id, id), eq(savedLegalDocuments.userId, req.dbUser!.id)));
        res.json({ deleted: true });
      } catch (error) {
        console.error('DELETE /api/legal-tools/saved/:id failed:', error);
        res.status(500).json({ error: 'No fue posible eliminar el documento.' });
      }
    },
  );

  // ============================================================
  // COMMUNITY FORUM
  // ============================================================
  app.get('/api/community/posts', async (req, res) => {
    try {
      await ensureSeeded();
      const optionalUser = await resolveOptionalUser(req);
      const category = typeof req.query.category === 'string' ? req.query.category : '';

      const posts = await db
        .select()
        .from(communityPosts)
        .orderBy(desc(communityPosts.createdAt));

      const filtered =
        category && category !== 'Todas' ? posts.filter((p) => p.category === category) : posts;

      const commentCounts = await db
        .select({
          postId: communityComments.postId,
          total: sql<number>`count(*)::int`,
        })
        .from(communityComments)
        .groupBy(communityComments.postId);

      const userReactions = optionalUser
        ? await db
            .select()
            .from(communityReactions)
            .where(eq(communityReactions.userId, optionalUser.id))
        : [];
      const likedIds = new Set(userReactions.map((r) => r.postId));

      res.json({
        posts: filtered.map((p) => ({
          ...p,
          commentsCount: commentCounts.find((c) => c.postId === p.id)?.total ?? 0,
          hasUpvoted: likedIds.has(p.id),
        })),
      });
    } catch (error) {
      console.error('GET /api/community/posts failed:', error);
      res.status(500).json({ error: 'Error al cargar la comunidad académica.' });
    }
  });

  app.get('/api/community/posts/:id', async (req, res) => {
    try {
      const id = Number(req.params.id);
      const [post] = await db.select().from(communityPosts).where(eq(communityPosts.id, id)).limit(1);
      if (!post) {
        res.status(404).json({ error: 'Publicación no encontrada.' });
        return;
      }
      const comments = await db
        .select()
        .from(communityComments)
        .where(eq(communityComments.postId, id))
        .orderBy(asc(communityComments.createdAt));

      res.json({ post, comments });
    } catch (error) {
      console.error('GET /api/community/posts/:id failed:', error);
      res.status(500).json({ error: 'Error al cargar la discusión.' });
    }
  });

  app.post(
    '/api/community/posts',
    requireFirebaseAuth,
    requireDbUser,
    async (req: AuthRequest, res) => {
      try {
        const { title, body, category, postType } = req.body as {
          title?: string;
          body?: string;
          category?: string;
          postType?: string;
        };
        if (!title?.trim() || !body?.trim() || !category?.trim()) {
          res.status(400).json({ error: 'Completa título, categoría y contenido.' });
          return;
        }
        const [created] = await db
          .insert(communityPosts)
          .values({
            authorId: req.dbUser!.id,
            authorName: req.dbUser!.fullName,
            authorRole: req.dbUser!.role,
            category: category.trim(),
            postType: postType?.trim() || 'Discusión',
            title: title.trim().slice(0, 180),
            body: body.trim().slice(0, 4000),
          })
          .returning();
        res.status(201).json({ post: created });
      } catch (error) {
        console.error('POST /api/community/posts failed:', error);
        res.status(500).json({ error: 'No fue posible publicar en la comunidad.' });
      }
    },
  );

  app.post(
    '/api/community/posts/:id/comments',
    requireFirebaseAuth,
    requireDbUser,
    async (req: AuthRequest, res) => {
      try {
        const postId = Number(req.params.id);
        const { body } = req.body as { body?: string };
        if (!body?.trim()) {
          res.status(400).json({ error: 'Escribe un comentario antes de enviar.' });
          return;
        }
        const [post] = await db
          .select()
          .from(communityPosts)
          .where(eq(communityPosts.id, postId))
          .limit(1);
        if (!post) {
          res.status(404).json({ error: 'Publicación no encontrada.' });
          return;
        }

        const [comment] = await db
          .insert(communityComments)
          .values({
            postId,
            authorId: req.dbUser!.id,
            authorName: req.dbUser!.fullName,
            authorRole: req.dbUser!.role,
            body: body.trim().slice(0, 2000),
          })
          .returning();

        if (post.authorId !== req.dbUser!.id) {
          await db.insert(notifications).values({
            userId: post.authorId,
            title: 'Nueva respuesta en la comunidad',
            body: `${req.dbUser!.fullName} comentó en "${post.title}".`,
            linkUrl: `/community`,
          });
        }

        res.status(201).json({ comment });
      } catch (error) {
        console.error('POST /api/community/posts/:id/comments failed:', error);
        res.status(500).json({ error: 'No fue posible publicar tu respuesta.' });
      }
    },
  );

  app.post(
    '/api/community/posts/:id/upvote',
    requireFirebaseAuth,
    requireDbUser,
    async (req: AuthRequest, res) => {
      try {
        const postId = Number(req.params.id);
        const userId = req.dbUser!.id;
        const existing = await db
          .select()
          .from(communityReactions)
          .where(and(eq(communityReactions.postId, postId), eq(communityReactions.userId, userId)))
          .limit(1);

        let delta = 1;
        let hasUpvoted = true;
        if (existing[0]) {
          await db.delete(communityReactions).where(eq(communityReactions.id, existing[0].id));
          delta = -1;
          hasUpvoted = false;
        } else {
          await db.insert(communityReactions).values({ postId, userId });
        }

        const [updated] = await db
          .update(communityPosts)
          .set({ upvotesCount: sql`GREATEST(0, ${communityPosts.upvotesCount} + ${delta})` })
          .where(eq(communityPosts.id, postId))
          .returning();

        res.json({ upvotesCount: updated?.upvotesCount ?? 0, hasUpvoted });
      } catch (error) {
        console.error('POST /api/community/posts/:id/upvote failed:', error);
        res.status(500).json({ error: 'No fue posible registrar la reacción.' });
      }
    },
  );

  // ============================================================
  // LAWYER DASHBOARD, AGENDA, SERVICES & STUDENTS
  // ============================================================
  app.get(
    '/api/lawyer/dashboard',
    requireFirebaseAuth,
    requireDbUser,
    requireRole('lawyer'),
    async (req: AuthRequest, res) => {
      try {
        const lawyerId = req.dbUser!.id;
        const lawyerBookings = await db
          .select({
            booking: bookings,
            studentName: users.fullName,
            studentEmail: users.email,
            sessionCode: classroomSessions.sessionCode,
            sessionStatus: classroomSessions.status,
          })
          .from(bookings)
          .innerJoin(users, eq(bookings.studentId, users.id))
          .leftJoin(classroomSessions, eq(classroomSessions.bookingId, bookings.id))
          .where(eq(bookings.lawyerId, lawyerId))
          .orderBy(desc(bookings.createdAt));

        const myServices = await db
          .select()
          .from(services)
          .where(eq(services.lawyerId, lawyerId));

        const uniqueStudentIds = new Set(
          lawyerBookings.filter((b) => b.booking.status !== 'cancelled').map((b) => b.booking.studentId),
        );

        res.json({
          bookings: lawyerBookings.map((r) => ({
            ...r.booking,
            studentName: r.studentName,
            studentEmail: r.studentEmail,
            sessionCode: r.sessionCode,
            sessionStatus: r.sessionStatus,
          })),
          servicesCount: myServices.length,
          studentsCount: uniqueStudentIds.size,
        });
      } catch (error) {
        console.error('GET /api/lawyer/dashboard failed:', error);
        res.status(500).json({ error: 'Error al cargar el panel de abogado.' });
      }
    },
  );

  app.get(
    '/api/lawyer/services',
    requireFirebaseAuth,
    requireDbUser,
    requireRole('lawyer'),
    async (req: AuthRequest, res) => {
      try {
        const list = await db
          .select()
          .from(services)
          .where(eq(services.lawyerId, req.dbUser!.id))
          .orderBy(desc(services.createdAt));
        res.json({ services: list });
      } catch (error) {
        console.error('GET /api/lawyer/services failed:', error);
        res.status(500).json({ error: 'Error al cargar tus servicios.' });
      }
    },
  );

  app.post(
    '/api/lawyer/services',
    requireFirebaseAuth,
    requireDbUser,
    requireRole('lawyer'),
    async (req: AuthRequest, res) => {
      try {
        const { title, category, specialty, description, durationMinutes, priceCop, modality } =
          req.body as {
            title?: string;
            category?: string;
            specialty?: string;
            description?: string;
            durationMinutes?: number;
            priceCop?: number;
            modality?: string;
          };

        if (!title?.trim() || !category?.trim() || !specialty?.trim() || !description?.trim()) {
          res.status(400).json({ error: 'Completa todos los campos del servicio.' });
          return;
        }

        const [created] = await db
          .insert(services)
          .values({
            lawyerId: req.dbUser!.id,
            title: title.trim(),
            category: category.trim(),
            specialty: specialty.trim(),
            description: description.trim(),
            durationMinutes: Math.max(15, Number(durationMinutes ?? 60)),
            priceCop: Math.max(20000, Number(priceCop ?? 100000)),
            modality: modality?.trim() || 'Virtual (Classroom ORBI)',
            isActive: true,
          })
          .returning();

        res.status(201).json({ service: created });
      } catch (error) {
        console.error('POST /api/lawyer/services failed:', error);
        res.status(500).json({ error: 'No fue posible crear el servicio.' });
      }
    },
  );

  app.patch(
    '/api/lawyer/services/:id',
    requireFirebaseAuth,
    requireDbUser,
    requireRole('lawyer'),
    async (req: AuthRequest, res) => {
      try {
        const id = Number(req.params.id);
        const { isActive, priceCop, title, description } = req.body as {
          isActive?: boolean;
          priceCop?: number;
          title?: string;
          description?: string;
        };
        const [existing] = await db
          .select()
          .from(services)
          .where(and(eq(services.id, id), eq(services.lawyerId, req.dbUser!.id)))
          .limit(1);
        if (!existing) {
          res.status(404).json({ error: 'Servicio no encontrado.' });
          return;
        }

        const [updated] = await db
          .update(services)
          .set({
            isActive: typeof isActive === 'boolean' ? isActive : existing.isActive,
            priceCop: typeof priceCop === 'number' ? Math.max(20000, priceCop) : existing.priceCop,
            title: typeof title === 'string' && title.trim() ? title.trim() : existing.title,
            description:
              typeof description === 'string' && description.trim()
                ? description.trim()
                : existing.description,
          })
          .where(eq(services.id, id))
          .returning();
        res.json({ service: updated });
      } catch (error) {
        console.error('PATCH /api/lawyer/services/:id failed:', error);
        res.status(500).json({ error: 'No fue posible actualizar el servicio.' });
      }
    },
  );

  app.delete(
    '/api/lawyer/services/:id',
    requireFirebaseAuth,
    requireDbUser,
    requireRole('lawyer'),
    async (req: AuthRequest, res) => {
      try {
        const id = Number(req.params.id);
        await db
          .delete(services)
          .where(and(eq(services.id, id), eq(services.lawyerId, req.dbUser!.id)));
        res.json({ deleted: true });
      } catch (error) {
        console.error('DELETE /api/lawyer/services/:id failed:', error);
        res.status(500).json({ error: 'No fue posible eliminar el servicio.' });
      }
    },
  );

  app.get(
    '/api/lawyer/availability',
    requireFirebaseAuth,
    requireDbUser,
    requireRole('lawyer'),
    async (req: AuthRequest, res) => {
      try {
        const slots = await db
          .select()
          .from(availabilitySlots)
          .where(eq(availabilitySlots.lawyerId, req.dbUser!.id))
          .orderBy(asc(availabilitySlots.dayOfWeek), asc(availabilitySlots.startTime));
        res.json({ slots });
      } catch (error) {
        console.error('GET /api/lawyer/availability failed:', error);
        res.status(500).json({ error: 'Error al consultar tu agenda.' });
      }
    },
  );

  app.post(
    '/api/lawyer/availability',
    requireFirebaseAuth,
    requireDbUser,
    requireRole('lawyer'),
    async (req: AuthRequest, res) => {
      try {
        const { dayOfWeek, specificDate, startTime, endTime, isBlocked } = req.body as {
          dayOfWeek?: number;
          specificDate?: string;
          startTime?: string;
          endTime?: string;
          isBlocked?: boolean;
        };

        const [created] = await db
          .insert(availabilitySlots)
          .values({
            lawyerId: req.dbUser!.id,
            dayOfWeek: Number.isInteger(dayOfWeek) ? dayOfWeek! : 1,
            specificDate: specificDate?.trim() || null,
            startTime: startTime?.trim() || '09:00',
            endTime: endTime?.trim() || '17:00',
            isBlocked: Boolean(isBlocked),
          })
          .returning();

        res.status(201).json({ slot: created });
      } catch (error) {
        console.error('POST /api/lawyer/availability failed:', error);
        res.status(500).json({ error: 'No fue posible guardar la disponibilidad.' });
      }
    },
  );

  app.delete(
    '/api/lawyer/availability/:id',
    requireFirebaseAuth,
    requireDbUser,
    requireRole('lawyer'),
    async (req: AuthRequest, res) => {
      try {
        const id = Number(req.params.id);
        await db
          .delete(availabilitySlots)
          .where(and(eq(availabilitySlots.id, id), eq(availabilitySlots.lawyerId, req.dbUser!.id)));
        res.json({ deleted: true });
      } catch (error) {
        console.error('DELETE /api/lawyer/availability/:id failed:', error);
        res.status(500).json({ error: 'No fue posible eliminar el bloque de agenda.' });
      }
    },
  );

  app.get(
    '/api/lawyer/students',
    requireFirebaseAuth,
    requireDbUser,
    requireRole('lawyer'),
    async (req: AuthRequest, res) => {
      try {
        const rows = await db
          .select({
            booking: bookings,
            studentName: users.fullName,
            studentAvatar: users.avatarUrl,
            university: studentProfiles.university,
            semester: studentProfiles.semester,
            sessionCode: classroomSessions.sessionCode,
          })
          .from(bookings)
          .innerJoin(users, eq(bookings.studentId, users.id))
          .leftJoin(studentProfiles, eq(studentProfiles.userId, users.id))
          .leftJoin(classroomSessions, eq(classroomSessions.bookingId, bookings.id))
          .where(eq(bookings.lawyerId, req.dbUser!.id))
          .orderBy(desc(bookings.scheduledDate));

        const grouped = new Map<
          number,
          {
            studentId: number;
            fullName: string;
            avatarUrl: string | null;
            university: string;
            semester: number | null;
            sessions: Array<{
              id: number;
              serviceTitle: string;
              scheduledDate: string;
              scheduledTime: string;
              status: string;
              sessionCode: string | null;
            }>;
          }
        >();

        for (const r of rows) {
          if (!grouped.has(r.booking.studentId)) {
            grouped.set(r.booking.studentId, {
              studentId: r.booking.studentId,
              fullName: r.studentName,
              avatarUrl: r.studentAvatar,
              university: r.university ?? 'Universidad no especificada',
              semester: r.semester ?? null,
              sessions: [],
            });
          }
          grouped.get(r.booking.studentId)!.sessions.push({
            id: r.booking.id,
            serviceTitle: r.booking.serviceTitle,
            scheduledDate: r.booking.scheduledDate,
            scheduledTime: r.booking.scheduledTime,
            status: r.booking.status,
            sessionCode: r.sessionCode,
          });
        }

        res.json({ students: Array.from(grouped.values()) });
      } catch (error) {
        console.error('GET /api/lawyer/students failed:', error);
        res.status(500).json({ error: 'Error al consultar tus estudiantes.' });
      }
    },
  );

  app.patch(
    '/api/lawyer/bookings/:id/status',
    requireFirebaseAuth,
    requireDbUser,
    requireRole('lawyer'),
    async (req: AuthRequest, res) => {
      try {
        const id = Number(req.params.id);
        const { status } = req.body as { status?: string };
        if (!status || !['confirmed', 'completed', 'cancelled'].includes(status)) {
          res.status(400).json({ error: 'Estado de sesión inválido.' });
          return;
        }
        const [updated] = await db
          .update(bookings)
          .set({ status })
          .where(and(eq(bookings.id, id), eq(bookings.lawyerId, req.dbUser!.id)))
          .returning();
        if (!updated) {
          res.status(404).json({ error: 'Sesión no encontrada.' });
          return;
        }
        res.json({ booking: updated });
      } catch (error) {
        console.error('PATCH /api/lawyer/bookings/:id/status failed:', error);
        res.status(500).json({ error: 'No fue posible actualizar el estado de la sesión.' });
      }
    },
  );

  // ============================================================
  // NOTIFICATIONS
  // ============================================================
  app.get('/api/notifications', requireFirebaseAuth, requireDbUser, async (req: AuthRequest, res) => {
    try {
      const list = await db
        .select()
        .from(notifications)
        .where(eq(notifications.userId, req.dbUser!.id))
        .orderBy(desc(notifications.createdAt))
        .limit(20);
      res.json({ notifications: list });
    } catch (error) {
      console.error('GET /api/notifications failed:', error);
      res.status(500).json({ error: 'Error al cargar notificaciones.' });
    }
  });

  app.post(
    '/api/notifications/read-all',
    requireFirebaseAuth,
    requireDbUser,
    async (req: AuthRequest, res) => {
      try {
        await db
          .update(notifications)
          .set({ isRead: true })
          .where(eq(notifications.userId, req.dbUser!.id));
        res.json({ ok: true });
      } catch (error) {
        console.error('POST /api/notifications/read-all failed:', error);
        res.status(500).json({ error: 'No fue posible marcar como leídas.' });
      }
    },
  );

  // ============================================================
  // VIRTUAL CLASSROOM API (STRICT PARTICIPANT ACCESS CONTROL)
  // ============================================================
  async function loadAuthorizedClassroom(sessionCode: string, userId: number) {
    const rows = await db
      .select()
      .from(classroomSessions)
      .where(eq(classroomSessions.sessionCode, sessionCode))
      .limit(1);
    const session = rows[0];
    if (!session) return { error: 404 as const, session: null };
    if (session.studentId !== userId && session.lawyerId !== userId) {
      return { error: 403 as const, session: null };
    }
    return { error: null, session };
  }

  app.get(
    '/api/classroom/:sessionCode',
    requireFirebaseAuth,
    requireDbUser,
    async (req: AuthRequest, res) => {
      try {
        const sessionCode = String(req.params.sessionCode);
        const { error, session } = await loadAuthorizedClassroom(
          sessionCode,
          req.dbUser!.id,
        );
        if (error === 404 || !session) {
          res.status(404).json({ error: 'Classroom no encontrada.' });
          return;
        }
        if (error === 403) {
          res.status(403).json({
            error: 'Acceso restringido: solo el estudiante y el abogado de esta sesión pueden ingresar.',
          });
          return;
        }

        const [booking] = await db
          .select()
          .from(bookings)
          .where(eq(bookings.id, session.bookingId))
          .limit(1);
        const [student] = await db
          .select({ id: users.id, fullName: users.fullName, avatarUrl: users.avatarUrl })
          .from(users)
          .where(eq(users.id, session.studentId))
          .limit(1);
        const [lawyer] = await db
          .select({ id: users.id, fullName: users.fullName, avatarUrl: users.avatarUrl })
          .from(users)
          .where(eq(users.id, session.lawyerId))
          .limit(1);
        const [lawyerProfile] = await db
          .select({ slug: lawyerProfiles.slug, headline: lawyerProfiles.headline })
          .from(lawyerProfiles)
          .where(eq(lawyerProfiles.userId, session.lawyerId))
          .limit(1);

        const messages = await db
          .select()
          .from(classroomMessages)
          .where(eq(classroomMessages.sessionId, session.id))
          .orderBy(asc(classroomMessages.createdAt));

        const documents = await db
          .select({
            id: classroomDocuments.id,
            sessionId: classroomDocuments.sessionId,
            uploaderId: classroomDocuments.uploaderId,
            uploaderName: classroomDocuments.uploaderName,
            fileName: classroomDocuments.fileName,
            mimeType: classroomDocuments.mimeType,
            sizeBytes: classroomDocuments.sizeBytes,
            createdAt: classroomDocuments.createdAt,
          })
          .from(classroomDocuments)
          .where(eq(classroomDocuments.sessionId, session.id))
          .orderBy(desc(classroomDocuments.createdAt));

        res.json({
          session,
          booking,
          student,
          lawyer: lawyer ? { ...lawyer, ...lawyerProfile } : null,
          messages,
          documents,
        });
      } catch (error) {
        console.error('GET /api/classroom/:sessionCode failed:', error);
        res.status(500).json({ error: 'Error al cargar la classroom virtual.' });
      }
    },
  );

  app.patch(
    '/api/classroom/:sessionCode/status',
    requireFirebaseAuth,
    requireDbUser,
    async (req: AuthRequest, res) => {
      try {
        const sessionCode = String(req.params.sessionCode);
        const { error, session } = await loadAuthorizedClassroom(
          sessionCode,
          req.dbUser!.id,
        );
        if (error || !session) {
          res.status(error ?? 404).json({ error: 'Acceso denegado o sesión no encontrada.' });
          return;
        }

        const { status, sessionSummary } = req.body as {
          status?: string;
          sessionSummary?: string;
        };

        const patch: Partial<typeof classroomSessions.$inferInsert> = {};
        if (status && ['scheduled', 'active', 'ended'].includes(status)) {
          patch.status = status;
          if (status === 'active' && !session.startedAt) patch.startedAt = new Date();
          if (status === 'ended') {
            patch.endedAt = new Date();
            await db
              .update(bookings)
              .set({ status: 'completed' })
              .where(eq(bookings.id, session.bookingId));
          }
        }
        if (typeof sessionSummary === 'string' && req.dbUser!.id === session.lawyerId) {
          patch.sessionSummary = sessionSummary.trim().slice(0, 4000);
        }

        const [updated] = await db
          .update(classroomSessions)
          .set(patch)
          .where(eq(classroomSessions.id, session.id))
          .returning();

        broadcastToRoom(session.sessionCode, {
          type: 'session:updated',
          status: updated.status,
          sessionSummary: updated.sessionSummary,
        });

        res.json({ session: updated });
      } catch (error) {
        console.error('PATCH /api/classroom/:sessionCode/status failed:', error);
        res.status(500).json({ error: 'Error al actualizar el estado de la sesión.' });
      }
    },
  );

  app.put(
    '/api/classroom/:sessionCode/whiteboard',
    requireFirebaseAuth,
    requireDbUser,
    async (req: AuthRequest, res) => {
      try {
        const sessionCode = String(req.params.sessionCode);
        const { error, session } = await loadAuthorizedClassroom(
          sessionCode,
          req.dbUser!.id,
        );
        if (error || !session) {
          res.status(error ?? 404).json({ error: 'Sin acceso a la pizarra.' });
          return;
        }

        const { strokes } = req.body as { strokes?: WhiteboardStroke[] };
        if (!Array.isArray(strokes)) {
          res.status(400).json({ error: 'Estado de pizarra inválido.' });
          return;
        }

        const [updated] = await db
          .update(classroomSessions)
          .set({ whiteboardState: strokes.slice(0, 500) })
          .where(eq(classroomSessions.id, session.id))
          .returning();

        res.json({ whiteboardState: updated.whiteboardState });
      } catch (error) {
        console.error('PUT /api/classroom/:sessionCode/whiteboard failed:', error);
        res.status(500).json({ error: 'No fue posible guardar la pizarra.' });
      }
    },
  );

  app.post(
    '/api/classroom/:sessionCode/documents',
    requireFirebaseAuth,
    requireDbUser,
    async (req: AuthRequest, res) => {
      try {
        const sessionCode = String(req.params.sessionCode);
        const { error, session } = await loadAuthorizedClassroom(
          sessionCode,
          req.dbUser!.id,
        );
        if (error || !session) {
          res.status(error ?? 404).json({ error: 'Sin acceso para compartir archivos.' });
          return;
        }

        const { fileName, mimeType, sizeBytes, contentBase64 } = req.body as {
          fileName?: string;
          mimeType?: string;
          sizeBytes?: number;
          contentBase64?: string;
        };

        if (!fileName || !contentBase64 || typeof sizeBytes !== 'number') {
          res.status(400).json({ error: 'Archivo incompleto.' });
          return;
        }
        if (sizeBytes > 2 * 1024 * 1024) {
          res.status(400).json({ error: 'El archivo supera el límite de 2 MB.' });
          return;
        }

        const [created] = await db
          .insert(classroomDocuments)
          .values({
            sessionId: session.id,
            uploaderId: req.dbUser!.id,
            uploaderName: req.dbUser!.fullName,
            fileName: fileName.slice(0, 180),
            mimeType: mimeType || 'application/octet-stream',
            sizeBytes,
            contentBase64,
          })
          .returning({
            id: classroomDocuments.id,
            sessionId: classroomDocuments.sessionId,
            uploaderId: classroomDocuments.uploaderId,
            uploaderName: classroomDocuments.uploaderName,
            fileName: classroomDocuments.fileName,
            mimeType: classroomDocuments.mimeType,
            sizeBytes: classroomDocuments.sizeBytes,
            createdAt: classroomDocuments.createdAt,
          });

        broadcastToRoom(session.sessionCode, { type: 'doc:uploaded', document: created });
        res.status(201).json({ document: created });
      } catch (error) {
        console.error('POST /api/classroom/:sessionCode/documents failed:', error);
        res.status(500).json({ error: 'No fue posible subir el documento.' });
      }
    },
  );

  app.get(
    '/api/classroom/:sessionCode/documents/:docId/download',
    requireFirebaseAuth,
    requireDbUser,
    async (req: AuthRequest, res) => {
      try {
        const sessionCode = String(req.params.sessionCode);
        const { error, session } = await loadAuthorizedClassroom(
          sessionCode,
          req.dbUser!.id,
        );
        if (error || !session) {
          res.status(error ?? 404).json({ error: 'Sin acceso al documento.' });
          return;
        }

        const docId = Number(req.params.docId);
        const [docRow] = await db
          .select()
          .from(classroomDocuments)
          .where(
            and(
              eq(classroomDocuments.id, docId),
              eq(classroomDocuments.sessionId, session.id),
            ),
          )
          .limit(1);

        if (!docRow) {
          res.status(404).json({ error: 'Documento no encontrado.' });
          return;
        }

        const base64Payload = docRow.contentBase64.includes(',')
          ? docRow.contentBase64.split(',')[1]
          : docRow.contentBase64;
        const buffer = Buffer.from(base64Payload, 'base64');
        res.setHeader('Content-Type', docRow.mimeType);
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${encodeURIComponent(docRow.fileName)}"`,
        );
        res.send(buffer);
      } catch (error) {
        console.error('GET /api/classroom/:sessionCode/documents/:docId/download failed:', error);
        res.status(500).json({ error: 'No fue posible descargar el documento.' });
      }
    },
  );

  // ============================================================
  // PERSISTENT PROFILE MEDIA STORAGE (PHOTOS & LAWYER VIDEO)
  // ============================================================
  const UPLOADS_DIR = path.resolve(process.cwd(), 'data', 'uploads');
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });

  const SAFE_MEDIA_FILE_RE =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|mp4|webm)$/;

  const EXT_TO_MIME: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
  };

  function resolveSafeUploadPath(fileName: string): string | null {
    if (!SAFE_MEDIA_FILE_RE.test(fileName)) return null;
    const resolved = path.resolve(UPLOADS_DIR, fileName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep)) return null;
    return resolved;
  }

  function detectImageType(buf: Buffer): { ext: string; mime: string } | null {
    if (buf.length < 12) return null;
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
      return { ext: 'jpg', mime: 'image/jpeg' };
    }
    if (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    ) {
      return { ext: 'png', mime: 'image/png' };
    }
    if (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    ) {
      return { ext: 'webp', mime: 'image/webp' };
    }
    return null;
  }

  function detectVideoType(buf: Buffer): { ext: string; mime: string } | null {
    if (buf.length < 12) return null;
    if (buf.subarray(4, 8).toString('ascii') === 'ftyp') {
      return { ext: 'mp4', mime: 'video/mp4' };
    }
    if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) {
      return { ext: 'webm', mime: 'video/webm' };
    }
    return null;
  }

  app.post(
    '/api/media/avatar',
    express.raw({
      type: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
      limit: '5mb',
    }),
    async (req, res) => {
      try {
        const body = req.body;
        if (!Buffer.isBuffer(body) || body.length === 0) {
          res.status(400).json({ error: 'Selecciona una imagen válida en formato JPG, PNG o WEBP.' });
          return;
        }
        if (body.length > 5 * 1024 * 1024) {
          res.status(413).json({ error: 'La fotografía supera el límite de 5 MB.' });
          return;
        }
        const detected = detectImageType(body);
        if (!detected) {
          res.status(400).json({ error: 'Formato no permitido. Usa una imagen JPG, PNG o WEBP válida.' });
          return;
        }
        const fileName = `${crypto.randomUUID()}.${detected.ext}`;
        const filePath = resolveSafeUploadPath(fileName);
        if (!filePath) {
          res.status(500).json({ error: 'No fue posible almacenar la fotografía.' });
          return;
        }
        await fs.promises.writeFile(filePath, body);
        res.status(201).json({
          url: `/api/media/${fileName}`,
          fileName,
          mimeType: detected.mime,
          size: body.length,
        });
      } catch (error) {
        console.error('POST /api/media/avatar failed:', error);
        res.status(500).json({ error: 'No fue posible guardar la fotografía.' });
      }
    },
  );

  app.post(
    '/api/media/video',
    express.raw({
      type: ['video/mp4', 'video/webm'],
      limit: '40mb',
    }),
    async (req, res) => {
      try {
        const body = req.body;
        if (!Buffer.isBuffer(body) || body.length === 0) {
          res.status(400).json({ error: 'Selecciona un video válido en formato MP4 o WEBM.' });
          return;
        }
        if (body.length > 40 * 1024 * 1024) {
          res.status(413).json({ error: 'El video supera el límite de 40 MB.' });
          return;
        }
        const detected = detectVideoType(body);
        if (!detected) {
          res.status(400).json({ error: 'Formato no permitido. Usa un video MP4 o WEBM válido.' });
          return;
        }
        const fileName = `${crypto.randomUUID()}.${detected.ext}`;
        const filePath = resolveSafeUploadPath(fileName);
        if (!filePath) {
          res.status(500).json({ error: 'No fue posible almacenar el video.' });
          return;
        }
        await fs.promises.writeFile(filePath, body);
        res.status(201).json({
          url: `/api/media/${fileName}`,
          fileName,
          mimeType: detected.mime,
          size: body.length,
        });
      } catch (error) {
        console.error('POST /api/media/video failed:', error);
        res.status(500).json({ error: 'No fue posible guardar el video.' });
      }
    },
  );

  app.get('/api/media/:fileName', async (req, res) => {
    try {
      const fileName = String(req.params.fileName || '');
      const filePath = resolveSafeUploadPath(fileName);
      if (!filePath) {
        res.status(400).json({ error: 'Nombre de archivo inválido.' });
        return;
      }
      let stat: fs.Stats;
      try {
        stat = await fs.promises.stat(filePath);
      } catch {
        res.status(404).json({ error: 'Archivo no encontrado.' });
        return;
      }

      const ext = path.extname(fileName).toLowerCase();
      const contentType = EXT_TO_MIME[ext] ?? 'application/octet-stream';
      const totalSize = stat.size;

      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('Accept-Ranges', 'bytes');

      const rangeHeader = req.headers.range;
      if (rangeHeader && /^bytes=\d*-\d*$/.test(rangeHeader)) {
        const [rawStart, rawEnd] = rangeHeader.replace('bytes=', '').split('-');
        const start = rawStart ? Number.parseInt(rawStart, 10) : 0;
        const end = rawEnd ? Number.parseInt(rawEnd, 10) : totalSize - 1;
        if (
          Number.isNaN(start) ||
          Number.isNaN(end) ||
          start < 0 ||
          end >= totalSize ||
          start > end
        ) {
          res.status(416).setHeader('Content-Range', `bytes */${totalSize}`).end();
          return;
        }
        res.status(206);
        res.setHeader('Content-Range', `bytes ${start}-${end}/${totalSize}`);
        res.setHeader('Content-Length', String(end - start + 1));
        res.setHeader('Content-Type', contentType);
        fs.createReadStream(filePath, { start, end }).pipe(res);
        return;
      }

      res.setHeader('Content-Length', String(totalSize));
      res.setHeader('Content-Type', contentType);
      fs.createReadStream(filePath).pipe(res);
    } catch (error) {
      console.error('GET /api/media/:fileName failed:', error);
      res.status(500).json({ error: 'No fue posible cargar el archivo.' });
    }
  });

  app.delete('/api/media/:fileName', async (req, res) => {
    try {
      const fileName = String(req.params.fileName || '');
      const filePath = resolveSafeUploadPath(fileName);
      if (!filePath) {
        res.status(400).json({ error: 'Nombre de archivo inválido.' });
        return;
      }
      try {
        await fs.promises.unlink(filePath);
      } catch (err: unknown) {
        const code = (err as NodeJS.ErrnoException)?.code;
        if (code !== 'ENOENT') throw err;
      }
      res.json({ deleted: true });
    } catch (error) {
      console.error('DELETE /api/media/:fileName failed:', error);
      res.status(500).json({ error: 'No fue posible eliminar el archivo.' });
    }
  });

  // ============================================================
  // VITE MIDDLEWARE (DEV) OR STATIC DIST SERVING (PROD)
  // ============================================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`ORBI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ORBI server:', err);
  process.exit(1);
});
