export const NEW_YEAR_GREETING_SESSION_KEY = 'nafe_newyear_2027_seen_v1';
export const NEW_YEAR_START_ISO = '2026-12-31T00:00:00';
export const NEW_YEAR_END_ISO = '2027-01-07T23:59:59.999';

export interface GreetingVisibilityContext {
  pathname: string;
  search: string;
  now: Date;
  alreadySeen: boolean;
}

export function isWithinNewYearWindow(now: Date): boolean {
  const timestamp = now.getTime();
  if (!Number.isFinite(timestamp)) return false;
  const start = new Date(NEW_YEAR_START_ISO).getTime();
  const end = new Date(NEW_YEAR_END_ISO).getTime();
  return timestamp >= start && timestamp <= end;
}

export function evaluateNewYearGreetingVisibility(ctx: GreetingVisibilityContext): boolean {
  if (ctx.pathname === '/admin' || ctx.pathname.startsWith('/admin/')) {
    return false;
  }

  const params = new URLSearchParams(ctx.search);
  if (params.get('autostart') === '1') {
    return false;
  }

  if (params.get('greeting') === '1') {
    return true;
  }

  if (ctx.pathname !== '/') {
    return false;
  }

  if (ctx.alreadySeen) {
    return false;
  }

  return isWithinNewYearWindow(ctx.now);
}

export function isGreetingPreviewRequested(search?: string): boolean {
  if (typeof window === 'undefined' && search === undefined) return false;
  const raw = search ?? window.location.search;
  return new URLSearchParams(raw).get('greeting') === '1';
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

export function shouldShowNewYearGreeting(now: Date = new Date()): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') {
    markNewYearGreetingSeen();
    return false;
  }

  return evaluateNewYearGreetingVisibility({
    pathname: window.location.pathname,
    search: window.location.search,
    now,
    alreadySeen: hasSeenNewYearGreeting(),
  });
}
