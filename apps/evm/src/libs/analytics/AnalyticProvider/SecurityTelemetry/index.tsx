import { useEffect, useRef } from 'react';

import config from 'config';
import { useAnalytics } from '../../useAnalytics';
import { getInAppBrowser } from './getInAppBrowser';
import { getUrlOrigin } from './getUrlOrigin';
import { getUrlWithoutQuery } from './getUrlWithoutQuery';

export const SUMMARY_DELAY_MS = 60_000;

export const SecurityTelemetry: React.FC = () => {
  const { captureAnalyticEvent } = useAnalytics();

  const captureAnalyticEventRef = useRef(captureAnalyticEvent);
  captureAnalyticEventRef.current = captureAnalyticEvent;

  useEffect(() => {
    const inAppBrowser = getInAppBrowser(window.navigator.userAgent);

    if (window.self !== window.top) {
      const { ancestorOrigins } = window.location;

      captureAnalyticEventRef.current('app_embedded_in_iframe', {
        ancestorOrigins: ancestorOrigins ? Array.from(ancestorOrigins) : [],
        referrerOrigin: getUrlOrigin(document.referrer),
        isSafeApp: config.isSafeApp,
      });
    }

    const violationCounts: Record<string, number> = {};
    const capturedViolationKeys = new Set<string>();

    const handleViolation = (event: SecurityPolicyViolationEvent) => {
      const { effectiveDirective, disposition } = event;
      violationCounts[effectiveDirective] = (violationCounts[effectiveDirective] ?? 0) + 1;

      const blockedOrigin = getUrlOrigin(event.blockedURI) ?? 'unknown';
      const sourceFile = getUrlWithoutQuery(event.sourceFile);
      const violationKey = [effectiveDirective, blockedOrigin, sourceFile].join('|');

      if (capturedViolationKeys.has(violationKey)) {
        return;
      }

      capturedViolationKeys.add(violationKey);

      captureAnalyticEventRef.current('csp_violation_observed', {
        effectiveDirective,
        blockedOrigin,
        sourceFile,
        sample: event.sample || undefined,
        disposition,
        inAppBrowser,
      });
    };

    const resourceOrigins: Record<string, Set<string>> = {};

    const handleResourceEntries = (entries: PerformanceEntryList) => {
      for (const entry of entries as PerformanceResourceTiming[]) {
        const origin = getUrlOrigin(entry.name);

        if (!origin || origin === window.location.origin) {
          continue;
        }

        const origins = resourceOrigins[entry.initiatorType] ?? new Set<string>();
        origins.add(origin);
        resourceOrigins[entry.initiatorType] = origins;
      }
    };

    let resourceObserver: PerformanceObserver | undefined;

    if (typeof PerformanceObserver !== 'undefined') {
      resourceObserver = new PerformanceObserver(list => handleResourceEntries(list.getEntries()));
      resourceObserver.observe({ type: 'resource', buffered: true });
    }

    let isSummaryCaptured = false;

    const captureSummary = () => {
      if (isSummaryCaptured) {
        return;
      }

      isSummaryCaptured = true;

      captureAnalyticEventRef.current('csp_session_summary', {
        violationCounts: { ...violationCounts },
        resourceOrigins: Object.fromEntries(
          Object.entries(resourceOrigins).map(([initiatorType, origins]) => [
            initiatorType,
            Array.from(origins).sort(),
          ]),
        ),
        inAppBrowser,
      });
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        captureSummary();
      }
    };

    const summaryTimeoutId = window.setTimeout(captureSummary, SUMMARY_DELAY_MS);

    document.addEventListener('securitypolicyviolation', handleViolation);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearTimeout(summaryTimeoutId);
      resourceObserver?.disconnect();
      document.removeEventListener('securitypolicyviolation', handleViolation);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return null;
};
