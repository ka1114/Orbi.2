import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

interface RouterContextValue {
  path: string;
  search: string;
  navigate: (to: string) => void;
  goBack: (fallback?: string) => void;
}

const RouterContext = createContext<RouterContextValue>({
  path: '/',
  search: '',
  navigate: () => {},
  goBack: () => {},
});

function readLocation() {
  const pathname = window.location.pathname || '/';
  const normalized = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  return {
    path: normalized || '/',
    search: window.location.search || '',
  };
}

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [loc, setLoc] = useState(readLocation);
  const internalDepthRef = useRef(0);

  useEffect(() => {
    const onPopState = () => {
      internalDepthRef.current = Math.max(0, internalDepthRef.current - 1);
      setLoc(readLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    const nextPath =
      url.pathname.length > 1 && url.pathname.endsWith('/') ? url.pathname.slice(0, -1) : url.pathname;
    const nextFull = `${nextPath}${url.search}`;
    const currentFull = `${window.location.pathname}${window.location.search}`;

    if (nextFull === currentFull) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    internalDepthRef.current += 1;
    window.history.pushState({}, '', nextFull);
    setLoc({ path: nextPath || '/', search: url.search });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const goBack = useCallback(
    (fallback = '/') => {
      if (internalDepthRef.current > 0) {
        window.history.back();
      } else {
        navigate(fallback);
      }
    },
    [navigate],
  );

  return (
    <RouterContext.Provider value={{ path: loc.path, search: loc.search, navigate, goBack }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  return useContext(RouterContext);
}
