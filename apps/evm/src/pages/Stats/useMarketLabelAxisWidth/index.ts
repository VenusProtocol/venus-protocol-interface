import { useContext, useId, useLayoutEffect, useState } from 'react';

import { useIsSmDown } from 'hooks/responsive';
import { MarketLabelAxisWidthContext } from '../MarketLabelAxisWidthContext';
import { MARKET_LABEL_AXIS_GAP_PX } from '../constants';
import { measureLabelsWidthPx } from '../measureLabelsWidthPx';
import { splitMarketLabel } from '../splitMarketLabel';

const LINE_SEPARATOR = '\n';

export const useMarketLabelAxisWidth = (labels: string[]) => {
  const isSmDown = useIsSmDown();
  const chartId = useId();
  const { widthPx: sharedWidthPx, setChartLabelWidth } = useContext(MarketLabelAxisWidthContext);
  const [ownWidthPx, setOwnWidthPx] = useState(0);

  const labelLines = labels
    .flatMap(label => splitMarketLabel({ label, isWrapped: isSmDown }))
    .join(LINE_SEPARATOR);

  useLayoutEffect(() => {
    let isMounted = true;

    const updateWidth = () => {
      if (!isMounted) {
        return;
      }

      const widthPx =
        measureLabelsWidthPx(labelLines.split(LINE_SEPARATOR)) + MARKET_LABEL_AXIS_GAP_PX;

      setOwnWidthPx(widthPx);
      setChartLabelWidth({ chartId, widthPx });
    };

    updateWidth();
    document.fonts?.ready.then(updateWidth);

    return () => {
      isMounted = false;
      setChartLabelWidth({ chartId });
    };
  }, [chartId, labelLines, setChartLabelWidth]);

  return Math.max(sharedWidthPx ?? 0, ownWidthPx);
};
