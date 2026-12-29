import React, { useState } from 'react';
import { Calendar, Clock, ExternalLink, MapPin, Users, X } from 'lucide-react';
import { getCommunitySpaceBySlug } from '../../data/orbiCommunity.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import {
  formatMeetingDate,
  getAvailabilityStatus,
  getJoinActionLabel,
  getRemainingSpots,
  joinCommunityGroup,
  leaveCommunityGroup,
} from '../../lib/communityGroups.ts';
import type {
  CommunityAvailabilityStatus,
  CommunityGroupRecord,
  CommunityMembership,
} from '../../services/orbiDataService.ts';
import {
  PrivateButton,
  PrivateConfirmInline,
  PrivateFeedbackBanner,
} from './PrivatePrimitives.tsx';

function getAvailabilityBadgeClass(status: CommunityAvailabilityStatus): string {
  switch (status) {
    case 'Inscripciones abiertas':
      return 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]';
    case 'Próximamente':
      return 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]';
    case 'Cupos agotados':
    case 'Inscripciones cerradas':
      return 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]';
  }
}

export function CommunityGroupModal({
  group,
  userEmail,
  allMemberships,
  membership,
  onClose,
  onMembershipsChange,
}: {
  group: CommunityGroupRecord;
  userEmail: string;
  allMemberships: CommunityMembership[];
  membership?: CommunityMembership;
  onClose: () => void;
  onMembershipsChange: () => void;
}) {
  const { addNotification } = useAuth();
  const [error, setError] = useState('');
  const [justJoined, setJustJoined] = useState<'joined' | 'pending' | null>(null);
  const [confirmLeave, setConfirmLeave] = useState(false);

  const space = getCommunitySpaceBySlug(group.spaceSlug);
  const availability = getAvailabilityStatus(group, allMemberships);
  const remainingSpots = getRemainingSpots(group, allMemberships);
  const isJoined = membership?.status === 'joined';
  const isPending = membership?.status === 'pending';
  const isRejected = membership?.status === 'rejected';
  const nextMeetingLabel = formatMeetingDate(group.nextMeetingDate, group.nextMeetingTime);
  const isEvent = group.kind === 'scheduled-event';
  const actionLabel = getJoinActionLabel(group, availability);

  const canSubmit = availability === 'Inscripciones abiertas';

  const handleJoin = () => {
    setError('');
    const result = joinCommunityGroup(group, userEmail);
    if (!result.ok) {
      setError(result.error ?? 'No fue posible completar tu solicitud.');
      return;
    }
    if (result.membership?.status === 'joined') {
      setJustJoined('joined');
      addNotification({
        eventKey: `comm-joined-${group.id}`,
        category: 'community',
        title: isEvent ? 'Inscripción confirmada' : 'Te uniste a un grupo',
        detail: isEvent
          ? `Tu inscripción en «${group.title}» quedó confirmada.`
          : `Ahora eres miembro de «${group.title}».`,
        linkUrl: isEvent
          ? '/estudiante/mi-actividad?tab=inscripciones'
          : '/estudiante/mi-actividad?tab=comunidades',
      });
    } else if (result.membership?.status === 'pending') {
      setJustJoined('pending');
      addNotification({
        eventKey: `comm-pending-${group.id}`,
        category: 'community',
        title: 'Solicitud de ingreso enviada',
        detail: `Tu solicitud para «${group.title}» está pendiente de aprobación.`,
        linkUrl: isEvent
          ? '/estudiante/mi-actividad?tab=inscripciones'
          : '/estudiante/mi-actividad?tab=comunidades',
      });
    }
    onMembershipsChange();
  };

  const handleConfirmLeave = () => {
    leaveCommunityGroup(group.id, userEmail);
    setConfirmLeave(false);
    setJustJoined(null);
    onMembershipsChange();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1B24]/45"
      role="dialog"
      aria-modal="true"
      aria-label={group.title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-[8px] bg-[#FAFAF8] border border-[#E7E4E0] overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 p-6 bg-white border-b border-[#E7E4E0] shrink-0">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[14px]">
              <span className="text-[#5F5A66]">
                {space ? space.shortTitle : 'Comunidad'} · {group.area}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-[8px] border text-[14px] ${getAvailabilityBadgeClass(availability)}`}
              >
                {availability}
              </span>
            </div>
            <h2 className="orbi-private-serif text-[24px] font-medium text-[#1F1B24] leading-tight">
              {group.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar actividad"
            className="p-1.5 rounded-[8px] text-[#5F5A66] hover:text-[#1F1B24] hover:bg-[#ECEAE5] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto">
          {(justJoined === 'joined' || isJoined) && (
            <PrivateFeedbackBanner
              tone="success"
              title={isEvent ? 'Inscripción confirmada' : 'Ya formas parte de este espacio'}
              description={
                nextMeetingLabel
                  ? `Próximo encuentro: ${nextMeetingLabel}.`
                  : 'Puedes consultar el estado y acceso en Mi actividad.'
              }
            />
          )}

          {(justJoined === 'pending' || isPending) && (
            <PrivateFeedbackBanner
              tone="warning"
              title="Solicitud pendiente de aprobación"
              description="Tu solicitud quedó registrada. El organizador deberá aprobar tu ingreso para confirmar tu participación."
            />
          )}

          {isRejected && (
            <PrivateFeedbackBanner
              tone="error"
              title="Solicitud no aprobada"
              description="En esta ocasión tu ingreso a esta actividad no fue aprobado."
            />
          )}

          {error && (
            <PrivateFeedbackBanner
              tone="error"
              title="No fue posible continuar"
              description={error}
              onDismiss={() => setError('')}
            />
          )}

          <div className="space-y-3">
            <p className="text-[15px] text-[#1F1B24] leading-[1.6]">{group.description}</p>
            {group.objective && (
              <p className="text-[14px] text-[#5F5A66] leading-[1.6]">
                <strong className="font-medium text-[#1F1B24]">Objetivo:</strong> {group.objective}
              </p>
            )}
            {group.audience && (
              <p className="text-[14px] text-[#5F5A66] leading-[1.6]">
                <strong className="font-medium text-[#1F1B24]">Dirigida a:</strong> {group.audience}
              </p>
            )}
            {group.requirements && (
              <p className="text-[14px] text-[#5F5A66] leading-[1.6]">
                <strong className="font-medium text-[#1F1B24]">Requisitos:</strong>{' '}
                {group.requirements}
              </p>
            )}
          </div>

          <div className="border-t border-b border-[#E7E4E0] py-4 space-y-3 text-[14px]">
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#5F5A66] mt-0.5 shrink-0" strokeWidth={1.6} />
              <div>
                <p className="font-medium text-[#1F1B24]">
                  {isEvent ? 'Fecha y horario' : 'Cuándo se reúne'}
                </p>
                <p className="text-[#5F5A66]">{group.meetingSchedule}</p>
              </div>
            </div>

            {nextMeetingLabel && (
              <div className="flex items-start gap-3">
                <Calendar className="w-4 h-4 text-[#5F5A66] mt-0.5 shrink-0" strokeWidth={1.6} />
                <div className="space-y-1">
                  <p className="font-medium text-[#1F1B24]">Próximo encuentro</p>
                  <p className="text-[#5F5A66]">{nextMeetingLabel}</p>
                  {isJoined && group.nextMeetingUrl && (
                    <a
                      href={group.nextMeetingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4"
                    >
                      Entrar al espacio del encuentro
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            )}

            {group.modality && (
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#5F5A66] mt-0.5 shrink-0" strokeWidth={1.6} />
                <p className="text-[#5F5A66]">
                  <span className="font-medium text-[#1F1B24]">Modalidad:</span> {group.modality}
                </p>
              </div>
            )}

            <div className="flex items-start gap-3">
              <Users className="w-4 h-4 text-[#5F5A66] mt-0.5 shrink-0" strokeWidth={1.6} />
              <div className="space-y-0.5 text-[#5F5A66]">
                <p>
                  <span className="font-medium text-[#1F1B24]">Tipo:</span>{' '}
                  {isEvent ? 'Evento con fecha específica' : 'Club permanente'}
                </p>
                <p>
                  <span className="font-medium text-[#1F1B24]">Acceso:</span>{' '}
                  {group.isFree ? 'Gratis' : group.priceLabel || 'Con costo'}
                </p>
                {remainingSpots !== null && (
                  <p>
                    <span className="font-medium text-[#1F1B24]">Cupos disponibles:</span>{' '}
                    {remainingSpots} de {group.maxSpots}
                  </p>
                )}
                {group.requiresApproval && (
                  <p>
                    <span className="font-medium text-[#1F1B24]">Ingreso:</span> Requiere
                    aprobación del organizador
                  </p>
                )}
                {group.organizerName && (
                  <p>
                    <span className="font-medium text-[#1F1B24]">Organiza:</span>{' '}
                    {group.organizerName}
                  </p>
                )}
              </div>
            </div>
          </div>

          {confirmLeave && (
            <PrivateConfirmInline
              message={
                isPending
                  ? '¿Cancelar tu solicitud de ingreso?'
                  : isEvent
                    ? '¿Cancelar tu inscripción a este evento?'
                    : '¿Salir de este grupo?'
              }
              confirmLabel="Sí, confirmar"
              onConfirm={handleConfirmLeave}
              onCancel={() => setConfirmLeave(false)}
            />
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            {(isJoined || isPending) && !confirmLeave && (
              <PrivateButton variant="secondary" size="sm" onClick={() => setConfirmLeave(true)}>
                {isPending
                  ? 'Cancelar solicitud'
                  : isEvent
                    ? 'Cancelar inscripción'
                    : 'Salir del grupo'}
              </PrivateButton>
            )}

            {!isJoined && !isPending && !isRejected && (
              <PrivateButton disabled={!canSubmit} onClick={handleJoin}>
                {actionLabel}
              </PrivateButton>
            )}

            <PrivateButton variant="secondary" size="sm" onClick={onClose}>
              Cerrar
            </PrivateButton>
          </div>
        </div>
      </div>
    </div>
  );
}
