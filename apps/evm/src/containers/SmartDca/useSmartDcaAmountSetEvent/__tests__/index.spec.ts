import { act } from '@testing-library/react';
import type { Mock } from 'vitest';

import { useAnalytics } from 'libs/analytics';
import { renderHook } from 'testUtils/render';

import { SMART_DCA_AMOUNT_SET_DELAY_MS, useSmartDcaAmountSetEvent } from '..';

const mockCaptureAnalyticEvent = vi.fn();

const fakeEventProps = {
  assetSymbol: 'BTCB',
  stablecoinSymbol: 'USDT',
  usdAmount: 120,
  totalBuys: 12,
  period: 'open' as const,
};

let currentEventProps = fakeEventProps;

const renderAmountSetEvent = () => {
  const rendered = renderHook(() =>
    useSmartDcaAmountSetEvent({
      eventName: 'dca_preview_amount_set',
      eventProps: currentEventProps,
    }),
  );

  return {
    result: rendered.result,
    rerender: (eventProps: typeof fakeEventProps) => {
      currentEventProps = eventProps;
      rendered.rerender();
    },
  };
};

describe('useSmartDcaAmountSetEvent', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    currentEventProps = fakeEventProps;
    mockCaptureAnalyticEvent.mockClear();
    (useAnalytics as Mock).mockReturnValue({ captureAnalyticEvent: mockCaptureAnalyticEvent });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('sends nothing until the user changes the amount', () => {
    const { rerender } = renderAmountSetEvent();

    rerender({ ...fakeEventProps, usdAmount: 240 });
    act(() => {
      vi.advanceTimersByTime(SMART_DCA_AMOUNT_SET_DELAY_MS * 2);
    });

    expect(mockCaptureAnalyticEvent).not.toHaveBeenCalled();
  });

  it('sends one event with the latest values once the user stops typing', () => {
    const { result, rerender } = renderAmountSetEvent();

    act(() => result.current.trigger(false));
    rerender({ ...fakeEventProps, usdAmount: 12 });
    act(() => {
      vi.advanceTimersByTime(SMART_DCA_AMOUNT_SET_DELAY_MS - 100);
    });
    act(() => result.current.trigger(false));
    rerender({ ...fakeEventProps, usdAmount: 1200 });
    act(() => {
      vi.advanceTimersByTime(SMART_DCA_AMOUNT_SET_DELAY_MS - 100);
    });

    expect(mockCaptureAnalyticEvent).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(mockCaptureAnalyticEvent).toHaveBeenCalledTimes(1);
    expect(mockCaptureAnalyticEvent).toHaveBeenCalledWith('dca_preview_amount_set', {
      ...fakeEventProps,
      usdAmount: 1200,
      maxSelected: false,
    });
  });

  it('leaves maxSelected out when the field has no Max button', () => {
    const { result } = renderAmountSetEvent();

    act(() => result.current.trigger());
    act(() => {
      vi.advanceTimersByTime(SMART_DCA_AMOUNT_SET_DELAY_MS);
    });

    expect(mockCaptureAnalyticEvent).toHaveBeenCalledWith('dca_preview_amount_set', fakeEventProps);
  });

  it('sends the pending event right away when flushed and not again later', () => {
    const { result } = renderAmountSetEvent();

    act(() => result.current.trigger(true));
    act(() => result.current.flush());

    expect(mockCaptureAnalyticEvent).toHaveBeenCalledWith('dca_preview_amount_set', {
      ...fakeEventProps,
      maxSelected: true,
    });

    act(() => {
      vi.advanceTimersByTime(SMART_DCA_AMOUNT_SET_DELAY_MS * 2);
    });

    expect(mockCaptureAnalyticEvent).toHaveBeenCalledTimes(1);
  });

  it('does nothing when flushed without a pending change', () => {
    const { result } = renderAmountSetEvent();

    act(() => result.current.flush());

    expect(mockCaptureAnalyticEvent).not.toHaveBeenCalled();
  });
});
