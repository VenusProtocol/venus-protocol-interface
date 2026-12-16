import BigNumber from 'bignumber.js';

import type { SmartDcaBuy } from 'types';
import { getApyGrowthRatio } from 'utilities/getApyGrowthRatio';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export interface GetSmartDcaEstimatedBuysInput {
  buys: SmartDcaBuy[];
  waitingTokens: BigNumber;
  nextBuyTokens: BigNumber;
  stableApyPercentage: BigNumber;
  feeRatePercentage: BigNumber;
  stablePriceCents?: BigNumber;
  assetPriceCents?: BigNumber;
  nowDate: Date;
}

export interface SmartDcaEstimatedBuy {
  buyIndex: number;
  spendTokens: BigNumber;
  boughtTokens?: BigNumber;
}

export const getSmartDcaEstimatedBuys = ({
  buys,
  waitingTokens,
  nextBuyTokens,
  stableApyPercentage,
  feeRatePercentage,
  stablePriceCents,
  assetPriceCents,
  nowDate,
}: GetSmartDcaEstimatedBuysInput): SmartDcaEstimatedBuy[] => {
  const isBuying = buys.some(buy => buy.status === 'buying');
  const futureBuys = buys
    .filter(buy => buy.status === 'next' || buy.status === 'scheduled')
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  const feeFactor = new BigNumber(1).minus(feeRatePercentage.dividedBy(100));
  const priceRatio =
    stablePriceCents && assetPriceCents && !assetPriceCents.isZero()
      ? stablePriceCents.dividedBy(assetPriceCents)
      : undefined;

  let balanceTokens = isBuying
    ? BigNumber.max(waitingTokens.minus(nextBuyTokens), 0)
    : waitingTokens;
  let previousDate = nowDate;

  return futureBuys.map((buy, index) => {
    const days = Math.max(0, (buy.date.getTime() - previousDate.getTime()) / MS_PER_DAY);
    const interestTokens = balanceTokens
      .multipliedBy(getApyGrowthRatio(stableApyPercentage, days))
      .multipliedBy(feeFactor);
    const buysLeft = futureBuys.length - index;
    const firstSpendTokens = isBuying ? balanceTokens.dividedBy(buysLeft) : nextBuyTokens;
    const spendTokens =
      index === 0 ? firstSpendTokens : balanceTokens.plus(interestTokens).dividedBy(buysLeft);

    balanceTokens = balanceTokens.plus(interestTokens).minus(spendTokens);
    previousDate = buy.date;

    return {
      buyIndex: buy.buyIndex,
      spendTokens,
      boughtTokens: priceRatio && spendTokens.multipliedBy(priceRatio),
    };
  });
};
