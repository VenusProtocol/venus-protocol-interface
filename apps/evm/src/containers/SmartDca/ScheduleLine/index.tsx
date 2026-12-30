import { Icon } from 'components';
import { useTranslation } from 'libs/translations';
import { formatOrdinalDay, formatSmartDcaDate } from 'utilities';

import { PeriodChip } from '../PeriodChip';

export interface ScheduleLineProps {
  firstBuyDate: Date;
  runningBuyDate?: Date;
}

export const ScheduleLine: React.FC<ScheduleLineProps> = ({ firstBuyDate, runningBuyDate }) => {
  const { t, language } = useTranslation();

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 text-b1r text-secondary">
        <span
          className="inline-flex items-center gap-1.5 whitespace-nowrap"
          title={t('smartDca.form.firstBuy')}
        >
          <Icon name="countdown" className="size-3.5 text-brand" />
          <b className="font-semibold text-primary">
            {formatSmartDcaDate(firstBuyDate, 'fullDateTime', language.bcp47Tag)}
          </b>
        </span>

        <span aria-hidden className="h-3.5 border-l border-default max-sm:hidden" />

        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <Icon name="convert" className="size-3.5 text-brand" />
          {t('smartDca.form.every')}
          <b className="font-semibold text-primary">
            {formatOrdinalDay(firstBuyDate, language.bcp47Tag)}
          </b>
        </span>
      </div>

      {!!runningBuyDate && (
        <PeriodChip hasSpinner className="text-b1s">
          {t('smartDca.period.buyInProgress', {
            date: formatSmartDcaDate(runningBuyDate, 'shortDate', language.bcp47Tag),
          })}
        </PeriodChip>
      )}
    </>
  );
};
