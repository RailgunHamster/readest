// @vitest-environment happy-dom
import { act, cleanup, renderHook } from '@testing-library/react';
import type { User } from '@supabase/supabase-js';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from '@/context/AuthContext';

const h = vi.hoisted(() => ({ claimGiftCards: vi.fn(), refreshSession: vi.fn() }));
vi.mock('@/utils/supabase', () => ({ supabase: { auth: { refreshSession: h.refreshSession } } }));
vi.mock('@/libs/payment/gift/client', () => ({ claimGiftCards: h.claimGiftCards }));

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

it('does not claim remote gifts or refresh a remote session on startup', async () => {
  const { result } = renderHook(useAuth, { wrapper: AuthProvider });
  expect(result.current.user?.id).toBeTruthy();
  await expect(result.current.refresh()).resolves.toBe(false);
  expect(h.claimGiftCards).not.toHaveBeenCalled();
  expect(h.refreshSession).not.toHaveBeenCalled();
});

it('accepts explicit in-memory identity without starting billing operations', () => {
  const { result } = renderHook(useAuth, { wrapper: AuthProvider });
  const user = { id: 'test-user' } as User;
  act(() => result.current.login('test-token', user));
  expect(result.current.user).toEqual(user);
  expect(result.current.token).toBe('test-token');
  expect(h.claimGiftCards).not.toHaveBeenCalled();
  expect(h.refreshSession).not.toHaveBeenCalled();
});
