import { act, renderHook } from '@testing-library/react';
import { useContext } from 'react';

import { MarketLabelAxisWidthProvider } from '..';
import { MarketLabelAxisWidthContext } from '../../MarketLabelAxisWidthContext';

const renderContext = () =>
  renderHook(() => useContext(MarketLabelAxisWidthContext), {
    wrapper: MarketLabelAxisWidthProvider,
  });

describe('MarketLabelAxisWidthProvider', () => {
  it('has no width before a chart sets one', () => {
    const { result } = renderContext();

    expect(result.current.widthPx).toBeUndefined();
  });

  it('shares the widest label width of all charts', () => {
    const { result } = renderContext();

    act(() => {
      result.current.setChartLabelWidth({ chartId: 'a', widthPx: 60 });
      result.current.setChartLabelWidth({ chartId: 'b', widthPx: 90 });
    });

    expect(result.current.widthPx).toBe(90);
  });

  it('updates the width when a chart narrows or is removed', () => {
    const { result } = renderContext();

    act(() => {
      result.current.setChartLabelWidth({ chartId: 'a', widthPx: 60 });
      result.current.setChartLabelWidth({ chartId: 'b', widthPx: 90 });
    });
    act(() => result.current.setChartLabelWidth({ chartId: 'b', widthPx: 70 }));

    expect(result.current.widthPx).toBe(70);

    act(() => result.current.setChartLabelWidth({ chartId: 'b' }));

    expect(result.current.widthPx).toBe(60);

    act(() => result.current.setChartLabelWidth({ chartId: 'a' }));

    expect(result.current.widthPx).toBeUndefined();
  });
});
