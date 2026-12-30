import { cn } from '@venusprotocol/ui';

import { Icon, type IconName } from 'components';

export interface PeriodChipProps {
  children: React.ReactNode;
  variant?: 'brand' | 'success' | 'neutral';
  hasSpinner?: boolean;
  iconName?: IconName;
  className?: string;
}

export const PeriodChip: React.FC<PeriodChipProps> = ({
  children,
  variant = 'brand',
  hasSpinner = false,
  iconName,
  className,
}) => (
  <span
    className={cn(
      'inline-flex h-[22px] w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-xs font-semibold',
      variant === 'brand' && 'bg-brand/10 text-brand',
      variant === 'success' && 'bg-success/10 text-success',
      variant === 'neutral' && 'bg-neutral-bold/10 text-secondary',
      className,
    )}
  >
    {hasSpinner && (
      <span
        aria-hidden
        className="size-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent"
      />
    )}

    {!!iconName && <Icon name={iconName} className="size-3 text-inherit" />}

    {children}
  </span>
);
