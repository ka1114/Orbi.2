import React, { useEffect } from 'react';
import { ArrowLeft, Home } from 'lucide-react';
import { OrbiFooter } from './components/layout/OrbiFooter.tsx';
import { TopNav } from './components/layout/TopNav.tsx';
import { WorkspaceShell } from './components/layout/WorkspaceShell.tsx';
import { OrbiButton } from './components/ui/OrbiPrimitives.tsx';
import { OrbitalEmptyVisual } from './components/visuals/OrbitalVisuals.tsx';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { RouterProvider, useRouter } from './context/RouterContext.tsx';
import { AuthPage } from './pages/AuthPage.tsx';
import { CommunitySpaceDetailPage } from './pages/community/CommunitySpacePages.tsx';
import {
  LawyerAgendaPage,
  LawyerClassesPage,
  LawyerDocumentsPage,
  LawyerMessagesPage,
  LawyerOverviewPage,
  LawyerProfilePage,
  LawyerRequestsPage,
  LawyerServicesPage,
  LawyerSettingsPage,
  LawyerStudentsPage,
} from './pages/lawyer/LawyerWorkspacePages.tsx';
import { LandingPage } from './pages/public/LandingPage.tsx';
import {
  CommunityPublicPage,
  ForLawyersPage,
  HowItWorksPage,
  LegalServicesPublicPage,
  ProfessorsPublicPage,
  RequestDocumentPage,
} from './pages/public/PublicPages.tsx';
import { StudentActivityPage } from './pages/student/StudentActivityPage.tsx';
import {
  StudentCommunityPrivatePage,
  StudentCommunitySpacePrivatePage,
} from './pages/student/StudentCommunityPrivatePage.tsx';
import { StudentClassroomPage } from './pages/student/StudentClassroomPage.tsx';
import {
  StudentClassesPage,
  StudentDocumentsPage,
  StudentExplorePage,
  StudentMessagesPage,
  StudentOverviewPage,
  StudentProfilePage,
  StudentServicesPage,
  StudentSettingsPage,
} from './pages/student/StudentWorkspacePages.tsx';

function NotFoundPage() {
  const { navigate, goBack } = useRouter();
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FCF9FE] flex flex-col justify-between">
      <div className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white border border-[#E6DDF5] rounded-md p-8 text-center space-y-4">
          <OrbitalEmptyVisual variant="default" />
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#8B6CE8]">Error 404</p>
          <h1 className="font-display text-[28px] font-semibold tracking-[-0.024em] text-[#1A0B2E] leading-[1.15]">
            Esta ruta no está disponible
          </h1>
          <p className="text-sm text-[#5B526B] leading-relaxed">
            La dirección que buscas no existe o fue reubicada dentro de la nueva arquitectura de
            ORBI.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
            <OrbiButton variant="secondary" onClick={() => goBack('/')}>
              <ArrowLeft className="w-4 h-4" />
              Volver atrás
            </OrbiButton>
            <OrbiButton onClick={() => navigate('/')}>
              <Home className="w-4 h-4" />
              Ir al inicio
            </OrbiButton>
          </div>
        </div>
      </div>
      <OrbiFooter />
    </div>
  );
}

const LEGACY_REDIRECTS: Record<string, string> = {
  '/dashboard': '/estudiante',
  '/dashboard/aprender': '/estudiante/explorar',
  '/dashboard/mentorias': '/estudiante/servicios',
  '/dashboard/herramientas': '/estudiante/documentos',
  '/dashboard/perfil': '/estudiante/perfil',
  '/estudiante/calendario': '/estudiante/mis-clases',
  '/lawyer/dashboard': '/abogado',
  '/lawyer/agenda': '/abogado/agenda',
  '/lawyer/students': '/abogado/estudiantes',
  '/lawyer/services': '/abogado/servicios',
  '/lawyer/profile': '/abogado/perfil',
  '/community': '/comunidad',
};

function RoleGuard({
  allowedRole,
  children,
}: {
  allowedRole: 'student' | 'lawyer';
  children: React.ReactNode;
}) {
  const { user } = useAuth();
  const { navigate } = useRouter();

  const isUnauthorized = !user.isAuthenticated;
  const isWrongRole = user.isAuthenticated && user.role !== allowedRole;

  useEffect(() => {
    if (isUnauthorized) {
      navigate(
        allowedRole === 'lawyer'
          ? '/iniciar-sesion?rol=abogado'
          : '/iniciar-sesion?rol=estudiante',
      );
      return;
    }
    if (isWrongRole) {
      navigate(user.role === 'lawyer' ? '/abogado' : '/estudiante');
    }
  }, [isUnauthorized, isWrongRole, allowedRole, user.role, navigate]);

  if (isUnauthorized || isWrongRole) {
    return null;
  }

  return <WorkspaceShell roleMode={allowedRole}>{children}</WorkspaceShell>;
}

