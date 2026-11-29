import { cn } from '@venusprotocol/ui';

import { Tooltip } from 'components';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPlan } from 'types';
import { formatSmartDcaDate, formatSmartDcaTokens } from 'utilities';

export interface BuyBricksProps {
  plan: SmartDcaPlan;
  variant?: 'compact' | 'detailed';
  className?: string;
}

export const BuyBricks: React.FC<BuyBricksProps> = ({ plan, variant = 'compact', className }) => {
  const { t } = useTranslation();
  const isDetailed = variant === 'detailed';

  const bricks = Array.from({ length: plan.totalBuys }, (_, index) => {
    const buy = plan.buys.find(item => item.buyIndex === index + 1);
    const isDone = index < plan.completedBuys;
    const isRunning = buy?.status === 'buying';

    return { index, buy, isDone, isRunning };
  });

  if (!isDetailed) {
    return (
      <div aria-hidden className={cn('flex h-1.5 gap-0.5', className)}>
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
    <div className={cn('flex gap-[3px]', className)}>
      {bricks.map(({ index, buy, isDone, isRunning }) => {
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
              {buy && ` · ${formatSmartDcaDate(buy.date, 'fullDate')}`}
            </span>

            {buy?.spentTokens ? (
              <>
                <span className="flex justify-between gap-3">
                  {t('smartDca.bricks.spent')}
                  <b className="font-semibold text-primary">
                    {formatSmartDcaTokens({
                      value: buy.spentTokens,
                      token: plan.pair.stableToken,
                      isStable: true,
                    })}
                  </b>
                </span>

                <span className="flex justify-between gap-3">
                  {t('smartDca.bricks.bought')}
                  <b className="font-semibold text-brand">
                    {formatSmartDcaTokens({
                      value: buy.boughtTokens,
                      token: plan.pair.assetToken,
                    })}
                  </b>
                </span>

                <span className="flex justify-between gap-3">
                  {t('smartDca.bricks.price')}
                  <b className="font-semibold text-primary">
                    {formatSmartDcaTokens({
                      value: buy.priceTokens,
                      token: plan.pair.stableToken,
                      isStable: true,
                    })}
                  </b>
                </span>
              </>
            ) : (
              <span className="text-secondary">
                {isRunning ? t('smartDca.bricks.running') : t('smartDca.bricks.scheduled')}
              </span>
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
