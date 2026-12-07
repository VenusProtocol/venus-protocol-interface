import { ChartTooltipContent } from 'components';
import { useTranslation } from 'libs/translations';
import { formatPercentageToReadableValue } from 'utilities';
import { formatNullableUsdCents } from '../../../formatNullableFigure';
import type { CurveDatum } from '../types';

export interface CurveTooltipProps {
  active?: boolean;
  payload?: { payload: CurveDatum }[];
}

export const CurveTooltip: React.FC<CurveTooltipProps> = ({ active, payload }) => {
  const { t } = useTranslation();
  const datum = payload?.[0]?.payload;

  if (!active || !datum) {
    return null;
  }

  return (
    <ChartTooltipContent
      items={[
        {
          label: t('drawdownControls.drawdown'),
          value: formatPercentageToReadableValue(datum.drawdownPercentage),
        },
        {
          label: t('statsPage.risk.collateralAtRisk'),
          value: formatNullableUsdCents(datum.collateralAtRiskUsdCents),
        },
      ]}
    />
  );
};
