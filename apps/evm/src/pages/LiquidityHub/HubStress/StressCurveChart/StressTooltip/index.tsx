import { ChartTooltipContent } from 'components';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue, formatPercentageToReadableValue } from 'utilities';
import type { StressRow } from '../../types';

export interface StressTooltipProps {
  rows: StressRow[];
  active?: boolean;
  label?: number;
}

export const StressTooltip: React.FC<StressTooltipProps> = ({ rows, active, label }) => {
  const { t } = useTranslation();

  if (!active || label === undefined) {
    return null;
  }

  const resourceItems = rows.map(row => ({
    label: row.resourceName,
    value: formatCentsToReadableValue({
      value: row.points?.[label]?.stressedBadDebtUsdCents ?? '0',
    }),
  }));

  return (
    <ChartTooltipContent
      items={[
        {
          label: t('drawdownControls.drawdown'),
          value: formatPercentageToReadableValue(label),
        },
        ...resourceItems,
      ]}
    />
  );
};
