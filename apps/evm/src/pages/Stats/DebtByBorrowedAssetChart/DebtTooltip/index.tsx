import { ChartTooltipContent } from 'components';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import type { DebtByBorrowedAssetDatum } from '../types';

export interface DebtTooltipProps {
  active?: boolean;
  payload?: { payload: DebtByBorrowedAssetDatum }[];
}

export const DebtTooltip: React.FC<DebtTooltipProps> = ({ active, payload }) => {
  const { t } = useTranslation();
  const datum = payload?.[0]?.payload;

  if (!active || !datum) {
    return null;
  }

  return (
    <ChartTooltipContent
      items={[
        { label: t('statsPage.debtByBorrowedAsset.asset'), value: datum.label },
        {
          label: t('statsPage.collateralDebtPairs.columns.attributedDebt'),
          value: formatCentsToReadableValue({ value: datum.attributedDebtUsdCents }),
        },
      ]}
    />
  );
};
