import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  FileText,
  FlaskConical,
  GraduationCap,
  Hammer,
  Library,
  MessageSquare,
  Mic,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { OrbiFooter } from '../../components/layout/OrbiFooter.tsx';
import {
  OrbiButton,
  OrbiEmptyState,
  OrbiPageHeader,
  OrbiPanel,
  OrbiSegmentedTabs,
} from '../../components/ui/OrbiPrimitives.tsx';
import { TileOrbitalAccent } from '../../components/visuals/DashboardOrbitalDecor.tsx';
import {
  COMMUNITY_SPACES,
  type CommunitySpaceDefinition,
  type CommunitySpaceIconKey,
} from '../../data/orbiCommunity.ts';
import { useRouter } from '../../context/RouterContext.tsx';
import { orbiDataService } from '../../services/orbiDataService.ts';

export function CommunitySpaceIcon({
  icon,
  className = 'w-5 h-5',
}: {
  icon: CommunitySpaceIconKey;
  className?: string;
}) {
  switch (icon) {
    case 'book-open':
      return <BookOpen className={className} strokeWidth={1.7} />;
    case 'library':
      return <Library className={className} strokeWidth={1.7} />;
    case 'mic':
      return <Mic className={className} strokeWidth={1.7} />;
    case 'hammer':
      return <Hammer className={className} strokeWidth={1.7} />;
    case 'graduation-cap':
      return <GraduationCap className={className} strokeWidth={1.7} />;
    case 'flask':
      return <FlaskConical className={className} strokeWidth={1.7} />;
    case 'messages':
      return <MessageSquare className={className} strokeWidth={1.7} />;
    case 'users':
      return <Users className={className} strokeWidth={1.7} />;
  }
}

