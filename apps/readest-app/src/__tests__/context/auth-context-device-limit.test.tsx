// @vitest-environment happy-dom
import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from '@/context/AuthContext';

const remoteCheck = vi.hoisted(() => vi.fn());
vi.mock('@/libs/syncDevices', () => ({ checkSignInDeviceLimit: remoteCheck }));

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

it('opens a local reader without consulting remote device limits', () => {
  const { result } = renderHook(useAuth, { wrapper: AuthProvider });
  expect(result.current.token).toBeNull();
  expect(result.current.user?.id).toBeTruthy();
  expect(remoteCheck).not.toHaveBeenCalled();
});

it('keeps the same local device identity across reloads', () => {
  const first = renderHook(useAuth, { wrapper: AuthProvider });
  const id = first.result.current.user?.id;
  first.unmount();
  const second = renderHook(useAuth, { wrapper: AuthProvider });
  expect(second.result.current.user?.id).toBe(id);
  expect(second.result.current.token).toBeNull();
  expect(remoteCheck).not.toHaveBeenCalled();
});
