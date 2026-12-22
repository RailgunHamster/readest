// @vitest-environment happy-dom
import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from '@/context/AuthContext';

const sdk = vi.hoisted(() => ({ refreshSession: vi.fn(), onAuthStateChange: vi.fn() }));
vi.mock('@/utils/supabase', () => ({ supabase: { auth: sdk } }));

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('local-only startup session', () => {
  it('creates an anonymous identity without a stored account', () => {
    const { result } = renderHook(useAuth, { wrapper: AuthProvider });
    expect(result.current.token).toBeNull();
    expect(result.current.user?.id).toBe(localStorage.getItem('anon-user-id'));
    expect(result.current.user?.id).toBeTruthy();
    expect(sdk.onAuthStateChange).not.toHaveBeenCalled();
  });

  it('ignores stale account tokens and retains the local identity across restarts', async () => {
    localStorage.setItem('token', 'expired-test-token');
    localStorage.setItem('refresh_token', 'unused-test-token');
    localStorage.setItem('user', JSON.stringify({ id: 'previous-account' }));
    const first = renderHook(useAuth, { wrapper: AuthProvider });
    const id = first.result.current.user?.id;
    expect(id).not.toBe('previous-account');
    expect(first.result.current.token).toBeNull();
    first.unmount();
    const second = renderHook(useAuth, { wrapper: AuthProvider });
    expect(second.result.current.user?.id).toBe(id);
    await expect(second.result.current.refresh()).resolves.toBe(false);
    expect(sdk.refreshSession).not.toHaveBeenCalled();
  });
});
