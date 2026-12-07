import { cn } from '@venusprotocol/ui';

import { PeriodChip } from 'containers/SmartDca/PeriodChip';
import { useTranslation } from 'libs/translations';
import type { SmartDcaNextBuyState } from 'types';
import { formatSmartDcaDate } from 'utilities';

export interface NextBuyCellProps {
  state: SmartDcaNextBuyState;
  date?: Date;
  sub?: string;
  isBold?: boolean;
}

export const NextBuyCell: React.FC<NextBuyCellProps> = ({ state, date, sub, isBold = false }) => {
  const { t, language } = useTranslation();

  return (
    <div className="flex flex-col items-start gap-0.5">
      {state === 'scheduled' && !!date && (
        <span className={cn('whitespace-nowrap text-sm', isBold && 'font-semibold')}>
          {formatSmartDcaDate(date, 'dateTime', language.bcp47Tag)}
        </span>
      )}

      {state === 'buying' && <PeriodChip hasSpinner>{t('smartDca.nextBuy.buying')}</PeriodChip>}

      {state === 'completed' && (
        <PeriodChip variant="success" iconName="check">
          {t('smartDca.nextBuy.completed')}
        </PeriodChip>
      )}

      {state === 'paused' && (
        <PeriodChip variant="neutral">{t('smartDca.period.paused')}</PeriodChip>
      )}

      {!!sub && <span className="whitespace-nowrap text-xs text-secondary">{sub}</span>}
    </div>
  );
};
