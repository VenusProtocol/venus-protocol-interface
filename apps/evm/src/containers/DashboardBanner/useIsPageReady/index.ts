import { useIsFetching } from '@tanstack/react-query';
import { useAccountAddress } from 'libs/wallet';
import { useEffect, useState } from 'react';
import { isAnotherDialogOpen } from 'utilities/isAnotherDialogOpen';

const SHOW_DELAY_MS = 800;

export const useIsPageReady = ({ enabled }: { enabled: boolean }) => {
  const { isAccountPending } = useAccountAddress();
  const firstLoadCount = useIsFetching({ predicate: query => query.state.data === undefined });
  const [isPageClear, setIsPageClear] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const isPageLoading = !!isAccountPending || firstLoadCount > 0;
  const canShow = enabled && isPageClear && (isReady || !isPageLoading);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const updatePageClear = () => setIsPageClear(!isAnotherDialogOpen());

    const observer = new MutationObserver(updatePageClear);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['open', 'role', 'style', 'class', 'hidden'],
    });

    updatePageClear();

    return () => observer.disconnect();
  }, [enabled]);

  useEffect(() => {
    if (!canShow) {
      setIsReady(false);
      return;
    }

    const timeoutId = window.setTimeout(() => setIsReady(true), SHOW_DELAY_MS);

    return () => window.clearTimeout(timeoutId);
  }, [canShow]);

  return canShow && isReady;
};
