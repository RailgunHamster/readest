// @vitest-environment happy-dom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { authFetch } = vi.hoisted(() => ({ authFetch: vi.fn<typeof fetch>() }));

// Keep the real SDK to catch any remote auth requests from the local-only context.
vi.mock('@/utils/supabase', async () => {
  const { createClient } = await import('@supabase/supabase-js');
  return {
    supabase: createClient('https://auth.example.test', 'test-anon-key', {
      global: { fetch: authFetch },
      auth: {
        autoRefreshToken: false,
        detectSessionInUrl: false,
        storageKey: 'logout-test-session',
      },
    }),
  };
});

vi.mock('posthog-js', () => ({ default: { identify: vi.fn() } }));

import { AuthProvider, useAuth } from '@/context/AuthContext';

beforeEach(() => {
  localStorage.clear();
  authFetch.mockReset();
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('AuthContext logout', () => {
  it('keeps the anonymous identity on logout and refresh without remote auth requests', async () => {
    const { result, unmount } = renderHook(() => useAuth(), { wrapper: AuthProvider });
    const user = result.current.user;
    expect(user?.id).toBeTruthy();
    expect(user?.email).toBe('');
    expect(localStorage.getItem('anon-user-id')).toBe(user?.id);
    expect(result.current.token).toBeNull();

    act(() => {
      result.current.logout();
    });

    await act(async () => {
      await expect(result.current.refresh()).resolves.toBe(false);
    });

    expect(authFetch).not.toHaveBeenCalled();
    expect(result.current.token).toBeNull();
    expect(result.current.user).toBe(user);
    expect(localStorage.getItem('anon-user-id')).toBe(user?.id);
    for (const key of ['token', 'refresh_token', 'user', 'logout-test-session']) {
      expect(localStorage.getItem(key), key).toBeNull();
    }

    unmount();
    const remounted = renderHook(() => useAuth(), { wrapper: AuthProvider });
    expect(remounted.result.current.user?.id).toBe(user?.id);
    expect(remounted.result.current.token).toBeNull();
    expect(authFetch).not.toHaveBeenCalled();
  });
});
