import { Icon } from 'components';
import { PeriodChip } from 'containers/SmartDca/PeriodChip';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPlan } from 'types';
import { formatSmartDcaDate, formatSmartDcaTokens, getSmartDcaNextBuyState } from 'utilities';

export interface ProgressLineProps {
  plan: SmartDcaPlan;
  isPaused: boolean;
}

export const ProgressLine: React.FC<ProgressLineProps> = ({ plan, isPaused }) => {
  const { t, language } = useTranslation();
  const isMatured = plan.status === 'matured';
  const state = getSmartDcaNextBuyState({
    isPaused,
    isCompleted: isMatured,
    isBuying: plan.pair.isLocked && plan.isInCurrentRound,
  });

  const estimate = (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <Icon name="convert" className="size-3.5 text-brand" />
      <b className="font-semibold text-primary">
        {t('smartDca.approximately', {
          value: formatSmartDcaTokens({
            value: plan.nextBuyTokens,
            token: plan.pair.stableToken,
            isStable: true,
          }),
        })}
      </b>
    </span>
  );

  const separator = <span aria-hidden className="h-3.5 border-l border-default max-sm:hidden" />;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <span className="whitespace-nowrap">
        <span className="font-semibold">{plan.completedBuys}</span>
        <span className="text-secondary">
          {` / ${t('smartDca.plan.buys', { count: plan.totalBuys })}`}
        </span>
      </span>

      <p role="status" className="flex flex-wrap items-center gap-3 text-secondary">
        {state === 'scheduled' && !!plan.nextBuyDate && (
          <>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Icon name="countdown" className="size-3.5 text-brand" />
              {t('smartDca.period.nextBuy')}
              <b className="font-semibold text-primary">
                {formatSmartDcaDate(plan.nextBuyDate, 'dateTime', language.bcp47Tag)}
              </b>
            </span>
            {separator}
            {estimate}
          </>
        )}

        {state === 'buying' && (
          <>
            <PeriodChip hasSpinner>
              {t('smartDca.period.buyInProgress', {
                date: plan.nextBuyDate
                  ? formatSmartDcaDate(plan.nextBuyDate, 'shortDate', language.bcp47Tag)
                  : '',
              })}
            </PeriodChip>
            {separator}
            {estimate}
          </>
        )}

        {state === 'paused' && (
          <>
            <PeriodChip variant="neutral">{t('smartDca.period.paused')}</PeriodChip>
            {separator}
            <span>{t('smartDca.nextBuy.noBuysWhilePaused')}</span>
          </>
        )}

        {state === 'completed' && (
          <>
            <PeriodChip variant="success">{t('smartDca.manage.allBuysDone')}</PeriodChip>
            {separator}
            {!!plan.lastBuyDate && (
              <span className="whitespace-nowrap">
                {t('smartDca.nextBuy.lastBuy', {
                  date: formatSmartDcaDate(plan.lastBuyDate, 'fullDate', language.bcp47Tag),
                })}
              </span>
            )}
          </>
        )}
      </p>
    </div>
  );
};
