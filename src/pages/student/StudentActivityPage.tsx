import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, MonitorPlay, Trash2 } from 'lucide-react';
import {
  PrivateButton,
  PrivateConfirmInline,
  PrivateEmptyState,
  PrivatePageHeader,
  PrivateSegmentedTabs,
} from '../../components/private/PrivatePrimitives.tsx';
import { CommunityGroupModal } from '../../components/private/CommunityGroupModal.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useRouter } from '../../context/RouterContext.tsx';
import { getCommunitySpaceBySlug } from '../../data/orbiCommunity.ts';
import {
  formatMeetingDate,
  getUserMemberships,
  readAllMemberships,
  readCommunityGroups,
} from '../../lib/communityGroups.ts';
import { formatShortDate } from '../../lib/format.ts';
import type { CommunityGroupRecord } from '../../services/orbiDataService.ts';
import { StudentClassesAndCalendarPage } from './StudentCalendarPage.tsx';

type ActivityTab = 'clases' | 'comunidades' | 'solicitudes' | 'inscripciones';

const ACTIVITY_TABS: Array<{ id: ActivityTab; label: string }> = [
  { id: 'clases', label: 'Mis clases' },
  { id: 'comunidades', label: 'Mis comunidades' },
  { id: 'solicitudes', label: 'Mis solicitudes' },
  { id: 'inscripciones', label: 'Mis inscripciones' },
];

