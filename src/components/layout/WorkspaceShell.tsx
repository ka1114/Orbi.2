import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  Briefcase,
  Calendar,
  ClipboardList,
  Compass,
  FileText,
  Home,
  Inbox,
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
    serviceRequests,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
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
  const [collapsedTooltip, setCollapsedTooltip] = useState<{ label: string; top: number; left: number } | null>(null);

  const searchWrapRef = useRef<HTMLDivElement>(null);
  const noticesWrapRef = useRef<HTMLDivElement>(null);

  const showCollapsedTooltip = (event: React.MouseEvent<HTMLElement> | React.FocusEvent<HTMLElement>, label: string) => {
    if (!collapsed) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setCollapsedTooltip({
      label,
      top: rect.top + rect.height / 2,
      left: rect.right + 10,
    });
  };

  const hideCollapsedTooltip = () => setCollapsedTooltip(null);

  const todayLabel = useMemo(() => formatTodayLabel(), []);

  const overviewItem: NavSubItem = useMemo(
    () => ({
      label: roleMode === 'lawyer' ? 'Home' : 'Inicio',
      to: roleMode === 'lawyer' ? '/abogado' : '/estudiante',
      icon: <Home className="w-[18px] h-[18px]" strokeWidth={1.6} />,
      keywords: 'home inicio resumen dashboard panel principal descubrir',
    }),
    [roleMode],
  );

  const groups: NavGroup[] = useMemo(() => {
    if (roleMode === 'lawyer') {
      return [
        {
          id: 'lawyer-activity',
          title: 'Actividad',
          items: [
            {
              label: 'Solicitudes',
              to: '/abogado/solicitudes',
              icon: <Inbox className="w-[18px] h-[18px]" strokeWidth={1.6} />,
              keywords: 'bandeja peticiones pendientes asesorias',
            },
            {
              label: 'Agenda',
              to: '/abogado/agenda',
              icon: <Calendar className="w-[18px] h-[18px]" strokeWidth={1.6} />,
              badgeCount: lawyerAvailability.length,
              keywords: 'horarios disponibilidad calendario franjas',
            },
            {
              label: 'Estudiantes',
              to: '/abogado/estudiantes',
              icon: <Users className="w-[18px] h-[18px]" strokeWidth={1.6} />,
              keywords: 'alumnos seguimiento grupos',
            },
          ],
        },
        {
          id: 'lawyer-academic',
          title: 'Gestión',
          items: [
            {
              label: 'Mis clases',
              to: '/abogado/clases',
              icon: <BookOpen className="w-[18px] h-[18px]" strokeWidth={1.6} />,
              badgeCount: lawyerClasses.length,
              keywords: 'tutorias talleres seminarios borradores',
            },
            {
              label: 'Servicios',
              to: '/abogado/servicios',
              icon: <Briefcase className="w-[18px] h-[18px]" strokeWidth={1.6} />,
              badgeCount: lawyerServices.length,
              keywords: 'asesoria juridica consultoria tarifas',
            },
            {
              label: 'Documentos',
              to: '/abogado/documentos',
              icon: <FileText className="w-[18px] h-[18px]" strokeWidth={1.6} />,
              badgeCount: documentRequests.length,
              keywords: 'minutas contratos encargos solicitudes',
            },
            {
              label: 'Mensajes',
              to: '/abogado/mensajes',
              icon: <MessageSquare className="w-[18px] h-[18px]" strokeWidth={1.6} />,
              keywords: 'chat bandeja conversaciones',
            },
          ],
        },
        {
          id: 'lawyer-account',
          title: 'Cuenta',
          items: [
            {
              label: 'Perfil',
              to: '/abogado/perfil',
              icon: <UserCircle className="w-[18px] h-[18px]" strokeWidth={1.6} />,
              keywords: 'credenciales biografia tarjeta especialidades',
            },
            {
              label: 'Configuración',
              to: '/abogado/configuracion',
              icon: <Settings className="w-[18px] h-[18px]" strokeWidth={1.6} />,
              keywords: 'preferencias modalidad notificaciones cuenta',
            },
          ],
        },
      ];
    }

    const activeActivityCount =
      scheduledClasses.filter((c) => c.status === 'Programada' || c.status === 'Confirmada').length +
      documentRequests.length +
      serviceRequests.length;

    return [
      {
        id: 'student-discover',
        title: 'Descubrir',
        items: [
          {
            label: 'Comunidad',
            to: '/estudiante/comunidad',
            icon: <Users className="w-[18px] h-[18px]" strokeWidth={1.6} />,
            keywords: 'clubes estudio lectura charlas talleres seminarios mentorias',
          },
          {
            label: 'Profesores',
            to: '/estudiante/explorar',
            icon: <Compass className="w-[18px] h-[18px]" strokeWidth={1.6} />,
            keywords: 'profesores abogados materias areas buscar derecho otros precio',
          },
          {
            label: 'Servicios',
            to: '/estudiante/servicios',
            icon: <Briefcase className="w-[18px] h-[18px]" strokeWidth={1.6} />,
            keywords: 'asesoria juridica acompanamiento documentos revision',
          },
        ],
      },
      {
        id: 'student-space',
        title: 'Mi espacio',
        items: [
          {
            label: 'Mi actividad',
            to: '/estudiante/mi-actividad',
            icon: <ClipboardList className="w-[18px] h-[18px]" strokeWidth={1.6} />,
            badgeCount: activeActivityCount,
            keywords: 'mis clases comunidades solicitudes inscripciones documentos calendario',
          },
          {
            label: 'Mensajes',
            to: '/estudiante/mensajes',
            icon: <MessageSquare className="w-[18px] h-[18px]" strokeWidth={1.6} />,
            keywords: 'conversaciones chat consultas',
          },
          {
            label: 'Mi perfil',
            to: '/estudiante/perfil',
            icon: <UserCircle className="w-[18px] h-[18px]" strokeWidth={1.6} />,
            keywords: 'universidad semestre intereses datos preferencias',
          },
          {
            label: 'Configuración',
            to: '/estudiante/configuracion',
            icon: <Settings className="w-[18px] h-[18px]" strokeWidth={1.6} />,
            keywords: 'avisos preferencias sesion',
          },
        ],
      },
    ];
  }, [
    roleMode,
    documentRequests.length,
    serviceRequests.length,
    scheduledClasses,
    lawyerAvailability.length,
    lawyerClasses.length,
    lawyerServices.length,
  ]);

  const allNavItems = useMemo(
    () => [
      { ...overviewItem, group: roleMode === 'lawyer' ? 'Panel profesional' : 'Panel académico' },
      ...groups.flatMap((g) =>
        g.items.map((item) => ({
          ...item,
          group: g.title || (roleMode === 'lawyer' ? 'Panel profesional' : 'Navegación principal'),
        })),
      ),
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

  // Real workspace notices derived strictly from actual session events (no fake data)
  const realNotices = useMemo(() => {
    const list: Array<{
      id: string;
      title: string;
      detail: string;
      to: string;
      isRead: boolean;
      notificationId?: string;
    }> = [];

    for (const n of notifications) {
      list.push({
        id: n.id,
        title: n.title,
        detail: n.detail,
        to: n.linkUrl,
        isRead: n.isRead,
        notificationId: n.id,
      });
    }

    if (roleMode === 'student') {
      const missing = [
        !user.fullName.trim(),
        !studentProfile.university.trim(),
        !studentProfile.city.trim(),
        studentProfile.interests.length === 0,
      ].filter(Boolean).length;

      if (missing > 0) {
        list.push({
          id: 'st-profile',
          title: 'Completa tu perfil',
          detail: 'Añade tus datos e intereses para personalizar Inicio.',
          to: '/estudiante/perfil',
          isRead: false,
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
          isRead: false,
        });
      }
      if (lawyerAvailability.length === 0) {
        list.push({
          id: 'lw-agenda',
          title: 'Sin franjas de agenda configuradas',
          detail: 'Define los horarios semanales en los que prefieres atender.',
          to: '/abogado/agenda',
          isRead: false,
        });
      }
    }

    return list;
  }, [
    notifications,
    roleMode,
    user.fullName,
    studentProfile,
    lawyerProfile,
    lawyerAvailability.length,
  ]);

  const unreadNoticesCount = useMemo(
    () => realNotices.filter((n) => !n.isRead).length,
    [realNotices],
  );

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
    hideCollapsedTooltip();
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
      : null;

  const displayName =
    user.fullName.trim() || (roleMode === 'lawyer' ? 'Abogado / Profesor' : 'Estudiante');
  const accountTypeLabel = roleMode === 'lawyer' ? 'Abogado · Profesor' : 'Estudiante';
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
          onScroll={hideCollapsedTooltip}
          aria-label={roleMode === 'lawyer' ? 'Navegación del panel profesional' : 'Navegación del panel estudiante'}
          className="flex-1 overflow-y-auto overflow-x-hidden px-3 pt-2 pb-4 space-y-1"
        >
          {/* Overview item */}
          {(() => {
            const overviewActive = path === overviewItem.to;
            return (
              <button
                type="button"
                onClick={() => handleNav(overviewItem.to)}
                onMouseEnter={(e) => !isMobile && showCollapsedTooltip(e, overviewItem.label)}
                onMouseLeave={hideCollapsedTooltip}
                onFocus={(e) => !isMobile && showCollapsedTooltip(e, overviewItem.label)}
                onBlur={hideCollapsedTooltip}
                aria-label={overviewItem.label}
                aria-current={overviewActive ? 'page' : undefined}
                className={`group relative w-full flex items-center ${
                  showLabels ? 'gap-3 px-3' : 'justify-center px-0'
                } h-10 text-[14px] rounded-[8px] transition-colors cursor-pointer whitespace-nowrap ${
                  overviewActive
                    ? 'bg-[#F2EEF5] text-[#3D0A5C] font-medium'
                    : 'text-[#1F1B24] font-normal hover:bg-[#F3F1ED]'
                }`}
              >
                {overviewActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 top-2 bottom-2 w-[2px] bg-[#3D0A5C]"
                  />
                )}
                <span
                  className={`shrink-0 transition-colors ${
                    overviewActive ? 'text-[#3D0A5C]' : 'text-[#5F5A66] group-hover:text-[#1F1B24]'
                  }`}
                >
                  {overviewItem.icon}
                </span>
                {showLabels && <span className="truncate">{overviewItem.label}</span>}
              </button>
            );
          })()}

          {/* Categorized groups */}
          {groups.map((group, groupIndex) => {
            const isAccountGroup = group.id.endsWith('-account') || group.id === 'student-space';
            return (
              <div
                key={group.id}
                className={
                  isAccountGroup || groupIndex > 0
                    ? 'pt-4 mt-4 border-t border-[#E7E4E0] space-y-1'
                    : 'space-y-1 pt-2'
                }
              >
                {group.title && (
                  showLabels ? (
                    <p className="px-3 pb-1 text-[14px] font-medium text-[#5F5A66] truncate">
                      {group.title}
                    </p>
                  ) : !isAccountGroup ? (
                    <div className="mx-3 border-t border-[#E7E4E0] my-2.5" aria-hidden="true" />
                  ) : null
                )}

                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const active =
                      path === item.to ||
                      (item.to === '/estudiante/comunidad' &&
                        path.startsWith('/estudiante/comunidad/')) ||
                      (item.to === '/estudiante/mi-actividad' &&
                        (path === '/estudiante/mis-clases' ||
                          path === '/estudiante/documentos'));
                    const count = item.badgeCount ?? 0;

                    return (
                      <button
                        key={item.to}
                        type="button"
                        onClick={() => handleNav(item.to)}
                        onMouseEnter={(e) => !isMobile && showCollapsedTooltip(e, item.label)}
                        onMouseLeave={hideCollapsedTooltip}
                        onFocus={(e) => !isMobile && showCollapsedTooltip(e, item.label)}
                        onBlur={hideCollapsedTooltip}
                        aria-label={item.label}
                        aria-current={active ? 'page' : undefined}
                        className={`group relative w-full flex items-center ${
                          showLabels ? 'justify-between px-3' : 'justify-center px-0'
                        } h-10 text-[14px] rounded-[8px] transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#F2EEF5] text-[#3D0A5C] font-medium'
                            : 'text-[#1F1B24] font-normal hover:bg-[#F3F1ED]'
                        }`}
                      >
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute right-0 top-2 bottom-2 w-[2px] bg-[#3D0A5C]"
                          />
                        )}

                        <span className={`flex items-center ${showLabels ? 'gap-3 min-w-0' : ''}`}>
                          <span
                            className={`shrink-0 transition-colors ${
                              active ? 'text-[#3D0A5C]' : 'text-[#5F5A66] group-hover:text-[#1F1B24]'
                            }`}
                          >
                            {item.icon}
                          </span>
                          {showLabels && <span className="truncate">{item.label}</span>}
                        </span>

                        {showLabels && count > 0 && (
                          <span className="ml-2 text-[14px] font-medium text-[#3D0A5C] tabular-nums shrink-0">
                            {count}
                          </span>
                        )}

                        {!showLabels && count > 0 && (
                          <span
                            aria-hidden="true"
                            className="absolute top-2 right-2.5 w-1.5 h-1.5 rounded-full bg-[#3D0A5C]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Bottom Anchor: Authenticated User Profile */}
        <div className="px-3 pt-2 pb-3 shrink-0">
          <div
            className={`flex items-center ${
              showLabels ? 'justify-between gap-2 px-2 py-2' : 'justify-center py-1.5'
            } rounded-[8px]`}
          >
            <button
              type="button"
              onClick={() => handleNav(roleMode === 'lawyer' ? '/abogado/perfil' : '/estudiante/perfil')}
              onMouseEnter={(e) => !isMobile && showCollapsedTooltip(e, `${displayName} · ${accountTypeLabel}`)}
              onMouseLeave={hideCollapsedTooltip}
              onFocus={(e) => !isMobile && showCollapsedTooltip(e, `${displayName} · ${accountTypeLabel}`)}
              onBlur={hideCollapsedTooltip}
              aria-label={`Abrir perfil de ${displayName}`}
              className="group relative flex items-center gap-2.5 min-w-0 text-left cursor-pointer rounded-[8px] flex-1"
            >
              <span className="w-9 h-9 rounded-[8px] overflow-hidden bg-[#ECEAE5] text-[#1F1B24] text-[14px] font-medium flex items-center justify-center shrink-0">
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
                <span className="min-w-0 leading-tight">
                  <span className="block text-[14px] font-medium text-[#1F1B24] truncate group-hover:text-[#3D0A5C] transition-colors">
                    {displayName}
                  </span>
                  <span className="block text-[14px] text-[#5F5A66] truncate mt-0.5">
                    {accountTypeLabel}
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
                  className="p-1.5 text-[#5F5A66] hover:text-[#B91C1C] hover:bg-[#FEE2E2] rounded-[8px] transition-colors cursor-pointer shrink-0"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.6} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleNav('/iniciar-sesion')}
                  aria-label="Iniciar sesión"
                  title="Iniciar sesión"
                  className="p-1.5 text-[#3D0A5C] hover:bg-[#F2EEF5] rounded-[8px] transition-colors cursor-pointer shrink-0"
                >
                  <LogIn className="w-4 h-4" strokeWidth={1.6} />
                </button>
              )
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex orbi-private-shell text-[#1F1B24]">
      {/* Desktop Full-Height Sticky Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-[#FAFAF8] border-r border-[#E7E4E0] sticky top-0 h-screen transition-[width] duration-200 z-20 ${
          collapsed ? 'w-[72px]' : 'w-[244px]'
        }`}
      >
        {/* Sidebar Top Brand Row */}
        <div
          className={`h-[72px] px-4 flex items-center shrink-0 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          {!collapsed && (
            <button
              type="button"
              onClick={() => handleNav('/')}
              aria-label="ORBI — Ir al sitio principal"
              className="inline-flex items-center pl-1 cursor-pointer rounded-[8px]"
            >
              <BrandLogo variant="dark" size="sm" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              hideCollapsedTooltip();
              setCollapsed((prev) => !prev);
            }}
            aria-label={collapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'}
            title={collapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'}
            className="p-1.5 text-[#5F5A66] hover:text-[#1F1B24] hover:bg-[#F3F1ED] rounded-[8px] transition-colors cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-[18px] h-[18px]" strokeWidth={1.6} />
            ) : (
              <PanelLeftClose className="w-[18px] h-[18px]" strokeWidth={1.6} />
            )}
          </button>
        </div>

        {renderSidebarNav(false)}

        {collapsed && collapsedTooltip && (
          <div
            role="tooltip"
            style={{ top: collapsedTooltip.top, left: collapsedTooltip.left }}
            className="pointer-events-none fixed -translate-y-1/2 px-3 py-1.5 rounded-[8px] bg-[#1F1B24] text-white text-[14px] font-medium whitespace-nowrap z-50"
          >
            {collapsedTooltip.label}
          </div>
        )}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#1F1B24]/35"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            id="orbi-workspace-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={roleMode === 'lawyer' ? 'Menú panel abogado' : 'Menú panel estudiante'}
            className="relative w-[272px] max-w-[84vw] bg-[#FAFAF8] h-full border-r border-[#E7E4E0] flex flex-col z-10"
          >
            <div className="h-[72px] px-4 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => handleNav('/')}
                aria-label="ORBI — Ir al sitio principal"
                className="inline-flex items-center pl-1 cursor-pointer"
              >
                <BrandLogo variant="dark" size="sm" />
              </button>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Cerrar menú lateral"
                className="p-1.5 text-[#5F5A66] hover:text-[#1F1B24] hover:bg-[#F3F1ED] rounded-[8px] transition-colors cursor-pointer"
              >
                <X className="w-[18px] h-[18px]" strokeWidth={1.6} />
              </button>
            </div>
            {renderSidebarNav(true)}
          </aside>
        </div>
      )}

      {/* Right Main Area: Top Utility Bar + Scrollable Workspace Canvas */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen bg-[#FAFAF8]">
        <header className="sticky top-0 z-30 h-16 bg-[#FAFAF8] border-b border-[#E7E4E0] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          {/* Left: Mobile Trigger OR Desktop Quick Search */}
          <div className="flex items-center gap-3 min-w-0 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-expanded={mobileDrawerOpen}
              aria-controls="orbi-workspace-drawer"
              aria-label="Abrir menú del panel"
              className="lg:hidden p-2 -ml-1 text-[#1F1B24] hover:bg-[#F3F1ED] rounded-[8px] cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => handleNav(overviewItem.to)}
              className="lg:hidden inline-flex items-center cursor-pointer shrink-0"
              aria-label={roleMode === 'lawyer' ? 'ORBI — Home' : 'ORBI — Inicio'}
            >
              <BrandLogo variant="dark" size="sm" />
            </button>

            {/* Quick Section Search (Desktop/Tablet — Lawyer workspace only; student uses main Home search) */}
            {roleMode === 'lawyer' && (
              <div ref={searchWrapRef} className="hidden md:block relative w-full max-w-xs">
                <Search
                  className="w-4 h-4 text-[#5F5A66] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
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
                  className="w-full h-10 pl-9 pr-3 text-[14px] text-[#1F1B24] placeholder:text-[#5F5A66] bg-white border border-[#E7E4E0] rounded-[8px] focus:outline-none focus:border-[#3D0A5C] transition-colors"
                />
                {searchOpen && (
                  <div
                    role="listbox"
                    aria-label="Resultados de navegación"
                    className="absolute left-0 right-0 top-12 bg-white border border-[#E7E4E0] rounded-[8px] p-1 z-50"
                  >
                    {searchResults.length === 0 ? (
                      <p className="px-3 py-2.5 text-[14px] text-[#5F5A66]">
                        Sin resultados para “{searchQuery}”.
                      </p>
                    ) : (
                      searchResults.map((item) => (
                        <button
                          key={item.to}
                          type="button"
                          onClick={() => handleNav(item.to)}
                          className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left rounded-[8px] hover:bg-[#F3F1ED] transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span className="text-[#5F5A66] shrink-0">{item.icon}</span>
                            <span className="text-[14px] font-medium text-[#1F1B24] truncate">
                              {item.label}
                            </span>
                          </span>
                          <span className="text-[14px] text-[#5F5A66] shrink-0">{item.group}</span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Real Notices + Date + Primary Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Real Notices Popover */}
            <div ref={noticesWrapRef} className="relative">
              <button
                type="button"
                onClick={() => setNoticesOpen((prev) => !prev)}
                aria-expanded={noticesOpen}
                aria-label="Ver notificaciones"
                title="Notificaciones"
                className="relative w-10 h-10 inline-flex items-center justify-center rounded-[8px] border border-[#E7E4E0] bg-white text-[#5F5A66] hover:text-[#1F1B24] hover:border-[#3D0A5C] transition-colors cursor-pointer"
              >
                <Bell className="w-[18px] h-[18px]" strokeWidth={1.6} />
                {unreadNoticesCount > 0 && (
                  <span
                    className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#3D0A5C]"
                    aria-hidden="true"
                  />
                )}
              </button>

              {noticesOpen && (
                <div
                  role="dialog"
                  aria-label="Notificaciones"
                  className="absolute right-0 top-12 w-80 max-w-[calc(100vw-2rem)] bg-white border border-[#E7E4E0] rounded-[8px] p-4 z-50 space-y-3"
                >
                  <div className="flex items-center justify-between pb-2.5 border-b border-[#E7E4E0] gap-2">
                    <p className="text-[14px] font-medium text-[#1F1B24]">Notificaciones</p>
                    {notifications.some((n) => !n.isRead) && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[14px] font-medium text-[#3D0A5C] hover:underline underline-offset-4 cursor-pointer"
                      >
                        Marcar leídas
                      </button>
                    )}
                  </div>
                  {realNotices.length === 0 ? (
                    <p className="py-4 text-[14px] text-center text-[#5F5A66]">
                      No tienes notificaciones nuevas.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#E7E4E0] max-h-80 overflow-y-auto">
                      {realNotices.map((notice) => (
                        <button
                          key={notice.id}
                          type="button"
                          onClick={() => {
                            if (notice.notificationId) markNotificationRead(notice.notificationId);
                            handleNav(notice.to);
                          }}
                          className={`w-full text-left py-3 first:pt-1 last:pb-1 hover:text-[#3D0A5C] transition-colors cursor-pointer space-y-1 ${
                            notice.isRead ? 'opacity-70' : ''
                          }`}
                        >
                          <p className="flex items-center justify-between gap-2 text-[14px] font-medium text-[#1F1B24]">
                            <span className="flex items-center gap-2 min-w-0">
                              {!notice.isRead && (
                                <span
                                  className="w-1.5 h-1.5 rounded-full bg-[#3D0A5C] shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                              <span className="truncate">{notice.title}</span>
                            </span>
                            <ArrowUpRight className="w-4 h-4 text-[#3D0A5C] shrink-0" />
                          </p>
                          <p className="text-[14px] text-[#5F5A66] leading-snug">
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
              <div className="hidden xl:inline-flex items-center gap-2 h-10 px-3 text-[14px] text-[#5F5A66] whitespace-nowrap tabular-nums">
                <Calendar className="w-4 h-4 text-[#5F5A66]" strokeWidth={1.6} />
                <span>{todayLabel}</span>
              </div>
            )}

            {/* Single primary action (lawyer workspace only) */}
            {primaryTopAction && (
              <button
                type="button"
                onClick={() => handleNav(primaryTopAction.to)}
                className="inline-flex items-center gap-1.5 h-10 px-4 text-[14px] font-medium text-white bg-[#3D0A5C] hover:bg-[#2F0747] rounded-[8px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {primaryTopAction.icon}
                <span>{primaryTopAction.label}</span>
              </button>
            )}
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <div className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
          {children}
        </div>
      </div>
    </div>
  );
}
