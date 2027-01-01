import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateNewYearGreetingVisibility } from './greeting';

test('evaluateNewYearGreetingVisibility embeds greeting directly on home page until disabled', () => {
  // Fresh home visit -> show automatically
  assert.equal(
    evaluateNewYearGreetingVisibility({
      pathname: '/',
      search: '',
      alreadySeen: false,
    }),
    true
  );

  // Disabled switch -> hide everywhere
  assert.equal(
    evaluateNewYearGreetingVisibility({
      pathname: '/',
      search: '',
      alreadySeen: false,
      enabled: false,
    }),
    false
  );

  // Already seen in current session -> hide
  assert.equal(
    evaluateNewYearGreetingVisibility({
      pathname: '/',
      search: '',
      alreadySeen: true,
    }),
    false
  );

  // Subpages and admin -> hide
  assert.equal(
    evaluateNewYearGreetingVisibility({
      pathname: '/projects',
      search: '',
      alreadySeen: false,
    }),
    false
  );
  assert.equal(
    evaluateNewYearGreetingVisibility({
      pathname: '/admin',
      search: '',
      alreadySeen: false,
    }),
    false
  );
  assert.equal(
    evaluateNewYearGreetingVisibility({
      pathname: '/admin/dashboard',
      search: '',
      alreadySeen: false,
    }),
    false
  );

  // ?autostart=1 suppresses greeting
  assert.equal(
    evaluateNewYearGreetingVisibility({
      pathname: '/',
      search: '?autostart=1',
      alreadySeen: false,
    }),
    false
  );
});
