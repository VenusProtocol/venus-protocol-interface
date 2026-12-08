import { ChartTooltipContent } from 'components';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue, formatPercentageToReadableValue } from 'utilities';
import { formatNullableUsdCents } from '../../../../formatNullableFigure';
import type { StablecoinDebtRow } from '../../types';

export interface ShareTooltipProps {
  active?: boolean;
  payload?: { payload: StablecoinDebtRow }[];
}

export const ShareTooltip: React.FC<ShareTooltipProps> = ({ active, payload }) => {
  const { t } = useTranslation();
  const row = payload?.[0]?.payload;

  if (!active || !row) {
    return null;
  }

  return (
    <ChartTooltipContent
      items={[
        { label: t('statsPage.risk.stablecoinDebtRisk.collateral'), value: row.label },
        {
          label: t('statsPage.risk.stablecoinDebtRisk.nearLiquidationShare'),
          value: formatPercentageToReadableValue(row.nearLiquidationShare * 100),
        },
        {
          label: t('statsPage.risk.stablecoinDebtRisk.nearLiquidationDebt'),
          value: formatCentsToReadableValue({ value: row.nearLiquidationUsdCents }),
        },
        {
          label: t('statsPage.risk.stablecoinDebtRisk.withinTenPercentOfLiquidationDebt'),
          value: formatNullableUsdCents(row.withinTenPercentDropUsdCents),
        },
        {
          label: t('statsPage.risk.stablecoinDebtRisk.stablecoinDebt'),
          value: formatCentsToReadableValue({ value: row.stablecoinDebtUsdCents }),
        },
      ]}
    />
  );
};
