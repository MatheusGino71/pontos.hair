export interface PageTransition {
  skipTransition: () => void;
  finished: Promise<unknown>;
  ready: Promise<unknown>;
  updateCallbackDone: Promise<unknown>;
}

export function routePath(route: string) {
  return route.split(/[?#]/)[0] || '/';
}

interface RouteNavigationOptions {
  initialRoute: string;
  readRoute: () => string;
  commit: (route: string, mode: 'native' | 'fallback') => void;
  reducedMotion: () => boolean;
  startTransition?: (update: () => void) => PageTransition;
}

// Keep hash links and browser history native. Only the visual update is enhanced.
export function createRouteNavigation(options: RouteNavigationOptions) {
  let requestedRoute = options.initialRoute;
  let revision = 0;
  let transition: PageTransition | undefined;

  function navigate() {
    const next = options.readRoute();
    if (next === requestedRoute) return;
    const pageChanged = routePath(next) !== routePath(requestedRoute);
    requestedRoute = next;
    const requestRevision = ++revision;
    transition?.skipTransition();
    transition = undefined;

    const commit = (mode: 'native' | 'fallback') => {
      if (requestRevision === revision) options.commit(next, mode);
    };
    if (!pageChanged || options.reducedMotion() || !options.startTransition) {
      commit('fallback');
      return;
    }
    try {
      transition = options.startTransition(() => commit('native'));
      // Rapid navigation and a hidden tab can legitimately skip a transition.
      void transition.ready.catch(() => {});
      void transition.finished.catch(() => {});
      void transition.updateCallbackDone.catch(() => commit('fallback'));
    } catch {
      commit('fallback');
    }
  }

  function dispose() {
    revision++;
    transition?.skipTransition();
  }
  return { navigate, dispose };
}
