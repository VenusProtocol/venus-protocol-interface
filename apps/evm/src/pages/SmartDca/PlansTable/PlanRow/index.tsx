import { TertiaryButton, cn } from '@venusprotocol/ui';

import { Icon } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { ApyPill } from 'containers/SmartDca/ApyPill';
import { BuyBricks } from 'containers/SmartDca/BuyBricks';
import { EarnedValue } from 'containers/SmartDca/EarnedValue';
import { PeriodChip } from 'containers/SmartDca/PeriodChip';
import { useAnalytics } from 'libs/analytics';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPlan } from 'types';
import {
  formatOrdinalDay,
  formatSmartDcaCents,
  formatSmartDcaDate,
  formatSmartDcaTokens,
  getSmartDcaNextBuyState,
  getSmartDcaPlanActions,
  getSmartDcaPlanAnalyticContext,
} from 'utilities';

import { NextBuyCell } from '../NextBuyCell';
import { PLAN_ROW_GRID_CLASS_NAME } from '../columnWidths';

export interface PlanRowProps {
  plan: SmartDcaPlan;
  isPaused: boolean;
  onManage: (planId: string) => void;
}

export const PlanRow: React.FC<PlanRowProps> = ({ plan, isPaused, onManage }) => {
  const { t, language } = useTranslation();
  const { captureAnalyticEvent } = useAnalytics();
  const { pair } = plan;
  const isMatured = plan.status === 'matured';
  const { isNotInThisBuy } = getSmartDcaPlanActions({ plan, isPaused });
  const scheduleDate = plan.nextBuyDate ?? pair.nextBuyDate;

  const nextBuyState = getSmartDcaNextBuyState({
    isPaused,
    isCompleted: isMatured,
    isBuying: pair.isLocked && plan.isInCurrentRound,
  });

  const nextBuySubs = {
    scheduled: t('smartDca.approximately', {
      value: formatSmartDcaTokens({
        value: plan.nextBuyTokens,
        token: pair.stableToken,
        isStable: true,
      }),
    }),
    buying: t('smartDca.approximately', {
      value: formatSmartDcaTokens({
        value: plan.nextBuyTokens,
        token: pair.stableToken,
        isStable: true,
      }),
    }),
    completed: plan.lastBuyDate
      ? t('smartDca.nextBuy.lastBuy', {
          date: formatSmartDcaDate(plan.lastBuyDate, 'fullDate', language.bcp47Tag),
        })
      : undefined,
    paused: t('smartDca.nextBuy.noBuysWhilePaused'),
  };

  const amount = (
    <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
      <span className="text-base font-semibold">
        {formatSmartDcaTokens({
          value: plan.depositedTokens,
          token: pair.stableToken,
          isStable: true,
          decimalPlaces: plan.depositedTokens.isInteger() ? 0 : 2,
          addSymbol: false,
        })}
      </span>
      <span className="text-xs font-semibold text-secondary">{pair.stableToken.symbol}</span>
      {isNotInThisBuy && (
        <PeriodChip variant="neutral">{t('smartDca.plan.notInThisBuy')}</PeriodChip>
      )}
    </div>
  );

  const schedule = !!scheduleDate && (
    <span className="inline-flex items-start gap-1.5 text-xs text-secondary">
      <Icon name="calendar" className="mt-0.5 size-3 shrink-0 text-secondary" />
      {t('smartDca.plan.rule', {
        day: formatOrdinalDay(scheduleDate, language.bcp47Tag),
        time: formatSmartDcaDate(scheduleDate, 'time', language.bcp47Tag),
      })}
    </span>
  );

  const renderProgress = (bricksClassName: string) => (
    <div className="flex items-center gap-2">
      <BuyBricks plan={plan} className={bricksClassName} />
      <span className="whitespace-nowrap text-xs text-secondary">
        <span className="font-semibold text-primary">{plan.completedBuys}</span>
        {` / ${t('smartDca.plan.buys', { count: plan.totalBuys })}`}
      </span>
    </div>
  );

  const holding = (
    <div className="flex flex-col gap-0.5 max-xl:items-end">
      <span className="text-sm">
        {formatSmartDcaTokens({ value: plan.holdingTokens, token: pair.assetToken })}
      </span>
      <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-secondary max-xl:justify-end">
        {formatSmartDcaCents({ value: plan.holdingCents })}
        <ApyPill apyPercentage={pair.assetApyPercentage} />
      </span>
    </div>
  );

  const waiting = (
    <div className="flex flex-col gap-0.5 max-xl:items-end">
      <span className="text-sm">
        {formatSmartDcaTokens({
          value: plan.waitingTokens,
          token: pair.stableToken,
          isStable: true,
        })}
      </span>
      <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-secondary max-xl:justify-end">
        {formatSmartDcaCents({ value: plan.waitingCents })}
        <ApyPill apyPercentage={pair.stableApyPercentage} />
      </span>
    </div>
  );

  const avgCost = (
    <div className="flex flex-col gap-0.5 max-xl:items-end">
      <span className="text-sm">
        {plan.avgCostTokens
          ? formatSmartDcaTokens({
              value: plan.avgCostTokens,
              token: pair.stableToken,
              isStable: true,
            })
          : PLACEHOLDER_KEY}
      </span>
      <span className="text-xs text-secondary">
        {plan.avgCostTokens
          ? formatSmartDcaCents({ value: plan.avgCostCents })
          : t('smartDca.plan.noBuysYet')}
      </span>
    </div>
  );

  const earned = (
    <EarnedValue
      totalCents={plan.earnedCents}
      rows={[
        { token: pair.assetToken, tokens: plan.earnedAssetTokens, cents: plan.earnedAssetCents },
        {
          token: pair.stableToken,
          tokens: plan.earnedStableTokens,
          cents: plan.earnedStableCents,
          isStable: true,
        },
      ]}
      className="text-sm"
    />
  );

  const nextBuy = (
    <NextBuyCell
      state={nextBuyState}
      date={plan.nextBuyDate}
      sub={nextBuySubs[nextBuyState]}
      className="max-xl:items-end max-xl:text-right"
    />
  );

  const isClaim = isMatured && plan.holdingTokens.isGreaterThan(0);

  const handleManage = () => {
    captureAnalyticEvent('dca_manage_opened', {
      ...getSmartDcaPlanAnalyticContext({ plan, isPaused }),
      variant: isClaim ? 'claim_button' : 'manage_button',
    });
    onManage(plan.planId);
  };

  const renderAction = (className: string) => (
    <TertiaryButton size="sm" className={className} onClick={handleManage}>
      {isClaim ? t('smartDca.plan.claim') : t('smartDca.plan.manage')}
    </TertiaryButton>
  );

  return (
    <>
      <div
        className={cn(
          'relative isolate hidden items-center py-3 before:absolute before:inset-y-0 before:inset-x-2 before:-z-10 before:rounded-lg before:bg-surface-4 xl:grid',
          PLAN_ROW_GRID_CLASS_NAME,
        )}
      >
        <div className="flex min-w-0 flex-col gap-1.5 pr-4 pl-13">
          {amount}
          {schedule}
          {renderProgress('min-w-12 max-w-30 flex-1')}
        </div>
        <div className="min-w-0 px-4">{holding}</div>
        <div className="min-w-0 px-4">{waiting}</div>
        <div className="min-w-0 px-4">{avgCost}</div>
        <div className="min-w-0 px-4">{earned}</div>
        <div className="min-w-0 px-4">{nextBuy}</div>
        <div className="flex min-w-0 justify-end pr-[63px] pl-4">{renderAction('min-w-30')}</div>
      </div>

      <div className="flex flex-col gap-3 rounded-lg bg-surface-4 p-3 xl:hidden">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            {amount}
            {schedule}
          </div>

          {renderAction('min-w-30 shrink-0 max-md:hidden')}
        </div>

        {renderProgress('flex-1')}

        <dl className="flex flex-col gap-2.5 text-sm">
          {[
            { key: 'holding', label: t('smartDca.columns.holding'), value: holding },
            { key: 'waiting', label: t('smartDca.columns.waiting'), value: waiting },
            { key: 'avgCost', label: t('smartDca.columns.avgCost'), value: avgCost },
            { key: 'earned', label: t('smartDca.columns.earned'), value: earned },
            { key: 'nextBuy', label: t('smartDca.columns.nextBuy'), value: nextBuy },
          ].map(row => (
            <div key={row.key} className="flex items-start justify-between gap-3">
              <dt className="text-secondary">{row.label}</dt>
              <dd className="flex min-w-0 flex-col items-end text-right">{row.value}</dd>
            </div>
          ))}
        </dl>

        {renderAction('w-full md:hidden')}
      </div>
    </>
  );
};
