import { createContext } from 'react';

export interface SetChartLabelWidthInput {
  chartId: string;
  widthPx?: number;
}

export interface MarketLabelAxisWidthContextValue {
  widthPx?: number;
  setChartLabelWidth: (input: SetChartLabelWidthInput) => void;
}

export const MarketLabelAxisWidthContext = createContext<MarketLabelAxisWidthContextValue>({
  setChartLabelWidth: () => undefined,
});
