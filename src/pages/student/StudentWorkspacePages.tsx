import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  Compass,
  FileText,
  MessageSquare,
  MonitorPlay,
  Plus,
  Search,
  Trash2,
  UserCircle,
  Users,
} from 'lucide-react';
import {
  OrbiButton,
  OrbiConfirmInline,
  OrbiEmptyState,
  OrbiFeedbackBanner,
  OrbiFilterChips,
  OrbiPageHeader,
  OrbiPanel,
  OrbiProgressBar,
  OrbiSegmentedTabs,
} from '../../components/ui/OrbiPrimitives.tsx';
import { ProfilePhotoField } from '../../components/profile/ProfilePhotoField.tsx';
import { CommunitySpacesGrid } from '../community/CommunitySpacePages.tsx';
import { StudentDashboardPage } from './StudentDashboardPage.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useRouter } from '../../context/RouterContext.tsx';
import {
  ORBI_DOCUMENT_TYPES,
  ORBI_LEGAL_SERVICE_CATEGORIES,
} from '../../data/orbiInstitutional.ts';
import { formatShortDate, LEGAL_AREAS } from '../../lib/format.ts';
import { orbiDataService } from '../../services/orbiDataService.ts';

/* ------------------------------------------------------------------ */
/* 1. /estudiante                                                      */
/* ------------------------------------------------------------------ */
export function StudentOverviewPage() {
  return <StudentDashboardPage />;
}

