import { Icon } from 'components';
import { useTranslation } from 'libs/translations';
import { formatOrdinalDay, formatSmartDcaDate } from 'utilities';

import { PeriodChip } from '../PeriodChip';

export interface ScheduleLineProps {
  firstBuyDate: Date;
  runningBuyDate?: Date;
}

export const ScheduleLine: React.FC<ScheduleLineProps> = ({ firstBuyDate, runningBuyDate }) => {
  const { t } = useTranslation();

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 text-xs text-secondary">
        <span
          className="inline-flex items-center gap-1.5 whitespace-nowrap"
          title={t('smartDca.form.firstBuy')}
        >
          <Icon name="countdown" className="size-3.5 text-brand" />
          <b className="font-semibold text-primary">
            {formatSmartDcaDate(firstBuyDate, 'fullDateTime')}
          </b>
        </span>

        <span aria-hidden className="h-3.5 border-l border-default" />

        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <Icon name="convert" className="size-3.5 text-brand" />
          {t('smartDca.form.every')}
          <b className="font-semibold text-primary">{formatOrdinalDay(firstBuyDate)}</b>
        </span>
      </div>

      {!!runningBuyDate && (
        <PeriodChip hasSpinner>
          {t('smartDca.period.buyInProgress', {
            date: formatSmartDcaDate(runningBuyDate, 'shortDate'),
          })}
        </PeriodChip>
      )}
    </>
  );
};
