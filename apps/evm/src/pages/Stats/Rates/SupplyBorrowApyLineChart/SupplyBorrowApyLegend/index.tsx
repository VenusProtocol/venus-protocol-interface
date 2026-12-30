import { theme } from '@venusprotocol/ui';
import { useTranslation } from 'libs/translations';
import { ChartLegend } from '../../../ChartLegend';

export interface SupplyBorrowApyLegendProps {
  className?: string;
}

export const SupplyBorrowApyLegend: React.FC<SupplyBorrowApyLegendProps> = ({ className }) => {
  const { t } = useTranslation();

  return (
    <ChartLegend
      className={className}
      items={[
        {
          key: 'supplyApy',
          label: t('apyChart.tooltipItemLabels.supplyApy'),
          color: theme.colors.blue,
        },
        {
          key: 'borrowApy',
          label: t('apyChart.tooltipItemLabels.borrowApy'),
          color: theme.colors.red,
        },
      ]}
    />
  );
};
