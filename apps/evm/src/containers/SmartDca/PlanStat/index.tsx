import { cn } from '@venusprotocol/ui';

export interface PlanStatProps {
  label: React.ReactNode;
  value: React.ReactNode;
  sub?: React.ReactNode;
  className?: string;
  labelClassName?: string;
  valueClassName?: string;
}

export const PlanStat: React.FC<PlanStatProps> = ({
  label,
  value,
  sub,
  className,
  labelClassName,
  valueClassName,
}) => (
  <div className={cn('flex min-w-0 flex-col gap-0.5', className)}>
    <span className={cn('text-xs text-secondary', labelClassName)}>{label}</span>
    <span className={cn('whitespace-nowrap font-semibold', valueClassName)}>{value}</span>
    {!!sub && (
      <span className="flex flex-wrap items-center gap-1.5 text-xs text-secondary">{sub}</span>
    )}
  </div>
);
