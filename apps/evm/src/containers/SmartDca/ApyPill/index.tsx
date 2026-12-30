import { cn } from '@venusprotocol/ui';
import type BigNumber from 'bignumber.js';

import { useTranslation } from 'libs/translations';
import { formatPercentageToReadableValue } from 'utilities';

export interface ApyPillProps {
  apyPercentage?: BigNumber;
  className?: string;
}

export const ApyPill: React.FC<ApyPillProps> = ({ apyPercentage, className }) => {
  const { t } = useTranslation();

  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full bg-success/10 px-1.5 text-xs leading-[18px] font-semibold text-success',
        className,
      )}
    >
      {t('smartDca.apy', { apy: formatPercentageToReadableValue(apyPercentage) })}
    </span>
  );
};
