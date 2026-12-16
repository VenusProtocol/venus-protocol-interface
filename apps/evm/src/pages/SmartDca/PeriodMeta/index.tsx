import type BigNumber from 'bignumber.js';

import { Icon } from 'components';
import { PausedNotice } from 'containers/SmartDca/PausedNotice';
import { PeriodChip } from 'containers/SmartDca/PeriodChip';
import { useTranslation } from 'libs/translations';
import { formatSmartDcaCents, formatSmartDcaDate } from 'utilities';

export interface PeriodMetaProps {
  isPaused: boolean;
  runningBuyDate?: Date;
  nextBuyDate?: Date;
  nextBuyTotalCents?: BigNumber;
}

export const PeriodMeta: React.FC<PeriodMetaProps> = ({
  isPaused,
  runningBuyDate,
  nextBuyDate,
  nextBuyTotalCents,
}) => {
  const { t, language } = useTranslation();

  if (isPaused) {
    return <PausedNotice />;
  }

  if (runningBuyDate) {
    return (
      <p role="status" className="flex flex-wrap items-center gap-3 text-sm text-secondary">
        <PeriodChip hasSpinner>
          {t('smartDca.period.buyInProgress', {
            date: formatSmartDcaDate(runningBuyDate, 'shortDate', language.bcp47Tag),
          })}
        </PeriodChip>
        <span aria-hidden className="h-3.5 border-l border-default" />
        <span>{t('smartDca.period.lockedHint')}</span>
      </p>
    );
  }

  if (!nextBuyDate) {
    return undefined;
  }

  return (
    <p className="flex flex-wrap items-center gap-3 text-sm text-secondary">
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <Icon name="countdown" className="size-3.5 text-brand" />
        {t('smartDca.period.nextBuy')}
        <b className="font-semibold text-primary">
          {formatSmartDcaDate(nextBuyDate, 'weekdayDateTime', language.bcp47Tag)}
        </b>
      </span>

      <span aria-hidden className="h-3.5 border-l border-default" />

      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <Icon name="convert" className="size-3.5 text-brand" />
        <b className="font-semibold text-primary">
          {t('smartDca.approximately', {
            value: formatSmartDcaCents({ value: nextBuyTotalCents }),
          })}
        </b>
      </span>
    </p>
  );
};
