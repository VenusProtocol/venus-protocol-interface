import { fireEvent } from '@testing-library/react';
import type { Mock } from 'vitest';

import { useAnalytics } from 'libs/analytics/useAnalytics';
import { renderComponent } from 'testUtils/render';

import { SUMMARY_DELAY_MS, SecurityTelemetry } from '..';

vi.mock('libs/analytics/useAnalytics', () => ({
  useAnalytics: vi.fn(),
}));

const captureAnalyticEventMock = vi.fn();

const dispatchViolation = (props: Partial<SecurityPolicyViolationEvent>) => {
  const event = new Event('securitypolicyviolation');
  Object.assign(event, {
    effectiveDirective: 'connect-src',
    blockedURI: 'https://unknown.example.com/rpc/secret-key',
    sourceFile: 'https://venus.io/assets/index.js?v=1',
    sample: '',
    disposition: 'report',
    ...props,
  });
  document.dispatchEvent(event);
};

const getCapturedEvents = (eventName: string) =>
  captureAnalyticEventMock.mock.calls.filter(([name]) => name === eventName);

describe('SecurityTelemetry', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    captureAnalyticEventMock.mockClear();
    (useAnalytics as Mock).mockReturnValue({ captureAnalyticEvent: captureAnalyticEventMock });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('does not report an iframe embedding for top-level pages', () => {
    renderComponent(<SecurityTelemetry />);

    expect(getCapturedEvents('app_embedded_in_iframe')).toHaveLength(0);
  });

  it('reports an iframe embedding with its ancestor origins', () => {
    vi.spyOn(window, 'top', 'get').mockReturnValue({} as Window);
    vi.spyOn(document, 'referrer', 'get').mockReturnValue('https://app.safe.global/apps/open');

    renderComponent(<SecurityTelemetry />);

    const embeddings = getCapturedEvents('app_embedded_in_iframe');

    expect(embeddings).toHaveLength(1);
    expect(embeddings[0][1]).toMatchObject({
      ancestorOrigins: [],
      referrerOrigin: 'https://app.safe.global',
    });
  });

  it('captures each distinct violation once with origins only', () => {
    renderComponent(<SecurityTelemetry />);

    dispatchViolation({});
    dispatchViolation({});
    dispatchViolation({ effectiveDirective: 'script-src-elem', blockedURI: 'inline' });

    const violations = getCapturedEvents('csp_violation_observed');

    expect(violations).toHaveLength(2);
    expect(violations[0][1]).toMatchObject({
      effectiveDirective: 'connect-src',
      blockedOrigin: 'https://unknown.example.com',
      sourceFile: 'https://venus.io/assets/index.js',
      disposition: 'report',
    });
    expect(violations[1][1]).toMatchObject({
      effectiveDirective: 'script-src-elem',
      blockedOrigin: 'inline',
    });
  });

  it('captures one summary with violation counts after the delay', () => {
    renderComponent(<SecurityTelemetry />);

    dispatchViolation({});
    dispatchViolation({});
    vi.advanceTimersByTime(SUMMARY_DELAY_MS);
    vi.advanceTimersByTime(SUMMARY_DELAY_MS);

    const summaries = getCapturedEvents('csp_session_summary');

    expect(summaries).toHaveLength(1);
    expect(summaries[0][1]).toMatchObject({
      violationCounts: { 'connect-src': 2 },
      resourceOrigins: {},
    });
  });

  it('captures the summary when the page gets hidden', () => {
    renderComponent(<SecurityTelemetry />);

    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    fireEvent(document, new Event('visibilitychange'));

    expect(getCapturedEvents('csp_session_summary')).toHaveLength(1);
  });
});