export function StudentActivityPage() {
  const { search, navigate } = useRouter();
  const {
    user,
    scheduledClasses,
    cancelScheduledClass,
    documentRequests,
    removeDocumentRequest,
    serviceRequests,
    removeServiceRequest,
  } = useAuth();

  const [tab, setTab] = useState<ActivityTab>('clases');
  const [showCalendarView, setShowCalendarView] = useState(false);
  const [confirmCancelClassId, setConfirmCancelClassId] = useState<string | null>(null);
  const [confirmDeleteRequest, setConfirmDeleteRequest] = useState<{
    kind: 'service' | 'document';
    id: string;
  } | null>(null);
  const [activeGroup, setActiveGroup] = useState<CommunityGroupRecord | null>(null);
  const [membershipVersion, setMembershipVersion] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(search);
    const paramTab = params.get('tab');
    if (
      paramTab === 'clases' ||
      paramTab === 'comunidades' ||
      paramTab === 'solicitudes' ||
      paramTab === 'inscripciones'
    ) {
      setTab(paramTab);
    }
  }, [search]);

  const communityGroups = useMemo(() => readCommunityGroups(), [membershipVersion]);
  const allMemberships = useMemo(() => readAllMemberships(), [membershipVersion]);
  const userMemberships = useMemo(
    () => getUserMemberships(user.email),
    [user.email, membershipVersion],
  );
  const membershipByGroupId = useMemo(
    () => new Map(userMemberships.map((m) => [m.groupId, m])),
    [userMemberships],
  );

  const myClubs = useMemo(
    () =>
      communityGroups
        .filter((g) => {
          const m = membershipByGroupId.get(g.id);
          return g.kind === 'permanent-club' && (m?.status === 'joined' || m?.status === 'pending');
        })
        .map((group) => ({ group, membership: membershipByGroupId.get(group.id)! })),
    [communityGroups, membershipByGroupId],
  );

  const myEvents = useMemo(
    () =>
      communityGroups
        .filter((g) => {
          const m = membershipByGroupId.get(g.id);
          return g.kind === 'scheduled-event' && (m?.status === 'joined' || m?.status === 'pending');
        })
        .map((group) => ({ group, membership: membershipByGroupId.get(group.id)! })),
    [communityGroups, membershipByGroupId],
  );

  const upcomingClasses = useMemo(
    () =>
      scheduledClasses
        .filter((c) => c.status === 'Programada' || c.status === 'Confirmada')
        .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)),
    [scheduledClasses],
  );

  const pastClasses = useMemo(
    () =>
      scheduledClasses
        .filter((c) => c.status === 'Completada' || c.status === 'Cancelada')
        .sort((a, b) => `${b.date} ${b.startTime}`.localeCompare(`${a.date} ${a.startTime}`)),
    [scheduledClasses],
  );

  const totalRequests = serviceRequests.length + documentRequests.length;

  return (
    <div className="space-y-8">
      <PrivatePageHeader
        breadcrumb={[{ label: 'Inicio', to: '/estudiante' }, { label: 'Mi actividad' }]}
        onNavigate={navigate}
        title="Mi actividad"
        subtitle="Consulta tus clases, comunidades, solicitudes de servicios e inscripciones desde un solo lugar."
      />

      <PrivateSegmentedTabs
        tabs={ACTIVITY_TABS}
        value={tab}
        onChange={(next) => {
          setTab(next);
          setShowCalendarView(false);
        }}
        ariaLabel="Secciones de Mi actividad"
      />

      {/* ================================================================= */}
      {/* TAB 1: MIS CLASES                                                 */}
      {/* ================================================================= */}
      {tab === 'clases' && (
        <section aria-label="Mis clases" className="space-y-6">
          {scheduledClasses.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[14px] text-[#5F5A66]">
                {upcomingClasses.length}{' '}
                {upcomingClasses.length === 1 ? 'clase próxima' : 'clases próximas'}
              </p>
              <PrivateButton
                variant="secondary"
                size="sm"
                onClick={() => setShowCalendarView((prev) => !prev)}
              >
                <Calendar className="w-4 h-4" />
                {showCalendarView ? 'Ver como listado' : 'Ver calendario'}
              </PrivateButton>
            </div>
          )}

          {showCalendarView ? (
            <StudentClassesAndCalendarPage />
          ) : scheduledClasses.length === 0 ? (
            <PrivateEmptyState
              title="Todavía no tienes clases programadas"
              description="Explora los perfiles de abogados y profesores registrados para agendar tu próxima sesión."
              action={
                <PrivateButton onClick={() => navigate('/estudiante/explorar')}>
                  Explorar profesores
                </PrivateButton>
              }
            />
          ) : (
            <div className="space-y-8">
              {upcomingClasses.length > 0 && (
                <div className="space-y-3">
                  <h2 className="orbi-private-serif text-[22px] font-medium text-[#1F1B24]">
                    Próximas sesiones
                  </h2>
                  <div className="divide-y divide-[#E7E4E0] border-t border-b border-[#E7E4E0]">
                    {upcomingClasses.map((cls) => (
                      <div key={cls.id} className="py-5 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-[16px] font-medium text-[#1F1B24]">
                                {cls.title}
                              </h3>
                              <span className="text-[14px] px-2.5 py-0.5 rounded-[8px] border bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]">
                                {cls.status}
                              </span>
                            </div>
                            <p className="text-[14px] text-[#5F5A66]">
                              {formatMeetingDate(cls.date, cls.startTime)} · {cls.professorName} ·{' '}
                              {cls.area}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 shrink-0">
                            <PrivateButton
                              size="sm"
                              onClick={() => navigate('/estudiante/aula')}
                            >
                              <MonitorPlay className="w-4 h-4" />
                              Entrar al aula
                            </PrivateButton>
                            <button
                              type="button"
                              onClick={() => setConfirmCancelClassId(cls.id)}
                              className="text-[14px] font-medium text-[#5F5A66] hover:text-[#991B1B] cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>

                        {confirmCancelClassId === cls.id && (
                          <PrivateConfirmInline
                            message="¿Cancelar esta reserva de clase?"
                            confirmLabel="Sí, cancelar"
                            onConfirm={() => {
                              cancelScheduledClass(cls.id);
                              setConfirmCancelClassId(null);
                            }}
                            onCancel={() => setConfirmCancelClassId(null)}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {pastClasses.length > 0 && (
                <div className="space-y-3">
                  <h2 className="orbi-private-serif text-[22px] font-medium text-[#1F1B24]">
                    Clases anteriores y canceladas
                  </h2>
                  <div className="divide-y divide-[#E7E4E0] border-t border-b border-[#E7E4E0]">
                    {pastClasses.map((cls) => (
                      <div
                        key={cls.id}
                        className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="space-y-0.5">
                          <h3 className="text-[15px] font-medium text-[#1F1B24]">{cls.title}</h3>
                          <p className="text-[14px] text-[#5F5A66]">
                            {formatMeetingDate(cls.date, cls.startTime)} · {cls.professorName}
                          </p>
                        </div>
                        <span
                          className={`text-[14px] px-2.5 py-0.5 rounded-[8px] border self-start sm:self-center ${
                            cls.status === 'Cancelada'
                              ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                              : 'bg-[#ECEAE5] border-[#E7E4E0] text-[#5F5A66]'
                          }`}
                        >
                          {cls.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* TAB 2: MIS COMUNIDADES (clubes permanentes)                       */}
      {/* ================================================================= */}
      {tab === 'comunidades' && (
        <section aria-label="Mis comunidades">
          {myClubs.length === 0 ? (
            <PrivateEmptyState
              title="Aún no perteneces a ningún espacio de ORBI"
              description="Descubre los clubes de estudio, clubes de lectura, mesas de discusión y laboratorios jurídicos disponibles."
              action={
                <PrivateButton onClick={() => navigate('/estudiante/comunidad')}>
                  Descubrir comunidad
                </PrivateButton>
              }
            />
          ) : (
            <div className="divide-y divide-[#E7E4E0] border-t border-b border-[#E7E4E0]">
              {myClubs.map(({ group, membership }) => {
                const space = getCommunitySpaceBySlug(group.spaceSlug);
                const nextMeeting = formatMeetingDate(group.nextMeetingDate, group.nextMeetingTime);
                const isPending = membership.status === 'pending';
                return (
                  <div
                    key={group.id}
                    className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-[16px] font-medium text-[#1F1B24]">{group.title}</h3>
                        <span
                          className={`text-[14px] px-2.5 py-0.5 rounded-[8px] border ${
                            isPending
                              ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                              : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                          }`}
                        >
                          {isPending ? 'Pendiente de aprobación' : 'Miembro'}
                        </span>
                      </div>
                      <p className="text-[14px] text-[#5F5A66]">
                        {space ? space.shortTitle : 'Comunidad'} · {group.area}
                        {nextMeeting ? ` · Próximo encuentro: ${nextMeeting}` : ` · ${group.meetingSchedule}`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveGroup(group)}
                      className="text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4 cursor-pointer self-start sm:self-center shrink-0"
                    >
                      Ver club
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* TAB 3: MIS SOLICITUDES (servicios + documentos reutilizados)      */}
      {/* ================================================================= */}
      {tab === 'solicitudes' && (
        <section aria-label="Mis solicitudes" className="space-y-6">
          {totalRequests === 0 ? (
            <PrivateEmptyState
              title="Todavía no tienes solicitudes activas"
              description="Cuando solicites una asesoría jurídica o la elaboración o revisión de un documento, podrás seguir su estado aquí."
              action={
                <>
                  <PrivateButton onClick={() => navigate('/estudiante/servicios')}>
                    Explorar servicios
                  </PrivateButton>
                  <PrivateButton
                    variant="secondary"
                    onClick={() => navigate('/estudiante/documentos')}
                  >
                    Solicitar documento
                  </PrivateButton>
                </>
              }
            />
          ) : (
            <div className="space-y-8">
              {serviceRequests.length > 0 && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="orbi-private-serif text-[22px] font-medium text-[#1F1B24]">
                      Asesorías y servicios
                    </h2>
                    <button
                      type="button"
                      onClick={() => navigate('/estudiante/servicios')}
                      className="text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Nueva solicitud
                    </button>
                  </div>

                  <div className="divide-y divide-[#E7E4E0] border-t border-b border-[#E7E4E0]">
                    {serviceRequests.map((req) => (
                      <div key={req.id} className="py-5 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div className="space-y-1 min-w-0">
                            <p className="text-[14px] text-[#5F5A66]">
                              {req.categoryTitle} · {req.area} · {formatShortDate(req.createdAt)}
                              {req.preferredLawyerName ? ` · Con ${req.preferredLawyerName}` : ''}
                            </p>
                            <h3 className="text-[16px] font-medium text-[#1F1B24]">{req.title}</h3>
                            <p className="text-[14px] text-[#5F5A66] leading-[1.6]">{req.summary}</p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-[14px] px-2.5 py-0.5 rounded-[8px] border bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]">
                              {req.status}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDeleteRequest({ kind: 'service', id: req.id })
                              }
                              aria-label={`Eliminar solicitud ${req.title}`}
                              className="p-1.5 rounded-[8px] text-[#5F5A66] hover:text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        {confirmDeleteRequest?.kind === 'service' &&
                          confirmDeleteRequest.id === req.id && (
                            <PrivateConfirmInline
                              message="¿Eliminar esta solicitud de servicio?"
                              onConfirm={() => {
                                removeServiceRequest(req.id);
                                setConfirmDeleteRequest(null);
                              }}
                              onCancel={() => setConfirmDeleteRequest(null)}
                            />
                          )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {documentRequests.length > 0 && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="orbi-private-serif text-[22px] font-medium text-[#1F1B24]">
                      Documentos jurídicos
                    </h2>
                    <button
                      type="button"
                      onClick={() => navigate('/estudiante/documentos')}
                      className="text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Gestionar documentos
                    </button>
                  </div>

                  <div className="divide-y divide-[#E7E4E0] border-t border-b border-[#E7E4E0]">
                    {documentRequests.map((doc) => (
                      <div key={doc.id} className="py-5 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div className="space-y-1 min-w-0">
                            <p className="text-[14px] text-[#5F5A66]">
                              {doc.documentType} · {doc.area} · {formatShortDate(doc.createdAt)}
                            </p>
                            <h3 className="text-[16px] font-medium text-[#1F1B24]">{doc.title}</h3>
                            <p className="text-[14px] text-[#5F5A66] leading-[1.6]">{doc.summary}</p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-[14px] px-2.5 py-0.5 rounded-[8px] border bg-[#ECEAE5] border-[#E7E4E0] text-[#1F1B24]">
                              Prioridad {doc.urgency.toLowerCase()}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDeleteRequest({ kind: 'document', id: doc.id })
                              }
                              aria-label={`Eliminar solicitud ${doc.title}`}
                              className="p-1.5 rounded-[8px] text-[#5F5A66] hover:text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        {confirmDeleteRequest?.kind === 'document' &&
                          confirmDeleteRequest.id === doc.id && (
                            <PrivateConfirmInline
                              message="¿Eliminar esta solicitud de documento?"
                              onConfirm={() => {
                                removeDocumentRequest(doc.id);
                                setConfirmDeleteRequest(null);
                              }}
                              onCancel={() => setConfirmDeleteRequest(null)}
                            />
                          )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* TAB 4: MIS INSCRIPCIONES (charlas, talleres, seminarios, eventos) */}
      {/* ================================================================= */}
      {tab === 'inscripciones' && (
        <section aria-label="Mis inscripciones">
          {myEvents.length === 0 ? (
            <PrivateEmptyState
              title="Todavía no tienes inscripciones en eventos"
              description="Cuando te inscribas en seminarios, talleres prácticos, charlas o mentorías grupales, aparecerán aquí."
              action={
                <PrivateButton onClick={() => navigate('/estudiante/comunidad')}>
                  Descubrir comunidad
                </PrivateButton>
              }
            />
          ) : (
            <div className="divide-y divide-[#E7E4E0] border-t border-b border-[#E7E4E0]">
              {myEvents.map(({ group, membership }) => {
                const space = getCommunitySpaceBySlug(group.spaceSlug);
                const nextMeeting = formatMeetingDate(group.nextMeetingDate, group.nextMeetingTime);
                const isPending = membership.status === 'pending';
                return (
                  <div
                    key={group.id}
                    className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-[16px] font-medium text-[#1F1B24]">{group.title}</h3>
                        <span
                          className={`text-[14px] px-2.5 py-0.5 rounded-[8px] border ${
                            isPending
                              ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                              : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                          }`}
                        >
                          {isPending ? 'Pendiente de aprobación' : 'Inscrito'}
                        </span>
                      </div>
                      <p className="text-[14px] text-[#5F5A66]">
                        {space ? space.shortTitle : 'Evento'} · {group.area}
                        {nextMeeting ? ` · ${nextMeeting}` : ` · ${group.meetingSchedule}`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveGroup(group)}
                      className="text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4 cursor-pointer self-start sm:self-center shrink-0"
                    >
                      Ver detalle
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {activeGroup && (
        <CommunityGroupModal
          group={activeGroup}
          userEmail={user.email}
          allMemberships={allMemberships}
          membership={membershipByGroupId.get(activeGroup.id)}
          onClose={() => setActiveGroup(null)}
          onMembershipsChange={() => setMembershipVersion((v) => v + 1)}
        />
      )}
    </div>
  );
}
