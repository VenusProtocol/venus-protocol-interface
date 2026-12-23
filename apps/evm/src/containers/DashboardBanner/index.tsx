import { cn } from '@venusprotocol/ui';
import { Icon } from 'components';
import { BODY_PORTAL_ID } from 'constants/layout';
import { Link } from 'containers/Link';
import { useUserChainSettings } from 'hooks/useUserChainSettings';
import { useAnalytics } from 'libs/analytics';
import { useTranslation } from 'libs/translations';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from 'store';

import { SunsetHorizon } from './SunsetHorizon';
import { dashboardBanner } from './config';
import { useFooterInset } from './useFooterInset';
import { useIsPageReady } from './useIsPageReady';

const LEAVE_MS = 200;

export const DashboardBanner: React.FC = () => {
  const { t } = useTranslation();
  const { captureAnalyticEvent } = useAnalytics();
  const captureAnalyticEventRef = useRef(captureAnalyticEvent);
  const hasReportedViewRef = useRef(false);
  const [userChainSettings] = useUserChainSettings();
  const setUserSettings = useStore(state => state.setUserSettings);

  const [banner] = useState(() => dashboardBanner);
  const [isLive] = useState(() => banner.endDate.getTime() > Date.now());
  const [isLeaving, setIsLeaving] = useState(false);
  const [portalNode, setPortalNode] = useState<HTMLElement>();

  const { dismissedDashboardBannerIds } = userChainSettings;
  const isDismissed = dismissedDashboardBannerIds.includes(banner.id);
  const isPageReady = useIsPageReady({ enabled: isLive && !isDismissed });
  const isVisible = isLive && !isDismissed && isPageReady;

  const bannerRef = useFooterInset();

  const analyticProps = { productPromoted: banner.id, ctaUrl: banner.href };

  useEffect(() => {
    setPortalNode(document.getElementById(BODY_PORTAL_ID) || document.body);
  }, []);

  useEffect(() => {
    captureAnalyticEventRef.current = captureAnalyticEvent;
  });

  useEffect(() => {
    if (isVisible && !hasReportedViewRef.current) {
      hasReportedViewRef.current = true;
      captureAnalyticEventRef.current('promo_banner_viewed', {
        productPromoted: banner.id,
        ctaUrl: banner.href,
      });
    }
  }, [isVisible, banner]);

  if (!isVisible || !portalNode) {
    return undefined;
  }

  const minimize = () => {
    captureAnalyticEvent('promo_banner_dismissed', analyticProps);
    setIsLeaving(true);

    window.setTimeout(
      () =>
        setUserSettings({
          settings: {
            dismissedDashboardBannerIds: [...dismissedDashboardBannerIds, banner.id],
          },
        }),
      LEAVE_MS,
    );
  };

  return createPortal(
    <aside
      ref={bannerRef}
      aria-label={t('dashboard.banner.chainSunset.regionLabel')}
      className={cn(
        'fixed bottom-4 left-4 z-50 w-72 max-sm:right-4 max-sm:w-auto',
        isLeaving ? 'animate-banner-out' : 'animate-banner-in',
      )}
    >
      <div className="relative isolate flex w-full flex-col overflow-hidden rounded-xl border border-raised bg-modal text-primary shadow-popup backdrop-blur-popup max-sm:flex-row max-sm:items-start max-sm:gap-3 max-sm:p-3 max-sm:pr-10">
        <SunsetHorizon
          chainIds={banner.chainIds}
          className="h-18 max-sm:size-14 max-sm:overflow-hidden max-sm:rounded-[10px] max-sm:bg-caution/4"
        />

        <div className="relative flex min-w-0 flex-col px-4 pt-3 pb-4 max-sm:p-0">
          <p className="flex items-center gap-x-1.5 text-b2s text-caution">
            <Icon name="countdown" className="size-3.5 text-inherit" />
            {t('dashboard.banner.chainSunset.dateLabel', { date: banner.sunsetDate })}
          </p>

          <p className="mt-1.5 text-p3s max-sm:mt-0.5 max-sm:text-b1s">
            {t('dashboard.banner.chainSunset.title')}
          </p>

          <p className="mt-0.5 text-b1r text-secondary max-sm:mt-0 max-sm:text-b2r">
            {t('dashboard.banner.chainSunset.description')}
          </p>

          <Link
            href={banner.href}
            onClick={() => captureAnalyticEvent('promo_banner_cta_click', analyticProps)}
            className="mt-3 inline-flex items-center gap-x-1 self-start rounded-sm text-b1s focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand max-sm:mt-1.5 max-sm:text-b2s"
          >
            {t('dashboard.banner.chainSunset.linkLabel')}
            <Icon name="externalLink" className="size-3 text-inherit" />
          </Link>
        </div>
      </div>

      <button
        type="button"
        aria-label={t('dashboard.banner.minimizeButtonLabel')}
        onClick={minimize}
        className="absolute top-1 right-1 flex size-8 cursor-pointer items-center justify-center rounded-full text-secondary transition-colors hover:bg-surface-raised hover:text-primary focus-visible:outline-2 focus-visible:outline-brand"
      >
        <Icon name="minus" className="size-5 text-inherit" />
      </button>
    </aside>,
    portalNode,
  );
};
