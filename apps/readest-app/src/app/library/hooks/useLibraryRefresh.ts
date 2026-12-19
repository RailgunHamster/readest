import type { RefObject } from 'react';
import { useABSSync } from '@/hooks/useABSSync';
import { useBookOrbitLibrarySync } from '@/hooks/useBookOrbitLibrarySync';
import { useOPDSSubscriptions } from '@/hooks/useOPDSSubscriptions';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';

export function useLibraryRefresh(
  scrollRef: RefObject<HTMLDivElement | null>,
  pullLibrary: (fullRefresh?: boolean, verbose?: boolean) => Promise<void>,
) {
  const { checkOPDSSubscriptions } = useOPDSSubscriptions();
  const { checkABSServers } = useABSSync();
  const { checkBookOrbitLibrary } = useBookOrbitLibrarySync();

  // Account login was removed, so pull-to-refresh always refreshes: there is
  // no sign-in route to bounce to when no external source is configured.
  const refresh = async (fullRefresh: boolean) => {
    await pullLibrary(fullRefresh, true);
    await checkOPDSSubscriptions(true);
    await checkABSServers();
    await checkBookOrbitLibrary();
  };

  usePullToRefresh(
    scrollRef,
    () => refresh(false),
    () => refresh(true),
  );
}
