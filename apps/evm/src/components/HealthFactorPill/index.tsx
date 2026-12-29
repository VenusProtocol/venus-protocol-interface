import { cn } from '@venusprotocol/ui';
import { useHealthFactor } from 'hooks/useHealthFactor';
import { formatHealthFactorToReadableValue } from 'utilities';

export interface HealthFactorPillProps extends React.HTMLAttributes<HTMLDivElement> {
  factor: number;
  showLabel?: boolean;
  hasFixedDecimals?: boolean;
}

export const HealthFactorPill: React.FC<HealthFactorPillProps> = ({
  factor,
  showLabel,
  hasFixedDecimals,
  className,
  ...otherProps
}) => {
  const { bgClass, onBgTextClass, bgSemiTransparentClass, borderClass, label } = useHealthFactor({
    value: factor,
  });

  return (
    <div {...otherProps} className={cn('inline-flex items-center justify-center', className)}>
      <div className={cn('flex items-center px-2 rounded-full h-[21px]', bgClass)}>
        <p className={cn('text-sm font-semibold', onBgTextClass)}>
          {formatHealthFactorToReadableValue({ value: factor, hasFixedDecimals })}
        </p>
      </div>

      {showLabel && (
        <div
          className={cn(
            'pl-4 pr-2 -ml-3 text-xs font-medium border border-l-0 rounded-r-full border-box h-[21px]',
            bgSemiTransparentClass,
            borderClass,
          )}
        >
          {label}
        </div>
      )}
    </div>
  );
};
