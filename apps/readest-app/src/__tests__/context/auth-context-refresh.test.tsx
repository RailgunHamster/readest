// @vitest-environment happy-dom
import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from '@/context/AuthContext';

const { refreshSession } = vi.hoisted(() => ({ refreshSession: vi.fn() }));
vi.mock('@/utils/supabase', () => ({
  supabase: {
    auth: {
      refreshSession,
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: vi.fn() } } }),
    },
  },
}));
vi.mock('posthog-js', () => ({ default: { identify: vi.fn() } }));
afterEach(cleanup);

it('resolves false without refreshing a remote session or changing local auth', async () => {
  const { result } = renderHook(useAuth, { wrapper: AuthProvider });
  const { token, user } = result.current;

  await expect(result.current.refresh()).resolves.toBe(false);

  expect(refreshSession).not.toHaveBeenCalled();
  expect(result.current.token).toBe(token);
  expect(result.current.user).toBe(user);
});
