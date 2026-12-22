import { ChartTooltipContent } from 'components';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue, formatPercentageToReadableValue } from 'utilities';
import type { StablecoinDebtRow } from '../../types';

export interface DonutTooltipProps {
  totalStablecoinDebtDollars: number;
  active?: boolean;
  payload?: { payload: StablecoinDebtRow }[];
}

export const DonutTooltip: React.FC<DonutTooltipProps> = ({
  totalStablecoinDebtDollars,
  active,
  payload,
}) => {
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
          label: t('statsPage.risk.stablecoinDebtRisk.stablecoinDebt'),
          value: formatCentsToReadableValue({ value: row.stablecoinDebtUsdCents }),
        },
        {
          label: t('statsPage.risk.stablecoinDebtRisk.shareOfTotal'),
          value: formatPercentageToReadableValue(
            (row.stablecoinDebtDollars / totalStablecoinDebtDollars) * 100,
          ),
        },
      ]}
    />
  );
};
