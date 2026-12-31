import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateNewYearGreetingVisibility,
  isGreetingPreviewRequested,
  isWithinNewYearWindow,
} from './greeting';

test('isWithinNewYearWindow matches Dec 31 2026 through Jan 7 2027 inclusive', () => {
  assert.equal(isWithinNewYearWindow(new Date('2026-12-30T23:59:59.999')), false);
  assert.equal(isWithinNewYearWindow(new Date('2026-12-31T00:00:00')), true);
  assert.equal(isWithinNewYearWindow(new Date('2026-12-31T18:30:00')), true);
  assert.equal(isWithinNewYearWindow(new Date('2027-01-01T00:05:00')), true);
  assert.equal(isWithinNewYearWindow(new Date('2027-01-07T23:59:59.999')), true);
  assert.equal(isWithinNewYearWindow(new Date('2027-01-08T00:00:00')), false);
  assert.equal(isWithinNewYearWindow(new Date('invalid-date')), false);
});

test('evaluateNewYearGreetingVisibility respects path, session state, and query overrides', () => {
  const inside = new Date('2026-12-31T20:00:00');
  const outside = new Date('2027-02-01T12:00:00');

  // Fresh home visit inside window -> show
  assert.equal(
    evaluateNewYearGreetingVisibility({
      pathname: '/',
      search: '',
      now: inside,
      alreadySeen: false,
    }),
    true
  );

  // Already seen in session -> hide
  assert.equal(
    evaluateNewYearGreetingVisibility({
      pathname: '/',
      search: '',
      now: inside,
      alreadySeen: true,
    }),
    false
  );

  // Outside window -> hide
  assert.equal(
    evaluateNewYearGreetingVisibility({
      pathname: '/',
      search: '',
      now: outside,
      alreadySeen: false,
    }),
    false
  );

  // Subpages and admin -> hide
  assert.equal(
    evaluateNewYearGreetingVisibility({
      pathname: '/projects',
      search: '',
      now: inside,
      alreadySeen: false,
    }),
    false
  );
  assert.equal(
    evaluateNewYearGreetingVisibility({
      pathname: '/admin',
      search: '',
      now: inside,
      alreadySeen: false,
    }),
    false
  );

  // ?autostart=1 suppresses greeting
  assert.equal(
    evaluateNewYearGreetingVisibility({
      pathname: '/',
      search: '?autostart=1',
      now: inside,
      alreadySeen: false,
    }),
    false
  );

  // ?greeting=1 previews greeting even outside window or after seen, except on /admin
  assert.equal(
    evaluateNewYearGreetingVisibility({
      pathname: '/',
      search: '?greeting=1',
      now: outside,
      alreadySeen: true,
    }),
    true
  );
  assert.equal(
    evaluateNewYearGreetingVisibility({
      pathname: '/admin',
      search: '?greeting=1',
      now: inside,
      alreadySeen: false,
    }),
    false
  );
  assert.equal(isGreetingPreviewRequested('?greeting=1'), true);
  assert.equal(isGreetingPreviewRequested('?foo=bar'), false);
});
