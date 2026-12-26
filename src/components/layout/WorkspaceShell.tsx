import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  Briefcase,
  Calendar,
  Compass,
  FileText,
  Home,
  Inbox,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useRouter } from '../../context/RouterContext.tsx';
import { BrandLogo } from './BrandLogo.tsx';

interface NavSubItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  badgeCount?: number;
  keywords?: string;
}

interface NavGroup {
  id: string;
  title: string;
  items: NavSubItem[];
}

function getInitials(name: string, fallback: string) {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function formatTodayLabel() {
  try {
    return new Intl.DateTimeFormat('es-CO', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date());
  } catch {
    return '';
  }
}

export function WorkspaceShell({
  roleMode,
  children,
}: {
  roleMode: 'student' | 'lawyer';
  children: React.ReactNode;
}) {
  const {
    user,
    studentProfile,
    lawyerProfile,
    documentRequests,
    lawyerAvailability,
    lawyerClasses,
    lawyerServices,
    scheduledClasses,
    signOutLocal,
  } = useAuth();
  const { path, navigate } = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [noticesOpen, setNoticesOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const searchWrapRef = useRef<HTMLDivElement>(null);
  const noticesWrapRef = useRef<HTMLDivElement>(null);

  const todayLabel = useMemo(() => formatTodayLabel(), []);

  const overviewItem: NavSubItem = useMemo(
    () => ({
      label: 'Resumen',
      to: roleMode === 'lawyer' ? '/abogado' : '/estudiante',
      icon: <LayoutDashboard className="w-[17px] h-[17px]" strokeWidth={1.7} />,
      keywords: 'inicio dashboard panel principal resumen',
    }),
    [roleMode],
  );

  const groups: NavGroup[] = useMemo(() => {
    if (roleMode === 'lawyer') {
      return [
        {
          id: 'lawyer-activity',
          title: 'Actividad profesional',
          items: [
            {
              label: 'Solicitudes',
              to: '/abogado/solicitudes',
              icon: <Inbox className="w-[17px] h-[17px]" strokeWidth={1.7} />,
              keywords: 'bandeja peticiones pendientes asesorias',
            },
            {
              label: 'Agenda',
              to: '/abogado/agenda',
              icon: <Calendar className="w-[17px] h-[17px]" strokeWidth={1.7} />,
              badgeCount: lawyerAvailability.length,
              keywords: 'horarios disponibilidad calendario franjas',
            },
            {
              label: 'Estudiantes',
              to: '/abogado/estudiantes',
              icon: <Users className="w-[17px] h-[17px]" strokeWidth={1.7} />,
              keywords: 'alumnos seguimiento grupos',
            },
          ],
        },
        {
          id: 'lawyer-academic',
          title: 'Gestión académica',
          items: [
            {
              label: 'Mis clases',
              to: '/abogado/clases',
              icon: <BookOpen className="w-[17px] h-[17px]" strokeWidth={1.7} />,
              badgeCount: lawyerClasses.length,
              keywords: 'tutorias talleres seminarios borradores',
            },
          ],
        },
        {
          id: 'lawyer-services',
          title: 'Servicios y comunicación',
          items: [
            {
              label: 'Servicios',
              to: '/abogado/servicios',
              icon: <Briefcase className="w-[17px] h-[17px]" strokeWidth={1.7} />,
              badgeCount: lawyerServices.length,
              keywords: 'asesoria juridica consultoria tarifas',
            },
            {
              label: 'Documentos',
              to: '/abogado/documentos',
              icon: <FileText className="w-[17px] h-[17px]" strokeWidth={1.7} />,
              badgeCount: documentRequests.length,
              keywords: 'minutas contratos encargos solicitudes',
            },
            {
              label: 'Mensajes',
              to: '/abogado/mensajes',
              icon: <MessageSquare className="w-[17px] h-[17px]" strokeWidth={1.7} />,
              keywords: 'chat bandeja conversaciones',
            },
          ],
        },
        {
          id: 'lawyer-account',
          title: 'Perfil profesional',
          items: [
            {
              label: 'Perfil',
              to: '/abogado/perfil',
              icon: <UserCircle className="w-[17px] h-[17px]" strokeWidth={1.7} />,
              keywords: 'credenciales biografia tarjeta especialidades',
            },
            {
              label: 'Configuración',
              to: '/abogado/configuracion',
              icon: <Settings className="w-[17px] h-[17px]" strokeWidth={1.7} />,
              keywords: 'preferencias modalidad notificaciones cuenta',
            },
          ],
        },
      ];
    }

    return [
      {
        id: 'student-learning',
        title: 'Clases y aprendizaje',
        items: [
          {
            label: 'Explorar',
            to: '/estudiante/explorar',
            icon: <Compass className="w-[17px] h-[17px]" strokeWidth={1.7} />,
            keywords: 'profesores materias areas buscar derecho',
          },
          {
            label: 'Mis clases',
            to: '/estudiante/mis-clases',
            icon: <BookOpen className="w-[17px] h-[17px]" strokeWidth={1.7} />,
            keywords: 'proximas sesiones historial tutorias',
          },
          {
            label: 'Calendario',
            to: '/estudiante/calendario',
            icon: <Calendar className="w-[17px] h-[17px]" strokeWidth={1.7} />,
            badgeCount: scheduledClasses.filter(
              (c) => c.status === 'Programada' || c.status === 'Confirmada',
            ).length,
            keywords: 'calendario proximas clases agenda fechas horarios sesiones',
          },
        ],
      },
      {
        id: 'student-services',
        title: 'Servicios y comunidad',
        items: [
          {
            label: 'Servicios',
            to: '/estudiante/servicios',
            icon: <Briefcase className="w-[17px] h-[17px]" strokeWidth={1.7} />,
            keywords: 'asesoria juridica acompanamiento',
          },
          {
            label: 'Documentos',
            to: '/estudiante/documentos',
            icon: <FileText className="w-[17px] h-[17px]" strokeWidth={1.7} />,
            badgeCount: documentRequests.length,
            keywords: 'solicitudes minutas derechos de peticion conceptos',
          },
          {
            label: 'Comunidad',
            to: '/estudiante/comunidad',
            icon: <Users className="w-[17px] h-[17px]" strokeWidth={1.7} />,
            keywords: 'circulos estudio mentorias talleres seminarios',
          },
          {
            label: 'Mensajes',
            to: '/estudiante/mensajes',
            icon: <MessageSquare className="w-[17px] h-[17px]" strokeWidth={1.7} />,
            keywords: 'conversaciones chat consultas',
          },
        ],
      },
      {
        id: 'student-account',
        title: 'Cuenta',
        items: [
          {
            label: 'Perfil',
            to: '/estudiante/perfil',
            icon: <UserCircle className="w-[17px] h-[17px]" strokeWidth={1.7} />,
            keywords: 'universidad semestre intereses datos',
          },
          {
            label: 'Configuración',
            to: '/estudiante/configuracion',
            icon: <Settings className="w-[17px] h-[17px]" strokeWidth={1.7} />,
            keywords: 'avisos preferencias sesion',
          },
        ],
      },
    ];
  }, [
    roleMode,
    documentRequests.length,
    scheduledClasses,
    lawyerAvailability.length,
    lawyerClasses.length,
    lawyerServices.length,
  ]);

  const allNavItems = useMemo(
    () => [
      { ...overviewItem, group: roleMode === 'lawyer' ? 'Panel profesional' : 'Panel académico' },
      ...groups.flatMap((g) => g.items.map((item) => ({ ...item, group: g.title }))),
    ],
    [overviewItem, groups, roleMode],
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allNavItems.slice(0, 6);
    return allNavItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.keywords ?? '').toLowerCase().includes(q),
    );
  }, [allNavItems, searchQuery]);

  // Real workspace notices derived strictly from actual session state (no fake data)
  const realNotices = useMemo(() => {
    const list: Array<{ id: string; title: string; detail: string; to: string }> = [];

    if (roleMode === 'student') {
      const missing = [
        !user.fullName.trim(),
        !studentProfile.university.trim(),
        !studentProfile.semester.trim(),
        !studentProfile.city.trim(),
        studentProfile.interests.length === 0,
      ].filter(Boolean).length;

      if (missing > 0) {
        list.push({
          id: 'st-profile',
          title: 'Perfil académico incompleto',
          detail: `Faltan ${missing} dato(s) por completar para personalizar tu espacio.`,
          to: '/estudiante/perfil',
        });
      }
      if (documentRequests.length > 0) {
        list.push({
          id: 'st-docs',
          title: `${documentRequests.length} borrador(es) de documento`,
          detail: 'Guardados en tu sesión local y listos para revisar o editar.',
          to: '/estudiante/documentos',
        });
      }
    } else {
      const missing = [
        !user.fullName.trim(),
        !lawyerProfile.headline.trim(),
        !lawyerProfile.education.trim(),
        !lawyerProfile.professionalCardNumber.trim(),
        lawyerProfile.specialties.length === 0,
      ].filter(Boolean).length;

      if (missing > 0) {
        list.push({
          id: 'lw-profile',
          title: 'Ficha profesional incompleta',
          detail: `Te faltan ${missing} campo(s) clave para estructurar tu presentación.`,
          to: '/abogado/perfil',
        });
      }
      if (lawyerAvailability.length === 0) {
        list.push({
          id: 'lw-agenda',
          title: 'Sin franjas de agenda configuradas',
          detail: 'Define los horarios semanales en los que prefieres atender.',
          to: '/abogado/agenda',
        });
      }
      if (documentRequests.length > 0) {
        list.push({
          id: 'lw-docs',
          title: `${documentRequests.length} solicitud(es) documental(es) en sesión`,
          detail: 'Registradas localmente para visualización en tu bandeja documental.',
          to: '/abogado/documentos',
        });
      }
    }

    return list;
  }, [
    roleMode,
    user.fullName,
    studentProfile,
    lawyerProfile,
    documentRequests.length,
    lawyerAvailability.length,
  ]);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileDrawerOpen]);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
      if (noticesWrapRef.current && !noticesWrapRef.current.contains(event.target as Node)) {
        setNoticesOpen(false);
      }
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSearchOpen(false);
        setNoticesOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, []);

  const handleNav = (to: string) => {
    setMobileDrawerOpen(false);
    setSearchOpen(false);
    setSearchQuery('');
    setNoticesOpen(false);
    navigate(to);
  };

  const primaryTopAction =
    roleMode === 'lawyer'
      ? path === '/abogado/clases'
        ? { label: 'Configurar agenda', to: '/abogado/agenda', icon: <Calendar className="w-3.5 h-3.5" /> }
        : { label: 'Nueva clase', to: '/abogado/clases', icon: <Plus className="w-3.5 h-3.5" /> }
      : path === '/estudiante/calendario'
        ? { label: 'Explorar profesores', to: '/estudiante/explorar', icon: <Compass className="w-3.5 h-3.5" /> }
        : { label: 'Calendario', to: '/estudiante/calendario', icon: <Calendar className="w-3.5 h-3.5" /> };

  const displayName =
    user.fullName.trim() || (roleMode === 'lawyer' ? 'Abogado / Profesor' : 'Estudiante');
  const displaySubtitle =
    user.email.trim() || (roleMode === 'lawyer' ? 'Vista profesional' : 'Vista académica');
  const initials = getInitials(displayName, roleMode === 'lawyer' ? 'AB' : 'ES');
  const activeAvatarUrl =
    roleMode === 'lawyer' ? lawyerProfile.avatarUrl : studentProfile.avatarUrl;

  useEffect(() => {
    setAvatarFailed(false);
  }, [activeAvatarUrl]);

  const renderSidebarNav = (isMobile = false) => {
    const showLabels = !collapsed || isMobile;

    return (
      <div className="flex flex-col flex-1 min-h-0">
        {/* Scrollable Navigation */}
        <nav
          aria-label={roleMode === 'lawyer' ? 'Navegación del panel profesional' : 'Navegación del panel estudiante'}
          className="flex-1 overflow-y-auto px-3 py-3 space-y-5"
        >
          {/* Overview item */}
          <div>
            <button
              type="button"
              onClick={() => handleNav(overviewItem.to)}
              title={overviewItem.label}
              aria-current={path === overviewItem.to ? 'page' : undefined}
              className={`w-full flex items-center ${showLabels ? 'gap-3 px-3' : 'justify-center px-0'} py-2.5 text-[15px] rounded-[10px] transition-all duration-150 cursor-pointer whitespace-nowrap border ${
                path === overviewItem.to
                  ? 'bg-gradient-to-r from-[#F3ECFD] to-[#FAF7FF] text-[#3B0663] font-semibold border-[#E2D5F5] shadow-[0_6px_16px_-12px_rgba(67,7,110,0.34),inset_0_1px_0_#FFFFFF]'
                  : 'text-[#443B54] border-transparent hover:text-[#1A0B2E] hover:bg-[#F7F3FC]'
              }`}
            >
              <span
                className={
                  path === overviewItem.to
                    ? 'text-[#55087C] transition-transform duration-150'
                    : 'text-[#7B7190]'
                }
              >
                {overviewItem.icon}
              </span>
              {showLabels && <span className="truncate">{overviewItem.label}</span>}
            </button>
          </div>

          {/* Categorized groups */}
          {groups.map((group) => (
            <div key={group.id} className="space-y-1">
              {showLabels ? (
                <p className="px-3 pb-1 text-[13px] font-medium text-[#7C7193] truncate">
                  {group.title}
                </p>
              ) : (
                <div className="mx-3 border-t border-[#EFEAF6] mb-2" aria-hidden="true" />
              )}

              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active =
                    path === item.to ||
                    (item.to === '/estudiante/comunidad' && path.startsWith('/estudiante/comunidad/'));
                  const count = item.badgeCount ?? 0;

                  return (
                    <button
                      key={item.to}
                      type="button"
                      onClick={() => handleNav(item.to)}
                      title={item.label}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full flex items-center ${
                        showLabels ? 'justify-between px-3' : 'justify-center px-0 relative'
                      } py-2.5 text-[15px] rounded-[10px] transition-all duration-150 cursor-pointer whitespace-nowrap border ${
                        active
                          ? 'bg-gradient-to-r from-[#F3ECFD] to-[#FAF7FF] text-[#3B0663] font-semibold border-[#E2D5F5] shadow-[0_6px_16px_-12px_rgba(67,7,110,0.34),inset_0_1px_0_#FFFFFF]'
                          : 'text-[#4D445D] border-transparent hover:text-[#1A0B2E] hover:bg-[#F7F3FC]'
                      }`}
                    >
                      <span className={`flex items-center ${showLabels ? 'gap-3 min-w-0' : ''}`}>
                        <span className={active ? 'text-[#55087C] shrink-0' : 'text-[#7B7190] shrink-0'}>
                          {item.icon}
                        </span>
                        {showLabels && <span className="truncate">{item.label}</span>}
                      </span>

                      {showLabels && count > 0 && (
                        <span className="ml-2 px-1.5 min-w-[22px] h-5 inline-flex items-center justify-center rounded-full bg-gradient-to-b from-[#5F0C8F] to-[#43076E] text-white text-xs font-semibold tabular-nums shrink-0 shadow-[0_2px_6px_-2px_rgba(67,7,110,0.45)]">
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Anchor: Return link + Account strip */}
        <div className="border-t border-[#EDE6F6] px-3 py-3 space-y-2 shrink-0 bg-gradient-to-b from-transparent to-[#F6F1FC]/75">
          <button
            type="button"
            onClick={() => handleNav('/')}
            title="Volver al sitio principal"
            className={`w-full flex items-center ${
              showLabels ? 'gap-2.5 px-3' : 'justify-center px-0'
            } py-2 text-sm font-medium text-[#5E5470] hover:text-[#1A0B2E] hover:bg-[#F3ECFC]/70 rounded-[9px] transition-colors cursor-pointer whitespace-nowrap`}
          >
            <Home className="w-4 h-4 shrink-0" strokeWidth={1.7} />
            {showLabels && <span className="truncate">Sitio principal</span>}
          </button>

          <div
            className={`flex items-center ${
              showLabels ? 'justify-between gap-2 px-2.5 py-2.5' : 'justify-center py-1.5'
            } rounded-[11px] bg-white border border-[#E5DAF5] shadow-[0_6px_16px_-12px_rgba(43,4,79,0.2),inset_0_1px_0_#FFFFFF]`}
          >
            <button
              type="button"
              onClick={() => handleNav(roleMode === 'lawyer' ? '/abogado/perfil' : '/estudiante/perfil')}
              title={`Abrir perfil de ${displayName}`}
              className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
            >
              <span className="w-9 h-9 rounded-full overflow-hidden bg-[#EAE0FA] text-[#43076E] text-sm font-semibold flex items-center justify-center shrink-0">
                {activeAvatarUrl && !avatarFailed ? (
                  <img
                    src={activeAvatarUrl}
                    alt={`Foto de ${displayName}`}
                    className="w-full h-full object-cover object-top"
                    onError={() => setAvatarFailed(true)}
                  />
                ) : (
                  initials
                )}
              </span>
              {showLabels && (
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-[#1A0B2E] truncate">
                    {displayName}
                  </span>
                  <span className="block text-[13px] text-[#685E7A] truncate">
                    {displaySubtitle}
                  </span>
                </span>
              )}
            </button>

            {showLabels && (
              user.isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    signOutLocal();
                    handleNav('/');
                  }}
                  aria-label="Cerrar sesión"
                  title="Cerrar sesión"
                  className="p-1.5 text-[#6E6480] hover:text-red-600 hover:bg-white rounded-md transition-colors cursor-pointer shrink-0"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.7} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleNav('/iniciar-sesion')}
                  aria-label="Iniciar sesión"
                  title="Iniciar sesión"
                  className="p-1.5 text-[#55087C] hover:bg-white rounded-md transition-colors cursor-pointer shrink-0"
                >
                  <LogIn className="w-4 h-4" strokeWidth={1.7} />
                </button>
              )
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex orbi-workspace-canvas text-[#1A0B2E]">
      {/* Desktop Full-Height Sticky Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 orbi-sidebar-surface border-r border-[#E6DCF4] sticky top-0 h-screen transition-all duration-150 z-20 ${
          collapsed ? 'w-[74px]' : 'w-[256px]'
        }`}
      >
        {/* Sidebar Top Brand Row */}
        <div
          className={`h-16 px-4 border-b border-[#F2EDF9] flex items-center shrink-0 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          {!collapsed && (
            <button
              type="button"
              onClick={() => handleNav('/')}
              aria-label="ORBI — Ir al sitio principal"
              className="inline-flex items-center gap-2 cursor-pointer rounded-[4px]"
            >
              <BrandLogo variant="dark" size="sm" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'}
            title={collapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'}
            className="p-1.5 text-[#6E6480] hover:text-[#43076E] hover:bg-[#F3ECFC] rounded-md transition-colors cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" strokeWidth={1.7} />
            ) : (
              <PanelLeftClose className="w-4 h-4" strokeWidth={1.7} />
            )}
          </button>
        </div>

        {renderSidebarNav(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#1A0B2E]/35 backdrop-blur-[1px]"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            id="orbi-workspace-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={roleMode === 'lawyer' ? 'Menú panel abogado' : 'Menú panel estudiante'}
            className="relative w-[280px] max-w-[85vw] bg-white h-full border-r border-[#EAE4F4] flex flex-col z-10 orbi-fade-in"
          >
            <div className="h-16 px-4 border-b border-[#F2EDF9] flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => handleNav('/')}
                aria-label="ORBI — Ir al sitio principal"
                className="inline-flex items-center cursor-pointer"
              >
                <BrandLogo variant="dark" size="sm" />
              </button>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Cerrar menú lateral"
                className="p-1.5 text-[#5B526B] hover:text-[#1A0B2E] hover:bg-[#F3ECFC] rounded-md cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderSidebarNav(true)}
          </aside>
        </div>
      )}

      {/* Right Main Area: Top Utility Bar + Scrollable Workspace Canvas */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 h-16 bg-white/86 backdrop-blur-md border-b border-[#E7DDF4]/85 shadow-[0_6px_22px_-18px_rgba(43,4,79,0.2)] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          {/* Left: Mobile Trigger OR Desktop Quick Search */}
          <div className="flex items-center gap-3 min-w-0 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-expanded={mobileDrawerOpen}
              aria-controls="orbi-workspace-drawer"
              aria-label="Abrir menú del panel"
              className="lg:hidden p-2 -ml-1 text-[#43076E] hover:bg-[#F3ECFC] rounded-md cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => handleNav(overviewItem.to)}
              className="lg:hidden inline-flex items-center cursor-pointer shrink-0"
              aria-label="ORBI — Resumen"
            >
              <BrandLogo variant="dark" size="sm" />
            </button>

            {/* Quick Section Search (Desktop/Tablet) */}
            <div ref={searchWrapRef} className="hidden md:block relative w-full max-w-xs">
              <Search
                className="w-4 h-4 text-[#8E84A1] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.7}
              />
              <input
                type="text"
                value={searchQuery}
                aria-label="Buscar sección o herramienta del panel"
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchResults.length > 0) {
                    handleNav(searchResults[0].to);
                  }
                }}
                placeholder="Buscar sección..."
                className="w-full h-10 pl-9 pr-3 text-sm text-[#1A0B2E] placeholder:text-[#8E84A1] bg-[#F6F2FC]/90 border border-[#E5DAF5] rounded-[8px] shadow-[inset_0_1px_2px_rgba(43,4,79,0.03)] focus:outline-none focus:bg-white focus:border-[#8B6CE8] focus:shadow-[0_0_0_3px_rgba(139,108,232,0.14)] transition-all"
              />
              {searchOpen && (
                <div
                  role="listbox"
                  aria-label="Resultados de navegación"
                  className="absolute left-0 right-0 top-12 bg-white border border-[#E3D8F3] rounded-[12px] orbi-editorial-shadow p-1.5 z-50"
                >
                  {searchResults.length === 0 ? (
                    <p className="px-3 py-2.5 text-sm text-[#6E6480]">
                      Sin resultados para “{searchQuery}”.
                    </p>
                  ) : (
                    searchResults.map((item) => (
                      <button
                        key={item.to}
                        type="button"
                        onClick={() => handleNav(item.to)}
                        className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left rounded-[8px] hover:bg-[#F5F0FC] transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className="text-[#6E129C] shrink-0">{item.icon}</span>
                          <span className="text-sm font-medium text-[#1A0B2E] truncate">
                            {item.label}
                          </span>
                        </span>
                        <span className="text-xs text-[#7B7190] shrink-0">{item.group}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: Real Notices + Date + Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Real Notices Popover */}
            <div ref={noticesWrapRef} className="relative">
              <button
                type="button"
                onClick={() => setNoticesOpen((prev) => !prev)}
                aria-expanded={noticesOpen}
                aria-label="Ver avisos del espacio de trabajo"
                title="Avisos"
                className="relative w-10 h-10 inline-flex items-center justify-center rounded-[8px] border border-[#E4D9F4] bg-white text-[#5B526B] hover:text-[#43076E] hover:border-[#C5B3E6] hover:bg-[#FAF7FD] shadow-[0_3px_10px_-6px_rgba(43,4,79,0.16)] transition-all cursor-pointer"
              >
                <Bell className="w-[18px] h-[18px]" strokeWidth={1.7} />
                {realNotices.length > 0 && (
                  <span
                    className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#C026D3]"
                    aria-hidden="true"
                  />
                )}
              </button>

              {noticesOpen && (
                <div
                  role="dialog"
                  aria-label="Avisos del panel"
                  className="absolute right-0 top-12 w-80 max-w-[calc(100vw-2rem)] bg-white border border-[#E3D8F3] rounded-[12px] orbi-editorial-shadow p-3.5 z-50 space-y-2.5"
                >
                  <div className="flex items-center justify-between px-1 pb-2 border-b border-[#F2EDF9]">
                    <p className="text-sm font-semibold text-[#1A0B2E]">Avisos</p>
                    <span className="text-sm text-[#7D7292] tabular-nums">
                      {realNotices.length}
                    </span>
                  </div>
                  {realNotices.length === 0 ? (
                    <p className="px-1 py-4 text-sm text-center text-[#6E6480]">
                      Todo al día.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {realNotices.map((notice) => (
                        <button
                          key={notice.id}
                          type="button"
                          onClick={() => handleNav(notice.to)}
                          className="w-full text-left p-3 rounded-[9px] bg-[#F8F5FC] hover:bg-[#F1EAFD] transition-colors cursor-pointer space-y-1"
                        >
                          <p className="flex items-center justify-between gap-2 text-sm font-semibold text-[#1A0B2E]">
                            <span>{notice.title}</span>
                            <ArrowUpRight className="w-4 h-4 text-[#55087C] shrink-0" />
                          </p>
                          <p className="text-[13.5px] text-[#5B526B] leading-snug">
                            {notice.detail}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Current date */}
            {todayLabel && (
              <div className="hidden xl:inline-flex items-center gap-1.5 h-10 px-3.5 text-sm font-medium text-[#4F4660] bg-[#F5F1FC]/90 border border-[#E5DAF5] rounded-[8px] whitespace-nowrap tabular-nums">
                <Calendar className="w-4 h-4 text-[#7D6AB5]" strokeWidth={1.7} />
                <span>{todayLabel}</span>
              </div>
            )}

            {/* Single high-contrast primary contextual action */}
            <button
              type="button"
              onClick={() => handleNav(primaryTopAction.to)}
              className="inline-flex items-center gap-1.5 h-10 px-4 text-sm font-medium text-white bg-gradient-to-b from-[#2A0B48] to-[#1A0B2E] hover:from-[#43076E] hover:to-[#2B044F] rounded-[8px] shadow-[0_8px_18px_-8px_rgba(26,11,46,0.48),inset_0_1px_0_rgba(255,255,255,0.16)] transition-all active:scale-[0.985] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {primaryTopAction.icon}
              <span>{primaryTopAction.label}</span>
            </button>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <div className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 orbi-fade-in">
          {children}
        </div>
      </div>
    </div>
  );
}
