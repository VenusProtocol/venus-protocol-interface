import { cn } from '@venusprotocol/ui';
import type BigNumber from 'bignumber.js';

import { Icon, TokenIcon } from 'components';
import { ONE_MILLION } from 'constants/numbers';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { useTranslation } from 'libs/translations';
import type { Token } from 'types';
import type { SmartDcaProjection } from 'utilities';
import { formatSmartDcaDate, formatSmartDcaTokens } from 'utilities';

import { ApyPill } from '../ApyPill';
import { EarnedValue } from '../EarnedValue';
import { PlanChart } from '../PlanChart';
import { PlanStat } from '../PlanStat';
import { ShortenedValue } from '../ShortenedValue';

export interface PlanProjectionProps {
  stableToken: Token;
  assetToken: Token;
  stableApyPercentage?: BigNumber;
  assetApyPercentage?: BigNumber;
  stablePriceCents?: BigNumber;
  assetPriceCents?: BigNumber;
  months: number;
  firstBuyDate: Date;
  projection?: SmartDcaProjection;
  fixText: string;
  extraLabel: string;
  barsClassName?: string;
  className?: string;
}

export const PlanProjection: React.FC<PlanProjectionProps> = ({
  stableToken,
  assetToken,
  stableApyPercentage,
  assetApyPercentage,
  stablePriceCents,
  assetPriceCents,
  months,
  firstBuyDate,
  projection,
  fixText,
  extraLabel,
  barsClassName,
  className,
}) => {
  const { t, language } = useTranslation();
  const lastBuyDate = projection?.buyDates[projection.buyDates.length - 1];

  return (
    <div className={cn('flex min-w-0 flex-col gap-5', className)}>
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-lg font-semibold">
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <TokenIcon token={stableToken} size="lg" />
            {projection
              ? formatSmartDcaTokens({
                  value: projection.perBuyTokens,
                  token: stableToken,
                  isStable: true,
                })
              : PLACEHOLDER_KEY}
          </span>

          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <span aria-hidden className="font-normal text-secondary">
              →
            </span>
            <TokenIcon token={assetToken} size="lg" />
            {assetToken.symbol}
          </span>
        </div>

        {projection && lastBuyDate ? (
          <div className="flex flex-wrap items-center gap-3 text-sm text-secondary">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Icon name="countdown" className="size-3.5 text-brand" />
              <b className="font-semibold text-primary">
                {formatSmartDcaDate(projection.buyDates[0], 'fullDate', language.bcp47Tag)}
              </b>
              <span aria-hidden>→</span>
              <b className="font-semibold text-primary">
                {formatSmartDcaDate(lastBuyDate, 'fullDate', language.bcp47Tag)}
              </b>
            </span>

            <span aria-hidden className="h-3.5 border-l border-default max-sm:hidden" />

            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Icon name="convert" className="size-3.5 text-brand" />
              <b className="font-semibold text-primary">{months}</b>
              {t('smartDca.projection.monthlyBuys')}
            </span>
          </div>
        ) : (
          <p className="text-sm text-secondary">{fixText}</p>
        )}

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-b1r text-secondary">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span aria-hidden className="size-2.5 rounded-[2px] bg-brand" />
            {t('smartDca.projection.bought')}
            <TokenIcon token={assetToken} className="size-4" />
            <b className="font-semibold text-primary">{assetToken.symbol}</b>
            <ApyPill apyPercentage={assetApyPercentage} className="text-b1s leading-[21px]" />
          </span>

          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span aria-hidden className="size-2.5 rounded-[2px] bg-neutral" />
            {t('smartDca.projection.waiting')}
            <TokenIcon token={stableToken} className="size-4" />
            <b className="font-semibold text-primary">{stableToken.symbol}</b>
            <ApyPill apyPercentage={stableApyPercentage} className="text-b1s leading-[21px]" />
          </span>
        </div>
      </div>

      <PlanChart
        months={months}
        firstBuyDate={firstBuyDate}
        buyDates={projection?.buyDates ?? []}
        steps={projection?.steps ?? []}
        stableToken={stableToken}
        assetToken={assetToken}
        isDimmed={!projection}
        barsClassName={barsClassName}
      />

      <div className="grid grid-cols-1 gap-2.5 border-t border-default pt-4 sm:grid-cols-3 sm:gap-4">
        <PlanStat
          className="justify-between max-sm:flex-row max-sm:items-baseline"
          labelClassName="text-b1r"
          label={t('smartDca.projection.totalBought')}
          value={
            projection ? (
              <ShortenedValue
                value={formatSmartDcaTokens({
                  value: projection.totalBoughtTokens,
                  token: stableToken,
                  isStable: true,
                  shorten: true,
                })}
                fullValue={formatSmartDcaTokens({
                  value: projection.totalBoughtTokens,
                  token: stableToken,
                  isStable: true,
                })}
              />
            ) : (
              PLACEHOLDER_KEY
            )
          }
        />

        <PlanStat
          className="justify-between max-sm:flex-row max-sm:items-baseline"
          labelClassName="text-b1r"
          label={t('smartDca.projection.projectedEarnings')}
          value={
            projection ? (
              <EarnedValue
                totalCents={projection.projectedEarningsCents}
                shortenFrom={ONE_MILLION}
                rows={[
                  {
                    token: stableToken,
                    tokens: projection.waitingInterestTokens,
                    cents: stablePriceCents?.multipliedBy(projection.waitingInterestTokens),
                  },
                  {
                    token: assetToken,
                    tokens: projection.assetInterestTokens,
                    cents: assetPriceCents?.multipliedBy(projection.assetInterestTokens),
                  },
                ]}
              />
            ) : (
              PLACEHOLDER_KEY
            )
          }
        />

        <PlanStat
          className="justify-between max-sm:flex-row max-sm:items-baseline"
          labelClassName="text-b1r"
          label={extraLabel}
          valueClassName={
            projection?.extraAssetTokens.isGreaterThan(0) ? 'text-success' : undefined
          }
          value={
            projection ? (
              <ShortenedValue
                value={formatSmartDcaTokens({
                  value: projection.extraAssetTokens,
                  token: assetToken,
                  sign: true,
                  shorten: true,
                })}
                fullValue={formatSmartDcaTokens({
                  value: projection.extraAssetTokens,
                  token: assetToken,
                  sign: true,
                })}
              />
            ) : (
              PLACEHOLDER_KEY
            )
          }
        />
      </div>
    </div>
  );
};
