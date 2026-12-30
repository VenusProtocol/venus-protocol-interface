import { ChartTooltipContent } from 'components';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue, formatPercentageToReadableValue } from 'utilities';
import type { BreakdownRow } from '../../types';

export interface BreakdownTooltipProps {
  active?: boolean;
  payload?: { payload: BreakdownRow }[];
}

export const BreakdownTooltip: React.FC<BreakdownTooltipProps> = ({ active, payload }) => {
  const { t } = useTranslation();
  const row = payload?.[0]?.payload;

  if (!active || !row) {
    return null;
  }

  return (
    <ChartTooltipContent
      items={[
        { label: t('statsPage.debtByBorrowedAsset.asset'), value: row.label },
        {
          label: t('statsPage.collateralDebtPairs.columns.attributedDebt'),
          value: formatCentsToReadableValue({ value: row.attributedDebtUsdCents }),
        },
        {
          label: t('statsPage.collateral.breakdown.share'),
          value: formatPercentageToReadableValue(row.share * 100),
        },
      ]}
    />
  );
};
