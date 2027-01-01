export const NEW_YEAR_GREETING_ENABLED = true;
export const NEW_YEAR_GREETING_SESSION_KEY = 'nafe_newyear_2027_seen_v1';

export interface GreetingVisibilityContext {
  pathname: string;
  search: string;
  alreadySeen: boolean;
  enabled?: boolean;
}

export function evaluateNewYearGreetingVisibility(ctx: GreetingVisibilityContext): boolean {
  const isEnabled = ctx.enabled ?? NEW_YEAR_GREETING_ENABLED;
  if (!isEnabled) {
    return false;
  }

  if (ctx.pathname === '/admin' || ctx.pathname.startsWith('/admin/')) {
    return false;
  }

  const params = new URLSearchParams(ctx.search);
  if (params.get('autostart') === '1') {
    return false;
  }

  if (ctx.pathname !== '/') {
    return false;
  }

  if (ctx.alreadySeen) {
    return false;
  }

  return true;
}

export function hasSeenNewYearGreeting(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.sessionStorage.getItem(NEW_YEAR_GREETING_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markNewYearGreetingSeen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(NEW_YEAR_GREETING_SESSION_KEY, '1');
  } catch {
    // Ignore sessionStorage restrictions
  }
}

export function shouldShowNewYearGreeting(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') {
    markNewYearGreetingSeen();
    return false;
  }

  return evaluateNewYearGreetingVisibility({
    pathname: window.location.pathname,
    search: window.location.search,
    alreadySeen: hasSeenNewYearGreeting(),
  });
}