/* ------------------------------------------------------------------ */
/* 2. /estudiante/explorar                                             */
/* ------------------------------------------------------------------ */
export function StudentExplorePage() {
  const { navigate } = useRouter();
  const [selectedArea, setSelectedArea] = useState('Todas');
  const [query, setQuery] = useState('');

  const directory = orbiDataService.getDirectoryCatalog({ area: selectedArea, query });
  const hasFilters = selectedArea !== 'Todas' || query.trim().length > 0;

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/estudiante' }, { label: 'Explorar' }]}
        onNavigate={navigate}
        kicker="Aprendizaje"
        title="Explorar profesores y materias jurídicas"
        subtitle="Filtra por área del Derecho o palabra clave mientras se incorporan los primeros docentes verificados."
      />

      <OrbiPanel className="space-y-4">
        <div className="relative">
          <label htmlFor="student-explore-search" className="sr-only">
            Filtrar por materia, área del derecho o tema
          </label>
          <Search className="w-4 h-4 text-[#8B6CE8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="student-explore-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar por materia, área del derecho o tema..."
            className="orbi-input w-full pl-10 pr-3.5 py-2.5 text-sm text-[#1A0B2E]"
          />
        </div>
        <OrbiFilterChips items={LEGAL_AREAS} value={selectedArea} onChange={setSelectedArea} />
        {hasFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EFE9F8] text-sm text-[#43076E]">
            <span>
              Filtros activos:{' '}
              {selectedArea !== 'Todas' && <strong>{selectedArea}</strong>}
              {selectedArea !== 'Todas' && query.trim() ? ' · ' : ''}
              {query.trim() && <strong>“{query.trim()}”</strong>}
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedArea('Todas');
                setQuery('');
              }}
              className="font-medium underline underline-offset-2 hover:text-[#C026D3] cursor-pointer"
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </OrbiPanel>

      <OrbiEmptyState
        icon={<Compass className="w-4 h-4" />}
        title="Directorio en preparación"
        description={directory.emptyMessage}
        action={
          <>
            <OrbiButton onClick={() => navigate('/estudiante/aula')}>
              Ir al aula virtual
            </OrbiButton>
            <OrbiButton variant="secondary" onClick={() => navigate('/estudiante/documentos')}>
              Solicitar documento
            </OrbiButton>
          </>
        }
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. /estudiante/mis-clases                                           */
/* ------------------------------------------------------------------ */
export function StudentClassesPage() {
  const { scheduledClasses } = useAuth();
  const { navigate } = useRouter();
  const [tab, setTab] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming');

  const tabTitles = {
    upcoming: 'Todavía no tienes clases programadas',
    completed: 'Aún no registras clases completadas',
    cancelled: 'No tienes clases canceladas',
  };

  const filtered = scheduledClasses
    .filter((item) => {
      if (tab === 'upcoming') {
        return item.status === 'Programada' || item.status === 'Confirmada';
      }
      if (tab === 'completed') {
        return item.status === 'Completada';
      }
      return item.status === 'Cancelada';
    })
    .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/estudiante' }, { label: 'Mis clases' }]}
        onNavigate={navigate}
        kicker="Aprendizaje"
        title="Mis clases y tutorías"
        subtitle="Consulta tus próximas sesiones virtuales, historial académico y acceso a tu calendario."
        actions={
          <OrbiButton onClick={() => navigate('/estudiante/calendario')}>
            <Calendar className="w-4 h-4" />
            Ver calendario
          </OrbiButton>
        }
      />

      <OrbiSegmentedTabs
        ariaLabel="Estado de clases"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'upcoming', label: 'Próximas' },
          { id: 'completed', label: 'Completadas' },
          { id: 'cancelled', label: 'Canceladas' },
        ]}
      />

      {filtered.length === 0 ? (
        <OrbiEmptyState
          icon={<BookOpen className="w-4 h-4" />}
          title={tabTitles[tab]}
          description="Cuando reserves una sesión con un profesor verificado, aparecerá organizada en esta sección y en tu calendario."
          action={
            <OrbiButton variant="secondary" onClick={() => navigate('/estudiante/explorar')}>
              Explorar áreas jurídicas
            </OrbiButton>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <OrbiPanel
              key={item.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-sm font-medium text-[#55087C]">
                  {item.status} · {item.area}
                </p>
                <h3 className="font-display text-[20px] font-semibold text-[#1A0B2E]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#5B526B] tabular-nums">
                  {item.date} · {item.startTime}
                  {item.durationMinutes ? ` · ${item.durationMinutes} min` : ''} · {item.professorName}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <OrbiButton
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate('/estudiante/calendario')}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Calendario
                </OrbiButton>
                {(item.status === 'Programada' || item.status === 'Confirmada') && (
                  <OrbiButton
                    size="sm"
                    onClick={() => navigate(`/estudiante/aula?clase=${encodeURIComponent(item.id)}`)}
                  >
                    <MonitorPlay className="w-3.5 h-3.5" />
                    Entrar al aula
                  </OrbiButton>
                )}
              </div>
            </OrbiPanel>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. /estudiante/servicios                                            */
/* ------------------------------------------------------------------ */
export function StudentServicesPage() {
  const { navigate } = useRouter();

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/estudiante' }, { label: 'Servicios' }]}
        onNavigate={navigate}
        kicker="Servicios"
        title="Servicios jurídicos y acompañamiento"
        subtitle="Conoce las modalidades de asesoría jurídica, mentoría y elaboración documental disponibles en la plataforma."
        actions={
          <OrbiButton onClick={() => navigate('/estudiante/documentos')}>
            Solicitar documento
          </OrbiButton>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {ORBI_LEGAL_SERVICE_CATEGORIES.map((srv) => (
          <OrbiPanel key={srv.id} className="flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#55087C]">
                  {srv.audience}
                </span>
                <Briefcase className="w-4 h-4 text-[#8B6CE8]" />
              </div>
              <h2 className="font-display text-[22px] font-semibold leading-[1.2] tracking-[-0.018em] text-[#1A0B2E]">
                {srv.title}
              </h2>
              <p className="text-[15.5px] sm:text-[16px] text-[#4E455F] leading-[1.6]">
                {srv.summary}
              </p>
              <p className="text-sm text-[#6E6480] pt-1 leading-relaxed">
                {srv.deliverables.join(' · ')}
              </p>
            </div>

            <div className="pt-3 border-t border-[#EFE9F8]">
              <button
                type="button"
                onClick={() =>
                  navigate(
                    srv.id === 'documentos-minutas'
                      ? '/estudiante/documentos'
                      : '/estudiante/explorar',
                  )
                }
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#43076E] hover:text-[#C026D3] transition-colors cursor-pointer"
              >
                {srv.id === 'documentos-minutas'
                  ? 'Registrar solicitud documental'
                  : 'Explorar área jurídica'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </OrbiPanel>
        ))}
      </div>

      <OrbiEmptyState
        icon={<Briefcase className="w-4 h-4" />}
        title="Profesionales en proceso de vinculación"
        description="Próximamente podrás solicitar asesorías directas con abogados verificados desde este espacio."
        action={
          <OrbiButton variant="secondary" onClick={() => navigate('/estudiante/documentos')}>
            Ir a documentos jurídicos
          </OrbiButton>
        }
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. /estudiante/documentos                                           */
/* ------------------------------------------------------------------ */
export function StudentDocumentsPage() {
  const { documentRequests, addDocumentRequest, removeDocumentRequest, user } = useAuth();
  const { navigate } = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [documentType, setDocumentType] = useState(ORBI_DOCUMENT_TYPES[0].title);
  const [area, setArea] = useState('Derecho Constitucional');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [contactEmail, setContactEmail] = useState(user.email || '');
  const [urgency, setUrgency] = useState<'Normal' | 'Prioritaria'>('Normal');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title.trim() || !summary.trim()) {
      setError('Escribe un asunto y una breve descripción para registrar la solicitud.');
      return;
    }
    if (contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setError('El correo de contacto no tiene un formato válido.');
      return;
    }
    addDocumentRequest({
      documentType,
      area,
      title: title.trim(),
      summary: summary.trim(),
      contactEmail: contactEmail.trim() || 'Sin correo especificado',
      urgency,
    });
    setNotice(`Solicitud guardada: “${title.trim()}”.`);
    setTitle('');
    setSummary('');
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/estudiante' }, { label: 'Documentos' }]}
        onNavigate={navigate}
        kicker="Documentos jurídicos"
        title="Mis solicitudes de documentos"
        subtitle="Registra requerimientos de minutas, derechos de petición o conceptos y organízalos en un solo listado."
        actions={
          <OrbiButton onClick={() => setShowForm((prev) => !prev)}>
            <Plus className="w-4 h-4" />
            {showForm ? 'Cerrar formulario' : 'Nueva solicitud'}
          </OrbiButton>
        }
      />

      {notice && (
        <OrbiFeedbackBanner
          tone="success"
          title={notice}
          description="El borrador quedó guardado temporalmente en tu sesión."
          onDismiss={() => setNotice(null)}
        />
      )}

      {showForm && (
        <OrbiPanel kicker="Nuevo requerimiento" title="Registrar solicitud de documento">
          <form onSubmit={handleCreate} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="sdoc-type" className="text-[15px] font-medium text-[#1A0B2E]">
                  Tipo
                </label>
                <select
                  id="sdoc-type"
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
                >
                  {ORBI_DOCUMENT_TYPES.map((item) => (
                    <option key={item.id} value={item.title}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="sdoc-area" className="text-[15px] font-medium text-[#1A0B2E]">
                  Área jurídica
                </label>
                <select
                  id="sdoc-area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
                >
                  {LEGAL_AREAS.filter((a) => a !== 'Todas').map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="sdoc-urgency" className="text-[15px] font-medium text-[#1A0B2E]">
                  Prioridad
                </label>
                <select
                  id="sdoc-urgency"
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as 'Normal' | 'Prioritaria')}
                  className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
                >
                  <option value="Normal">Normal</option>
                  <option value="Prioritaria">Prioritaria</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="sdoc-title" className="text-[15px] font-medium text-[#1A0B2E]">
                  Asunto *
                </label>
                <input
                  id="sdoc-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. Revisión de contrato de arrendamiento"
                  className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="sdoc-email" className="text-[15px] font-medium text-[#1A0B2E]">
                  Correo de contacto
                </label>
                <input
                  id="sdoc-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sdoc-summary" className="text-[15px] font-medium text-[#1A0B2E]">
                Descripción del caso *
              </label>
              <textarea
                id="sdoc-summary"
                rows={3}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Hechos y objetivos principales del documento..."
                className="orbi-input w-full px-3 py-2 text-sm text-[#1A0B2E]"
              />
            </div>

            {error && (
              <OrbiFeedbackBanner
                tone="error"
                title="Revisa los campos obligatorios"
                description={error}
                onDismiss={() => setError('')}
              />
            )}

            <div className="flex flex-wrap gap-2.5">
              <OrbiButton type="submit">Guardar solicitud</OrbiButton>
              <OrbiButton type="button" variant="secondary" onClick={() => setShowForm(false)}>
                Cancelar
              </OrbiButton>
            </div>
          </form>
        </OrbiPanel>
      )}

      {documentRequests.length === 0 ? (
        <OrbiEmptyState
          icon={<FileText className="w-4 h-4" />}
          title="Todavía no has registrado solicitudes de documentos"
          description="Cuando envíes un requerimiento desde aquí o desde Solicitar documento, aparecerá organizado en este listado."
          action={
            <OrbiButton onClick={() => setShowForm(true)}>
              <Plus className="w-4 h-4" />
              Crear solicitud ahora
            </OrbiButton>
          }
        />
      ) : (
        <div className="space-y-3">
          {documentRequests.map((req) => (
            <OrbiPanel key={req.id} className="p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5 text-sm text-[#6E6480]">
                    <span className="font-medium text-[#43076E]">{req.documentType}</span>
                    <span aria-hidden="true">·</span>
                    <span>{req.area}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatShortDate(req.createdAt)}</span>
                  </div>
                  <h3 className="font-display text-[20px] font-semibold leading-[1.22] tracking-[-0.016em] text-[#1A0B2E]">
                    {req.title}
                  </h3>
                  <p className="text-[15.5px] text-[#4E455F] leading-relaxed">{req.summary}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-medium text-[#55087C] whitespace-nowrap">
                    Prioridad {req.urgency.toLowerCase()}
                  </span>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(req.id)}
                    aria-label={`Eliminar solicitud ${req.title}`}
                    title="Eliminar solicitud"
                    className="p-1.5 text-[#5B526B] hover:text-red-600 hover:bg-red-50 rounded-[4px] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {confirmDeleteId === req.id && (
                <OrbiConfirmInline
                  message="¿Eliminar este borrador de solicitud?"
                  onConfirm={() => {
                    removeDocumentRequest(req.id);
                    setConfirmDeleteId(null);
                    setNotice('Solicitud eliminada del listado.');
                  }}
                  onCancel={() => setConfirmDeleteId(null)}
                />
              )}
            </OrbiPanel>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 7. /estudiante/comunidad                                            */
/* ------------------------------------------------------------------ */
export function StudentCommunityPage() {
  const { navigate } = useRouter();
  const community = orbiDataService.getCommunitySpaces();

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/estudiante' }, { label: 'Comunidad' }]}
        onNavigate={navigate}
        kicker="Comunidad"
        title="Comunidad académica ORBI"
        subtitle="Recorre los ocho espacios colaborativos diseñados para el estudio, la lectura y el debate jurídico."
      />

      <CommunitySpacesGrid basePath="/estudiante/comunidad" onNavigate={navigate} />

      <OrbiEmptyState
        visualVariant="prism"
        icon={<Users className="w-4 h-4" />}
        title="Comunidad en construcción"
        description={community.emptyMessage}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 8. /estudiante/mensajes                                             */
/* ------------------------------------------------------------------ */
export function StudentMessagesPage() {
  const { navigate } = useRouter();
  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/estudiante' }, { label: 'Mensajes' }]}
        onNavigate={navigate}
        kicker="Comunicación"
        title="Mensajes"
        subtitle="Bandeja directa para coordinar sesiones, consultas previas y seguimiento con tus profesores."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <OrbiPanel className="lg:col-span-4 space-y-3" title="Conversaciones">
          <div className="py-10 text-center space-y-2">
            <MessageSquare className="w-5 h-5 text-[#8B6CE8] mx-auto" />
            <p className="text-sm text-[#5B526B]">No hay hilos activos todavía.</p>
          </div>
        </OrbiPanel>

        <div className="lg:col-span-8">
          <OrbiEmptyState
            icon={<MessageSquare className="w-4 h-4" />}
            title="Sin conversaciones registradas"
            description="Aquí aparecerán tus conversaciones con profesores y profesionales cuando comiences una clase o consulta."
          />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 9. /estudiante/perfil                                               */
/* ------------------------------------------------------------------ */
export function StudentProfilePage() {
  const { user, studentProfile, updateStudentProfile, updateDisplayName } = useAuth();
  const { navigate } = useRouter();
  const [fullName, setFullName] = useState(user.fullName);
  const [university, setUniversity] = useState(studentProfile.university);
  const [semester, setSemester] = useState(studentProfile.semester);
  const [city, setCity] = useState(studentProfile.city);
  const [bio, setBio] = useState(studentProfile.bio);
  const [interests, setInterests] = useState<string[]>(studentProfile.interests);
  const [saved, setSaved] = useState(false);

  const completedFields = [
    fullName.trim(),
    university.trim(),
    semester.trim(),
    city.trim(),
    interests.length > 0 ? 'ok' : '',
  ].filter(Boolean).length;

  const toggleInterest = (area: string) => {
    setInterests((prev) =>
      prev.includes(area) ? prev.filter((item) => item !== area) : [...prev, area],
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim()) {
      updateDisplayName(fullName.trim());
    }
    updateStudentProfile({ university, semester, city, bio, interests });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/estudiante' }, { label: 'Perfil' }]}
        onNavigate={navigate}
        title="Perfil de estudiante"
        subtitle="Tu fotografía y datos académicos."
      />

      {/* Profile Photo Panel — Student ONLY (no video section) */}
      <OrbiPanel>
        <ProfilePhotoField
          displayName={fullName || user.fullName}
          fallbackInitials="ES"
          avatarUrl={studentProfile.avatarUrl}
          avatarFileName={studentProfile.avatarFileName}
          onSave={(media) =>
            updateStudentProfile({
              avatarUrl: media?.url ?? '',
              avatarFileName: media?.fileName ?? '',
            })
          }
        />
      </OrbiPanel>

      <OrbiPanel>
        <div className="mb-6 pb-5 border-b border-[#EFE9F8]">
          <OrbiProgressBar
            completed={completedFields}
            total={5}
            label="Progreso del perfil"
          />
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label htmlFor="st-fullname" className="text-[15px] font-medium text-[#1A0B2E]">
                Nombre completo
              </label>
              <input
                id="st-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Tu nombre completo"
                className="orbi-input w-full px-4 py-3 text-[16px] text-[#1A0B2E]"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="st-university" className="text-[15px] font-medium text-[#1A0B2E]">
                Universidad
              </label>
              <input
                id="st-university"
                type="text"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                placeholder="Nombre de tu facultad o universidad"
                className="orbi-input w-full px-4 py-3 text-[16px] text-[#1A0B2E]"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="st-semester" className="text-[15px] font-medium text-[#1A0B2E]">
                Semestre o nivel
              </label>
              <input
                id="st-semester"
                type="text"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                placeholder="Ej. 6.º semestre"
                className="orbi-input w-full px-4 py-3 text-[16px] text-[#1A0B2E]"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="st-city" className="text-[15px] font-medium text-[#1A0B2E]">
                Ciudad
              </label>
              <input
                id="st-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Ciudad de residencia"
                className="orbi-input w-full px-4 py-3 text-[16px] text-[#1A0B2E]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="st-bio" className="text-[15px] font-medium text-[#1A0B2E]">
              Presentación breve
            </label>
            <textarea
              id="st-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Áreas o exámenes que deseas fortalecer..."
              className="orbi-input w-full px-4 py-3 text-[16px] text-[#1A0B2E]"
            />
          </div>

          <fieldset className="space-y-2.5">
            <legend className="text-[15px] font-medium text-[#1A0B2E]">Áreas de interés</legend>
            <div className="flex flex-wrap gap-2">
              {LEGAL_AREAS.filter((a) => a !== 'Todas').map((area) => {
                const active = interests.includes(area);
                return (
                  <button
                    key={area}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleInterest(area)}
                    className={`px-3.5 py-2 text-sm rounded-[8px] border transition-all duration-150 cursor-pointer ${
                      active
                        ? 'bg-gradient-to-b from-[#4F0A82] to-[#3B0663] text-white border-transparent shadow-[0_6px_14px_-8px_rgba(67,7,110,0.45)]'
                        : 'bg-white text-[#4E455F] border-[#E2D7F3] hover:border-[#8B6CE8] shadow-[0_2px_6px_-4px_rgba(43,4,79,0.08)]'
                    }`}
                  >
                    {area}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <OrbiButton type="submit">
              <UserCircle className="w-4 h-4" />
              Guardar perfil
            </OrbiButton>
            {saved && (
              <span role="status" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#43076E]">
                <CheckCircle2 className="w-4 h-4" />
                Cambios guardados
              </span>
            )}
          </div>
        </form>
      </OrbiPanel>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 10. /estudiante/configuracion                                       */
/* ------------------------------------------------------------------ */
export function StudentSettingsPage() {
  const { preferences, updatePreferences, signOutLocal, user } = useAuth();
  const { navigate } = useRouter();

  return (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={[{ label: 'Resumen', to: '/estudiante' }, { label: 'Configuración' }]}
        onNavigate={navigate}
        kicker="Cuenta"
        title="Configuración del panel estudiante"
        subtitle="Administra tus preferencias de avisos y la sesión de tu cuenta."
      />

      <OrbiPanel title="Preferencias de comunicación" className="space-y-4">
        {[
          {
            key: 'emailNotifications' as const,
            label: 'Avisos por correo cuando se incorporen nuevos abogados',
            value: preferences.emailNotifications,
          },
          {
            key: 'sessionReminders' as const,
            label: 'Recordatorios previos de clases y asesorías',
            value: preferences.sessionReminders,
          },
          {
            key: 'communityUpdates' as const,
            label: 'Novedades de apertura de la Comunidad ORBI',
            value: preferences.communityUpdates,
          },
        ].map((item) => (
          <label
            key={item.key}
            className="flex items-center justify-between gap-4 py-2.5 border-b border-[#EFE9F8] last:border-b-0 cursor-pointer"
          >
            <span className="text-sm text-[#1A0B2E]">{item.label}</span>
            <input
              type="checkbox"
              checked={item.value}
              onChange={(e) => updatePreferences({ [item.key]: e.target.checked })}
              className="w-4 h-4 accent-[#43076E]"
            />
          </label>
        ))}
      </OrbiPanel>

      <OrbiPanel title="Cuenta y sesión" className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[15px] font-medium text-[#1A0B2E]">Cuenta de estudiante</p>
          <p className="text-sm text-[#5B526B]">
            {user.email ? `Sesión iniciada como ${user.email}.` : 'Administra tu sesión activa en ORBI.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {user.isAuthenticated && (
            <OrbiButton
              variant="danger"
              onClick={() => {
                signOutLocal();
                navigate('/');
              }}
            >
              Cerrar sesión
            </OrbiButton>
          )}
        </div>
      </OrbiPanel>
    </div>
  );
}
