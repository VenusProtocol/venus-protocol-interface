import { useCallback, useMemo, useState } from 'react';

import {
  MarketLabelAxisWidthContext,
  type SetChartLabelWidthInput,
} from '../MarketLabelAxisWidthContext';

export interface MarketLabelAxisWidthProviderProps {
  children: React.ReactNode;
}

export const MarketLabelAxisWidthProvider: React.FC<MarketLabelAxisWidthProviderProps> = ({
  children,
}) => {
  const [widthPxByChartId, setWidthPxByChartId] = useState<Record<string, number>>({});

  const setChartLabelWidth = useCallback(
    ({ chartId, widthPx }: SetChartLabelWidthInput) =>
      setWidthPxByChartId(previousWidthPxByChartId => {
        if (previousWidthPxByChartId[chartId] === widthPx) {
          return previousWidthPxByChartId;
        }

        const otherWidthPxByChartId = Object.fromEntries(
          Object.entries(previousWidthPxByChartId).filter(([id]) => id !== chartId),
        );

        return widthPx === undefined
          ? otherWidthPxByChartId
          : { ...otherWidthPxByChartId, [chartId]: widthPx };
      }),
    [],
  );

  const value = useMemo(() => {
    const widthsPx = Object.values(widthPxByChartId);

    return {
      widthPx: widthsPx.length > 0 ? Math.max(...widthsPx) : undefined,
      setChartLabelWidth,
    };
  }, [widthPxByChartId, setChartLabelWidth]);

  return (
    <MarketLabelAxisWidthContext.Provider value={value}>
      {children}
    </MarketLabelAxisWidthContext.Provider>
  );
};
