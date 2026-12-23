import { useStore } from 'containers/Layout/store';
import { useEffect, useState } from 'react';

const BANNER_MARGIN_PX = 16;

export const useFooterInset = () => {
  const [bannerNode, setBannerNode] = useState<HTMLElement | null>(null);
  const setFooterInsetPx = useStore(state => state.setFooterInsetPx);

  useEffect(() => {
    if (!bannerNode) {
      return;
    }

    const updateFooterInset = () =>
      setFooterInsetPx(bannerNode.offsetHeight + BANNER_MARGIN_PX * 2);

    const resizeObserver = new ResizeObserver(updateFooterInset);
    resizeObserver.observe(bannerNode);

    updateFooterInset();

    return () => {
      resizeObserver.disconnect();
      setFooterInsetPx(0);
    };
  }, [bannerNode, setFooterInsetPx]);

  return setBannerNode;
};
