import { cn } from '@venusprotocol/ui';
import { formatPercentageToReadableValue } from 'utilities';

export interface KpiChangeProps {
  changePercentage: number;
  label: string;
}

export const KpiChange: React.FC<KpiChangeProps> = ({ changePercentage, label }) => {
  const isNegative = changePercentage < 0;
  const readableChange = formatPercentageToReadableValue(changePercentage);
  // Capped values like "< 0.01%" and "> 10,000%" take no sign
  const sign = changePercentage > 0 && !/^[<>]/.test(readableChange) ? '+' : '';

  return (
    <div className="flex items-center gap-2 text-b2r">
      <span className={cn('font-semibold', isNegative ? 'text-danger' : 'text-success')}>
        {sign}
        {readableChange}
      </span>
      <span className="text-secondary">{label}</span>
    </div>
  );
};
