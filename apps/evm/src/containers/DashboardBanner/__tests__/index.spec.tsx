import { useQuery } from '@tanstack/react-query';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { useStore as useLayoutStore } from 'containers/Layout/store';
import { defaultUserChainSettings, useUserChainSettings } from 'hooks/useUserChainSettings';
import { useAnalytics } from 'libs/analytics';
import { en } from 'libs/translations';
import { useStore } from 'store';
import { renderComponent } from 'testUtils/render';
import { ChainId } from 'types';

import { DashboardBanner } from '..';
import { dashboardBanner } from '../config';

const captureAnalyticEventMock = vi.fn();

const PendingRequest: React.FC = () => {
  useQuery({ queryKey: ['pending-request'], queryFn: () => new Promise<string>(() => {}) });
  return null;
};

describe('DashboardBanner', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-22T00:00:00Z') });
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    captureAnalyticEventMock.mockClear();
    (useAnalytics as Mock).mockImplementation(() => ({
      captureAnalyticEvent: captureAnalyticEventMock,
    }));
    (useUserChainSettings as Mock).mockImplementation(() => [defaultUserChainSettings, vi.fn()]);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('shows the notice with the date, the copy and the announcement link', async () => {
    renderComponent(<DashboardBanner />);

    await waitFor(() =>
      expect(screen.getByText(en.dashboard.banner.chainSunset.title)).toBeInTheDocument(),
    );

    expect(screen.getByRole('complementary')).toHaveAccessibleName(
      en.dashboard.banner.chainSunset.regionLabel,
    );
    expect(screen.getByText('Support ends Jan 18, 2027')).toBeInTheDocument();
    expect(screen.getByText(en.dashboard.banner.chainSunset.description)).toBeInTheDocument();

    const link = screen.getByRole('link', { name: en.dashboard.banner.chainSunset.linkLabel });
    expect(link).toHaveAttribute('href', dashboardBanner.href);
    expect(link).toHaveAttribute('target', '_blank');

    expect(captureAnalyticEventMock).toHaveBeenCalledWith('promo_banner_viewed', {
      productPromoted: dashboardBanner.id,
      ctaUrl: dashboardBanner.href,
    });
  });

  it('keeps the notice open when the announcement link is clicked', async () => {
    renderComponent(<DashboardBanner />);

    const link = await screen.findByRole('link', {
      name: en.dashboard.banner.chainSunset.linkLabel,
    });
    fireEvent.click(link);

    expect(captureAnalyticEventMock).toHaveBeenCalledWith('promo_banner_cta_click', {
      productPromoted: dashboardBanner.id,
      ctaUrl: dashboardBanner.href,
    });
    expect(screen.getByText(en.dashboard.banner.chainSunset.title)).toBeInTheDocument();
  });

  it('hides the notice on every chain when the minimize button is pressed', async () => {
    renderComponent(<DashboardBanner />);

    fireEvent.click(
      await screen.findByRole('button', { name: en.dashboard.banner.minimizeButtonLabel }),
    );

    expect(captureAnalyticEventMock).toHaveBeenCalledWith('promo_banner_dismissed', {
      productPromoted: dashboardBanner.id,
      ctaUrl: dashboardBanner.href,
    });

    await waitFor(() =>
      expect(
        useStore.getState().userSettings[ChainId.BSC_MAINNET]?.dismissedDashboardBannerIds,
      ).toEqual([dashboardBanner.id]),
    );
    expect(
      useStore.getState().userSettings[ChainId.ARBITRUM_ONE]?.dismissedDashboardBannerIds,
    ).toEqual([dashboardBanner.id]);
  });

  it('does not show a notice that was already hidden', async () => {
    (useUserChainSettings as Mock).mockImplementation(() => [
      { ...defaultUserChainSettings, dismissedDashboardBannerIds: [dashboardBanner.id] },
      vi.fn(),
    ]);

    renderComponent(<DashboardBanner />);

    await new Promise(resolve => setTimeout(resolve, 1000));

    expect(screen.queryByText(en.dashboard.banner.chainSunset.title)).not.toBeInTheDocument();
    expect(captureAnalyticEventMock).not.toHaveBeenCalled();
  });

  it('waits until no other dialog is open', async () => {
    renderComponent(
      <>
        <div role="dialog">VIP</div>
        <DashboardBanner />
      </>,
    );

    await new Promise(resolve => setTimeout(resolve, 1000));

    expect(screen.queryByText(en.dashboard.banner.chainSunset.title)).not.toBeInTheDocument();
  });

  it('reports the view with the latest analytics callback', async () => {
    const dialog = document.createElement('div');
    dialog.setAttribute('role', 'dialog');
    document.body.appendChild(dialog);

    const { rerender } = renderComponent(<DashboardBanner />);

    const latestCaptureAnalyticEventMock = vi.fn();
    (useAnalytics as Mock).mockImplementation(() => ({
      captureAnalyticEvent: latestCaptureAnalyticEventMock,
    }));
    rerender(<DashboardBanner />);

    act(() => dialog.remove());
    await screen.findByText(en.dashboard.banner.chainSunset.title, undefined, { timeout: 2000 });

    expect(captureAnalyticEventMock).not.toHaveBeenCalled();
    expect(latestCaptureAnalyticEventMock).toHaveBeenCalledWith('promo_banner_viewed', {
      productPromoted: dashboardBanner.id,
      ctaUrl: dashboardBanner.href,
    });
  });

  it('reports one view per visit, even when the notice shows again after a dialog closes', async () => {
    const { unmount } = renderComponent(<DashboardBanner />);

    await screen.findByText(en.dashboard.banner.chainSunset.title);

    const dialog = document.createElement('div');
    dialog.setAttribute('role', 'dialog');
    act(() => {
      document.body.appendChild(dialog);
    });
    await waitFor(() =>
      expect(screen.queryByText(en.dashboard.banner.chainSunset.title)).not.toBeInTheDocument(),
    );

    act(() => dialog.remove());
    await screen.findByText(en.dashboard.banner.chainSunset.title, undefined, { timeout: 2000 });

    expect(captureAnalyticEventMock).toHaveBeenCalledTimes(1);

    unmount();
    renderComponent(<DashboardBanner />);
    await screen.findByText(en.dashboard.banner.chainSunset.title);

    expect(captureAnalyticEventMock).toHaveBeenCalledTimes(2);
  });

  it('stops waiting for a request that gets no answer after 10 seconds', async () => {
    vi.useFakeTimers({
      toFake: ['Date', 'setTimeout', 'clearTimeout'],
      now: new Date('2026-12-22T00:00:00Z'),
    });

    renderComponent(
      <>
        <PendingRequest />
        <DashboardBanner />
      </>,
    );

    await act(() => vi.advanceTimersByTimeAsync(9900));
    expect(screen.queryByText(en.dashboard.banner.chainSunset.title)).not.toBeInTheDocument();

    await act(() => vi.advanceTimersByTimeAsync(100));
    await act(() => vi.advanceTimersByTimeAsync(800));
    expect(screen.getByText(en.dashboard.banner.chainSunset.title)).toBeInTheDocument();
  });

  it('reserves space under the footer only while the notice shows', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(270);

    const { unmount } = renderComponent(<DashboardBanner />);

    expect(useLayoutStore.getState().footerInsetPx).toBe(0);

    await screen.findByText(en.dashboard.banner.chainSunset.title);
    expect(useLayoutStore.getState().footerInsetPx).toBe(302);

    unmount();
    expect(useLayoutStore.getState().footerInsetPx).toBe(0);
  });

  it('still shows the notice right before the end time', async () => {
    vi.setSystemTime(new Date('2027-01-18T09:59:00Z'));

    renderComponent(<DashboardBanner />);

    expect(await screen.findByText(en.dashboard.banner.chainSunset.title)).toBeInTheDocument();
  });

  it('does not show the notice from the end time', async () => {
    vi.setSystemTime(new Date('2027-01-18T10:00:00Z'));

    renderComponent(<DashboardBanner />);

    await new Promise(resolve => setTimeout(resolve, 1000));

    expect(screen.queryByText(en.dashboard.banner.chainSunset.title)).not.toBeInTheDocument();
  });
});
