import { cn } from '@venusprotocol/ui';

import { Card } from 'components';

export interface SummaryTileProps {
  label: React.ReactNode;
  value: React.ReactNode;
  sub?: React.ReactNode;
  valueClassName?: string;
}

export const SummaryTile: React.FC<SummaryTileProps> = ({ label, value, sub, valueClassName }) => (
  <Card className="flex min-w-0 flex-col gap-1">
    <div className="flex min-h-10 flex-col items-start gap-1 xl:min-h-9 xl:flex-row xl:items-center xl:justify-between xl:gap-2">
      {label}
    </div>
    <div className={cn('whitespace-nowrap text-xl font-semibold xl:text-2xl', valueClassName)}>
      {value}
    </div>
    <p className="min-h-[18px] text-xs text-success">{sub}</p>
  </Card>
);
