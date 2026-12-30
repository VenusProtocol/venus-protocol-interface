import { cn } from '@venusprotocol/ui';
import type BigNumber from 'bignumber.js';

import { Tooltip } from 'components';
import { useTranslation } from 'libs/translations';

import type { SmartDcaPlan } from 'types';
import { formatSmartDcaDate, formatSmartDcaTokens, getSmartDcaEstimatedBuys } from 'utilities';
import { EstimatedBuyRows } from './EstimatedBuyRows';

const MAX_WIDE_GAP_BRICKS = 12;
const MAX_BRICKS = 36;

export interface BuyBricksProps {
  plan: SmartDcaPlan;
  variant?: 'compact' | 'detailed';
  feeRatePercentage?: BigNumber;
  isPaused?: boolean;
  className?: string;
}

export const BuyBricks: React.FC<BuyBricksProps> = ({
  plan,
  variant = 'compact',
  feeRatePercentage,
  isPaused = false,
  className,
}) => {
  const { t, language } = useTranslation();
  const isDetailed = variant === 'detailed';
  const { stableToken, assetToken, stableApyPercentage, stablePriceCents, assetPriceCents } =
    plan.pair;
  const estimatedBuys =
    isDetailed && stableApyPercentage && feeRatePercentage
      ? getSmartDcaEstimatedBuys({
          buys: plan.buys,
          waitingTokens: plan.waitingTokens,
          nextBuyTokens: plan.nextBuyTokens,
          stableApyPercentage,
          feeRatePercentage,
          stablePriceCents,
          assetPriceCents,
          nowDate: new Date(),
        })
      : [];
  const nextBuyIndex = estimatedBuys[0]?.buyIndex;
  const runningBoughtTokens =
    stablePriceCents && assetPriceCents && !assetPriceCents.isZero()
      ? plan.nextBuyTokens.multipliedBy(stablePriceCents).dividedBy(assetPriceCents)
      : undefined;

  const bricks = Array.from({ length: plan.totalBuys }, (_, index) => {
    const buy = plan.buys.find(item => item.buyIndex === index + 1);
    const isDone = index < plan.completedBuys;
    const isRunning = buy?.status === 'buying';

    return { index, buy, isDone, isRunning };
  });

  if (!isDetailed && plan.totalBuys > MAX_BRICKS) {
    return (
      <div aria-hidden className={className}>
        <div className="h-1.5 w-full overflow-hidden rounded-[1px] bg-neutral">
          <div
            className="h-full bg-brand"
            style={{
              width: `${(Math.min(plan.completedBuys, plan.totalBuys) / plan.totalBuys) * 100}%`,
            }}
          />
        </div>
      </div>
    );
  }

  if (!isDetailed) {
    return (
      <div
        aria-hidden
        className={cn(
          'flex h-1.5',
          plan.totalBuys > MAX_WIDE_GAP_BRICKS ? 'gap-px' : 'gap-0.5',
          className,
        )}
        style={
          plan.totalBuys > MAX_WIDE_GAP_BRICKS ? { minWidth: plan.totalBuys * 2 - 1 } : undefined
        }
      >
        {bricks.map(({ index, isDone }) => (
          <div
            key={index}
            className={cn('flex-1 rounded-[1px]', isDone ? 'bg-brand' : 'bg-neutral')}
          />
        ))}
      </div>
    );
  }

  return (
    <div className={cn('flex', plan.totalBuys > MAX_BRICKS ? 'gap-px' : 'gap-[3px]', className)}>
      {bricks.map(({ index, buy, isDone, isRunning }) => {
        const estimate = estimatedBuys.find(item => item.buyIndex === index + 1);
        const getStatus = () => {
          if (isRunning) {
            return t('smartDca.nextBuy.buying');
          }

          if (isPaused) {
            return t('smartDca.period.paused');
          }

          return index + 1 === nextBuyIndex
            ? t('smartDca.bricks.next')
            : t('smartDca.bricks.scheduled');
        };

        const brick = (
          <div className="flex h-5 items-center">
            <div
              className={cn(
                'h-1.5 w-full rounded-[1px] transition-[filter] hover:brightness-140',
                isDone || isRunning ? 'bg-brand' : 'bg-neutral',
                isRunning && 'animate-pulse',
              )}
            />
          </div>
        );

        const content = (
          <div className="flex w-56 flex-col gap-1.5 text-sm">
            <span className="font-semibold text-primary">
              {t('smartDca.bricks.buyTitle', { index: index + 1 })}
              {buy && ` · ${formatSmartDcaDate(buy.date, 'fullDate', language.bcp47Tag)}`}
            </span>

            {buy?.spentTokens ? (
              <>
                <span className="flex justify-between gap-3">
                  {t('smartDca.bricks.spent')}
                  <b className="font-semibold text-primary">
                    {formatSmartDcaTokens({
                      value: buy.spentTokens,
                      token: stableToken,
                      isStable: true,
                    })}
                  </b>
                </span>

                <span className="flex justify-between gap-3">
                  {t('smartDca.bricks.bought')}
                  <b className="font-semibold text-brand">
                    {formatSmartDcaTokens({
                      value: buy.boughtTokens,
                      token: assetToken,
                    })}
                  </b>
                </span>

                <span className="flex justify-between gap-3">
                  {t('smartDca.bricks.price')}
                  <b className="font-semibold text-primary">
                    {formatSmartDcaTokens({
                      value: buy.priceTokens,
                      token: stableToken,
                      isStable: true,
                    })}
                  </b>
                </span>
              </>
            ) : (
              <EstimatedBuyRows
                status={getStatus()}
                spendTokens={isRunning ? plan.nextBuyTokens : estimate?.spendTokens}
                boughtTokens={isRunning ? runningBoughtTokens : estimate?.boughtTokens}
                stableToken={stableToken}
                assetToken={assetToken}
              />
            )}
          </div>
        );

        return (
          <Tooltip key={index} className="min-w-0 flex-1" content={content}>
            {brick}
          </Tooltip>
        );
      })}
    </div>
  );
};