function OrbiRouter() {
  const { path, navigate } = useRouter();

  // Redirect legacy paths seamlessly without 404
  if (LEGACY_REDIRECTS[path]) {
    navigate(LEGACY_REDIRECTS[path]);
    return null;
  }
  if (path.startsWith('/classroom/') || path === '/classroom') {
    navigate('/estudiante/aula');
    return null;
  }
  if (path.startsWith('/profesores/')) {
    navigate('/profesores');
    return null;
  }
  if (path.startsWith('/dashboard/aprender/')) {
    navigate('/estudiante/explorar');
    return null;
  }

  const renderRoute = () => {
    // Public Routes
    if (path === '/' || path === '') return <LandingPage />;
    if (path === '/profesores') return <ProfessorsPublicPage />;
    if (path === '/como-funciona') return <HowItWorksPage />;
    if (path === '/para-abogados') return <ForLawyersPage />;
    if (path === '/comunidad') return <CommunityPublicPage />;
    if (path.startsWith('/comunidad/')) {
      const slug = path.slice('/comunidad/'.length).split('/')[0];
      return <CommunitySpaceDetailPage slug={slug} basePath="/comunidad" />;
    }
    if (path === '/servicios-juridicos') return <LegalServicesPublicPage />;
    if (path === '/solicitar-documento') return <RequestDocumentPage />;
    if (path === '/iniciar-sesion') return <AuthPage mode="login" />;
    if (path === '/registro') return <AuthPage mode="register" />;

    // Protected Student Panel Routes
    if (path === '/estudiante') {
      return (
        <RoleGuard allowedRole="student">
          <StudentOverviewPage />
        </RoleGuard>
      );
    }
    if (path === '/estudiante/explorar') {
      return (
        <RoleGuard allowedRole="student">
          <StudentExplorePage />
        </RoleGuard>
      );
    }
    if (path === '/estudiante/mis-clases') {
      return (
        <RoleGuard allowedRole="student">
          <StudentClassesPage />
        </RoleGuard>
      );
    }
    if (path === '/estudiante/aula') {
      return (
        <RoleGuard allowedRole="student">
          <StudentClassroomPage />
        </RoleGuard>
      );
    }
    if (path === '/estudiante/servicios') {
      return (
        <RoleGuard allowedRole="student">
          <StudentServicesPage />
        </RoleGuard>
      );
    }
    if (path === '/estudiante/documentos') {
      return (
        <RoleGuard allowedRole="student">
          <StudentDocumentsPage />
        </RoleGuard>
      );
    }
    if (path === '/estudiante/mi-actividad') {
      return (
        <RoleGuard allowedRole="student">
          <StudentActivityPage />
        </RoleGuard>
      );
    }
    if (path === '/estudiante/comunidad') {
      return (
        <RoleGuard allowedRole="student">
          <StudentCommunityPrivatePage />
        </RoleGuard>
      );
    }
    if (path.startsWith('/estudiante/comunidad/')) {
      const slug = path.slice('/estudiante/comunidad/'.length).split('/')[0];
      return (
        <RoleGuard allowedRole="student">
          <StudentCommunitySpacePrivatePage slug={slug} />
        </RoleGuard>
      );
    }
    if (path === '/estudiante/mensajes') {
      return (
        <RoleGuard allowedRole="student">
          <StudentMessagesPage />
        </RoleGuard>
      );
    }
    if (path === '/estudiante/perfil') {
      return (
        <RoleGuard allowedRole="student">
          <StudentProfilePage />
        </RoleGuard>
      );
    }
    if (path === '/estudiante/configuracion') {
      return (
        <RoleGuard allowedRole="student">
          <StudentSettingsPage />
        </RoleGuard>
      );
    }

    // Protected Lawyer Panel Routes
    if (path === '/abogado') {
      return (
        <RoleGuard allowedRole="lawyer">
          <LawyerOverviewPage />
        </RoleGuard>
      );
    }
    if (path === '/abogado/solicitudes') {
      return (
        <RoleGuard allowedRole="lawyer">
          <LawyerRequestsPage />
        </RoleGuard>
      );
    }
    if (path === '/abogado/agenda') {
      return (
        <RoleGuard allowedRole="lawyer">
          <LawyerAgendaPage />
        </RoleGuard>
      );
    }
    if (path === '/abogado/estudiantes') {
      return (
        <RoleGuard allowedRole="lawyer">
          <LawyerStudentsPage />
        </RoleGuard>
      );
    }
    if (path === '/abogado/clases') {
      return (
        <RoleGuard allowedRole="lawyer">
          <LawyerClassesPage />
        </RoleGuard>
      );
    }
    if (path === '/abogado/servicios') {
      return (
        <RoleGuard allowedRole="lawyer">
          <LawyerServicesPage />
        </RoleGuard>
      );
    }
    if (path === '/abogado/documentos') {
      return (
        <RoleGuard allowedRole="lawyer">
          <LawyerDocumentsPage />
        </RoleGuard>
      );
    }
    if (path === '/abogado/mensajes') {
      return (
        <RoleGuard allowedRole="lawyer">
          <LawyerMessagesPage />
        </RoleGuard>
      );
    }
    if (path === '/abogado/perfil') {
      return (
        <RoleGuard allowedRole="lawyer">
          <LawyerProfilePage />
        </RoleGuard>
      );
    }
    if (path === '/abogado/configuracion') {
      return (
        <RoleGuard allowedRole="lawyer">
          <LawyerSettingsPage />
        </RoleGuard>
      );
    }

    return <NotFoundPage />;
  };

  return (
    <div className="min-h-screen bg-white text-[#1A0B2E]">
      <TopNav />
      <main>{renderRoute()}</main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider>
        <OrbiRouter />
      </RouterProvider>
    </AuthProvider>
  );
}
