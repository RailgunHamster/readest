// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';

import type { Book } from '@/types/book';
import type { UserPlan } from '@/types/quota';

const state = vi.hoisted(() => ({
  user: { id: 'u1' } as { id: string } | null,
  plan: 'free' as UserPlan | undefined,
  customizationPurchased: false,
}));
const queueAbsOfflineDownload = vi.hoisted(() => vi.fn(() => 'transfer-1'));

vi.mock('@/hooks/useTranslation', () => ({ useTranslation: () => (text: string) => text }));
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ user: state.user }) }));
vi.mock('@/services/transferManager', () => ({
  transferManager: { queueAbsOfflineDownload },
}));

const { useAbsOfflineDownload } = await import('@/app/library/hooks/useAbsOfflineDownload');

const book = { hash: 'h1', format: 'ABS', title: 'Alice' } as Book;

beforeEach(() => {
  vi.clearAllMocks();
  state.user = { id: 'u1' };
  state.plan = 'free';
  state.customizationPurchased = false;
});

// Account/plan gating was removed from this fork: every user queues the
// download directly and no Premium label or upgrade/sign-in route exists.
describe('useAbsOfflineDownload', () => {
  it('queues the download for any user without a premium label', () => {
    const { result } = renderHook(() => useAbsOfflineDownload());

    expect(result.current.offlinePremiumLabel).toBeUndefined();
    result.current.handleBookOfflineDownload(book);

    expect(queueAbsOfflineDownload).toHaveBeenCalledWith(book, 1);
  });

  it('queues the download for a signed-out user too', () => {
    state.user = null;
    state.plan = undefined;
    const { result } = renderHook(() => useAbsOfflineDownload());

    expect(result.current.offlinePremiumLabel).toBeUndefined();
    result.current.handleBookOfflineDownload(book);

    expect(queueAbsOfflineDownload).toHaveBeenCalledWith(book, 1);
  });

  it('queues every book of a bulk download', () => {
    const other = { hash: 'h2', format: 'ABS', title: 'Bob' } as Book;
    const { result } = renderHook(() => useAbsOfflineDownload());

    result.current.handleBooksOfflineDownload([book, other]);

    expect(queueAbsOfflineDownload).toHaveBeenCalledWith(book, 1);
    expect(queueAbsOfflineDownload).toHaveBeenCalledWith(other, 1);
  });
});
