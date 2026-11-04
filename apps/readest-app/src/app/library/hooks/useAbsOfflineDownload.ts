import { useCallback } from 'react';
import { transferManager } from '@/services/transferManager';
import type { Book } from '@/types/book';

/**
 * "Download for Offline" on an Audiobookshelf book (#6256). Account/plan
 * gating was removed from this fork, so the download is queued for everyone
 * and there is no premium label or upgrade/sign-in route to offer.
 */
export const useAbsOfflineDownload = () => {
  const handleBooksOfflineDownload = useCallback((books: Book[]) => {
    for (const book of books) transferManager.queueAbsOfflineDownload(book, 1);
  }, []);
  const handleBookOfflineDownload = useCallback(
    (book: Book) => handleBooksOfflineDownload([book]),
    [handleBooksOfflineDownload],
  );

  return { handleBookOfflineDownload, handleBooksOfflineDownload, offlinePremiumLabel: undefined };
};