export function CommunitySpacesGrid({
  basePath,
  onNavigate,
  columns = 'four',
  spaces = COMMUNITY_SPACES,
}: {
  basePath: '/comunidad' | '/estudiante/comunidad';
  onNavigate: (to: string) => void;
  columns?: 'four' | 'two';
  spaces?: CommunitySpaceDefinition[];
}) {
  return (
    <div
      className={`grid grid-cols-1 ${
        columns === 'four' ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-2'
      } gap-4`}
    >
      {spaces.map((space) => (
        <button
          key={space.slug}
          type="button"
          onClick={() => onNavigate(`${basePath}/${space.slug}`)}
          className="group relative text-left orbi-surface-card orbi-interactive-card rounded-2xl p-5 flex flex-col justify-between gap-4 overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6CE8]"
        >
          <div className="pointer-events-none opacity-45 group-hover:opacity-75 transition-opacity">
            <TileOrbitalAccent tone="lilac" />
          </div>

          <div className="relative space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="w-10 h-10 rounded-xl orbi-icon-well-soft flex items-center justify-center text-[#55087C] group-hover:scale-[1.04] transition-transform">
                <CommunitySpaceIcon icon={space.icon} className="w-[18px] h-[18px]" />
              </span>
              <span className="font-mono text-xs font-medium text-[#8B6CE8]">{space.number}</span>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-display text-[19px] font-semibold leading-[1.22] tracking-[-0.015em] text-[#1A0B2E] group-hover:text-[#43076E] transition-colors">
                {space.title}
              </h3>
              <p className="text-[14.5px] text-[#4E455F] leading-[1.58]">{space.description}</p>
            </div>
          </div>

          <div className="relative pt-3 border-t border-[#F0E9F8] flex items-center justify-between text-sm font-medium text-[#43076E] group-hover:text-[#C026D3] transition-colors">
            <span>Explorar espacio</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </div>
        </button>
      ))}
    </div>
  );
}

function SpaceStructureAside({ space }: { space: CommunitySpaceDefinition }) {
  return (
    <OrbiPanel className="space-y-4">
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8B6CE8]">
          Estructura del espacio
        </p>
        <h2 className="font-display text-[20px] font-semibold leading-[1.22] tracking-[-0.016em] text-[#1A0B2E]">
          Qué encontrarás al publicarse
        </h2>
      </div>
      <div className="divide-y divide-[#EFE9F8]">
        {space.structureFields.map((field) => (
          <div key={field.label} className="py-3 first:pt-1 last:pb-0 space-y-0.5">
            <p className="text-[15px] font-medium text-[#1A0B2E]">{field.label}</p>
            <p className="text-[14px] text-[#5B526B] leading-snug">{field.detail}</p>
          </div>
        ))}
      </div>
    </OrbiPanel>
  );
}

function SpaceExploreLayout({
  space,
  basePath,
  onNavigate,
}: {
  space: CommunitySpaceDefinition;
  basePath: '/comunidad' | '/estudiante/comunidad';
  onNavigate: (to: string) => void;
}) {
  const [activeTab, setActiveTab] = useState(space.tabs[0]?.id ?? 'default');
  const [activeFilter, setActiveFilter] = useState(space.filterOptions[0]?.id ?? 'todas');
  const [searchQuery, setSearchQuery] = useState('');

  // Real items only — currently [] while no real community activities exist
  const allItems = useMemo(() => orbiDataService.getCommunitySpaceItems(space.slug), [space.slug]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      if (q && !item.title.toLowerCase().includes(q) && !item.summary.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allItems, searchQuery]);

  const isWorkshops = space.layoutKind === 'workshops';
  const showReferenceTracks = isWorkshops && Boolean(space.referenceTracks?.length);

  const otherSpaces = useMemo(
    () => COMMUNITY_SPACES.filter((item) => item.slug !== space.slug).slice(0, 4),
    [space.slug],
  );

  const activeFilterLabel =
    space.filterOptions.find((opt) => opt.id === activeFilter)?.label ?? '';

  const tabIcon = () => {
    switch (space.layoutKind) {
      case 'reading':
        return <FileText className="w-4 h-4" />;
      case 'talks':
      case 'seminars':
      case 'mentoring':
        return <Calendar className="w-4 h-4" />;
      case 'labs':
        return <FlaskConical className="w-4 h-4" />;
      case 'tables':
        return <MessageSquare className="w-4 h-4" />;
      case 'workshops':
        return <Hammer className="w-4 h-4" />;
      default:
        return <Compass className="w-4 h-4" />;
    }
  };

  const primaryAction =
    basePath === '/estudiante/comunidad' ? (
      <OrbiButton variant="secondary" onClick={() => onNavigate('/estudiante/explorar')}>
        Explorar profesores
      </OrbiButton>
    ) : (
      <OrbiButton variant="secondary" onClick={() => onNavigate('/registro')}>
        Crear cuenta anticipada
      </OrbiButton>
    );

  return (
    <div className="space-y-6">
      {/* Header banner tailored by space category */}
      <div className="orbi-surface-elevated rounded-2xl p-6 sm:p-8 relative overflow-hidden">
        <div className="pointer-events-none opacity-65">
          <TileOrbitalAccent tone={space.layoutKind === 'talks' || space.layoutKind === 'labs' ? 'sky' : 'lilac'} />
        </div>

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="w-12 h-12 rounded-2xl orbi-icon-well-active flex items-center justify-center shrink-0">
                <CommunitySpaceIcon icon={space.icon} className="w-5 h-5" />
              </span>
              <span className="font-mono text-xs font-medium text-[#8B6CE8] tracking-[0.12em] uppercase">
                Espacio {space.number} · Comunidad ORBI
              </span>
            </div>
            <p className="text-[15.5px] sm:text-[16.5px] text-[#4E455F] leading-[1.66]">
              {space.purpose}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <OrbiButton variant="secondary" onClick={() => onNavigate(basePath)}>
              <ArrowLeft className="w-4 h-4" />
              Volver a Comunidad
            </OrbiButton>
          </div>
        </div>
      </div>

      {/* Category-specific navigation tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <OrbiSegmentedTabs
          ariaLabel={`Vistas de ${space.title}`}
          value={activeTab}
          onChange={setActiveTab}
          tabs={space.tabs}
        />

        {space.layoutKind === 'clubs' && (
          <div className="relative w-full md:w-72">
            <Search
              className="w-4 h-4 text-[#8E84A1] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.7}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar club por tema o área..."
              aria-label="Buscar club por tema o área"
              className="orbi-input w-full pl-9 pr-3 py-2 text-sm text-[#1A0B2E]"
            />
          </div>
        )}
      </div>

      {/* Tailored Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Interactive Category Filters */}
          <OrbiPanel className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-[#1A0B2E]">{space.filterLabel}</p>
              {activeFilter !== space.filterOptions[0]?.id && (
                <button
                  type="button"
                  onClick={() => setActiveFilter(space.filterOptions[0]?.id ?? 'todas')}
                  className="text-sm font-medium text-[#43076E] hover:text-[#C026D3] underline underline-offset-2 cursor-pointer"
                >
                  Restablecer filtro
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {space.filterOptions.map((option) => {
                const isSelected = activeFilter === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setActiveFilter(option.id)}
                    className={`px-3.5 py-2 text-sm rounded-[8px] border transition-all duration-150 cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-b from-[#4F0A82] to-[#3B0663] text-white border-transparent shadow-[0_6px_14px_-8px_rgba(67,7,110,0.45)]'
                        : 'bg-white text-[#4E455F] border-[#E2D7F3] hover:border-[#8B6CE8]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </OrbiPanel>

          {/* Talleres prácticos: Explicit reference tracks (NOT fake workshops) */}
          {showReferenceTracks && (activeTab === 'referencias' || activeTab === 'programados') && (
            <OrbiPanel className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#8B6CE8]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Categorías de referencia</span>
                </div>
                <h2 className="font-display text-[22px] font-semibold tracking-[-0.018em] text-[#1A0B2E]">
                  Líneas temáticas para futuros talleres prácticos
                </h2>
                {space.referenceTracksNote && (
                  <p className="text-[14.5px] text-[#5B526B] leading-relaxed">
                    {space.referenceTracksNote}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {space.referenceTracks?.map((track, idx) => {
                  const isHighlighted = activeFilter === track.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => {
                        setActiveFilter(isHighlighted ? 'todas' : track.id);
                      }}
                      className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                        isHighlighted
                          ? 'bg-[#F5EEFD] border-[#8B6CE8] shadow-[0_8px_18px_-12px_rgba(67,7,110,0.28)]'
                          : 'bg-[#FCFAFF] border-[#EAE2F5] hover:border-[#C5B3E6]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-[#8B6CE8]">0{idx + 1}</span>
                        <span className="text-xs font-medium text-[#6E6480]">Referencia</span>
                      </div>
                      <h3 className="font-display text-[17px] font-semibold text-[#1A0B2E]">
                        {track.title}
                      </h3>
                      <p className="text-[14px] text-[#5B526B] leading-snug">{track.focus}</p>
                    </button>
                  );
                })}
              </div>
            </OrbiPanel>
          )}

          {/* Honest Empty State (or real records when backend populates them) */}
          {filteredItems.length === 0 ? (
            <OrbiEmptyState
              visualVariant={space.layoutKind === 'labs' || space.layoutKind === 'reading' ? 'prism' : 'default'}
              icon={tabIcon()}
              title={
                activeFilter !== space.filterOptions[0]?.id && activeFilterLabel
                  ? `Sin registros en «${activeFilterLabel}»`
                  : space.emptyTitle
              }
              description={space.emptyDescription}
              action={primaryAction}
            />
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => (
                <OrbiPanel key={item.id} className="space-y-2">
                  <h3 className="font-display text-[20px] font-semibold text-[#1A0B2E]">
                    {item.title}
                  </h3>
                  <p className="text-[15px] text-[#4E455F] leading-relaxed">{item.summary}</p>
                </OrbiPanel>
              ))}
            </div>
          )}
        </div>

        {/* Right Structural Aside */}
        <div className="lg:col-span-4 space-y-5">
          <SpaceStructureAside space={space} />

          <OrbiPanel className="space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8B6CE8]">
              Otros espacios
            </p>
            <div className="space-y-1.5">
              {otherSpaces.map((other) => (
                <button
                  key={other.slug}
                  type="button"
                  onClick={() => onNavigate(`${basePath}/${other.slug}`)}
                  className="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-[#F6F1FC] text-left transition-colors cursor-pointer group"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-lg orbi-icon-well-soft flex items-center justify-center text-[#55087C] shrink-0">
                      <CommunitySpaceIcon icon={other.icon} className="w-4 h-4" />
                    </span>
                    <span className="text-[14.5px] font-medium text-[#1A0B2E] truncate group-hover:text-[#43076E]">
                      {other.shortTitle}
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#8B6CE8] shrink-0 transition-transform group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>
          </OrbiPanel>
        </div>
      </div>
    </div>
  );
}

export function CommunitySpaceDetailPage({
  slug,
  basePath,
}: {
  slug: string;
  basePath: '/comunidad' | '/estudiante/comunidad';
}) {
  const { navigate } = useRouter();
  const space = orbiDataService.getCommunitySpaceBySlug(slug);

  if (!space) {
    const content = (
      <div className="space-y-6">
        <OrbiPageHeader
          breadcrumb={[
            { label: basePath === '/estudiante/comunidad' ? 'Home' : 'Inicio', to: basePath === '/estudiante/comunidad' ? '/estudiante' : '/' },
            { label: 'Comunidad', to: basePath },
            { label: 'Espacio no encontrado' },
          ]}
          onNavigate={navigate}
          title="Espacio de comunidad no disponible"
          subtitle="La categoría que buscas no forma parte de los espacios de ORBI."
        />
        <OrbiEmptyState
          icon={<Users className="w-4 h-4" />}
          title="No encontramos este espacio"
          description="Regresa al índice principal de Comunidad para recorrer los ocho espacios disponibles."
          action={
            <OrbiButton onClick={() => navigate(basePath)}>
              <ArrowLeft className="w-4 h-4" />
              Volver a Comunidad
            </OrbiButton>
          }
        />
      </div>
    );

    if (basePath === '/comunidad') {
      return (
        <div className="min-h-screen bg-[#FCF9FE] flex flex-col justify-between">
          <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-10">{content}</div>
          <OrbiFooter />
        </div>
      );
    }
    return content;
  }

  const pageContent = (
    <div className="space-y-6">
      <OrbiPageHeader
        breadcrumb={
          basePath === '/estudiante/comunidad'
            ? [
                { label: 'Home', to: '/estudiante' },
                { label: 'Comunidad', to: '/estudiante/comunidad' },
                { label: space.shortTitle },
              ]
            : [
                { label: 'Inicio', to: '/' },
                { label: 'Comunidad', to: '/comunidad' },
                { label: space.shortTitle },
              ]
        }
        onNavigate={navigate}
        kicker="Comunidad ORBI"
        title={space.title}
        subtitle={space.description}
      />

      <SpaceExploreLayout space={space} basePath={basePath} onNavigate={navigate} />
    </div>
  );

  if (basePath === '/comunidad') {
    return (
      <div className="min-h-screen bg-[#FCF9FE] flex flex-col justify-between">
        <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-10">{pageContent}</div>
        <OrbiFooter />
      </div>
    );
  }

  return pageContent;
}
