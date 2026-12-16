import BigNumber from 'bignumber.js';

import { getApyGrowthRatio } from 'utilities/getApyGrowthRatio';
import { getSmartDcaBuyDates } from 'utilities/getSmartDcaBuyDates';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export interface GetSmartDcaProjectionInput {
  depositTokens: BigNumber;
  months: number;
  firstBuyDate: Date;
  nowDate: Date;
  stableApyPercentage: BigNumber;
  assetApyPercentage: BigNumber;
  feeRatePercentage: BigNumber;
  stablePriceCents: BigNumber;
  assetPriceCents: BigNumber;
}

export interface SmartDcaProjectionStep {
  date: Date;
  holdingTokens: BigNumber;
  waitingTokens: BigNumber;
}

export interface SmartDcaProjection {
  perBuyTokens: BigNumber;
  buyDates: Date[];
  waitingInterestTokens: BigNumber;
  assetInterestTokens: BigNumber;
  totalBoughtTokens: BigNumber;
  projectedEarningsCents: BigNumber;
  extraAssetTokens: BigNumber;
  steps: SmartDcaProjectionStep[];
}

export const getSmartDcaProjection = ({
  depositTokens,
  months,
  firstBuyDate,
  nowDate,
  stableApyPercentage,
  assetApyPercentage,
  feeRatePercentage,
  stablePriceCents,
  assetPriceCents,
}: GetSmartDcaProjectionInput): SmartDcaProjection => {
  const buyDates = getSmartDcaBuyDates({ firstBuyDate, count: months });
  const lastBuyDate = buyDates[buyDates.length - 1];
  const perBuyTokens = depositTokens.dividedBy(months);
  const feeFactor = new BigNumber(1).minus(feeRatePercentage.dividedBy(100));
  const priceRatio = stablePriceCents.dividedBy(assetPriceCents);

  const totals = buyDates.reduce(
    (acc, buyDate) => {
      const waitingDays = Math.max(0, (buyDate.getTime() - nowDate.getTime()) / MS_PER_DAY);
      const holdDays = (lastBuyDate.getTime() - buyDate.getTime()) / MS_PER_DAY;
      const interestTokens = perBuyTokens
        .multipliedBy(getApyGrowthRatio(stableApyPercentage, waitingDays))
        .multipliedBy(feeFactor);
      const assetBoughtTokens = perBuyTokens.plus(interestTokens).multipliedBy(priceRatio);
      const assetInterestTokens = assetBoughtTokens.multipliedBy(
        getApyGrowthRatio(assetApyPercentage, holdDays),
      );

      return {
        waitingInterestTokens: acc.waitingInterestTokens.plus(interestTokens),
        assetBoughtTokens: acc.assetBoughtTokens.plus(assetBoughtTokens),
        assetInterestTokens: acc.assetInterestTokens.plus(assetInterestTokens),
      };
    },
    {
      waitingInterestTokens: new BigNumber(0),
      assetBoughtTokens: new BigNumber(0),
      assetInterestTokens: new BigNumber(0),
    },
  );

  const boughtTokens = buyDates.map(buyDate => {
    const waitingDays = Math.max(0, (buyDate.getTime() - nowDate.getTime()) / MS_PER_DAY);
    const interestTokens = perBuyTokens
      .multipliedBy(getApyGrowthRatio(stableApyPercentage, waitingDays))
      .multipliedBy(feeFactor);

    return {
      buyDate,
      interestTokens,
      assetTokens: perBuyTokens.plus(interestTokens).multipliedBy(priceRatio),
    };
  });

  const steps = boughtTokens.map(({ buyDate, interestTokens }, index) => ({
    date: buyDate,
    holdingTokens: boughtTokens.slice(0, index + 1).reduce((acc, item) => {
      const holdDays = (buyDate.getTime() - item.buyDate.getTime()) / MS_PER_DAY;

      return acc.plus(
        item.assetTokens.multipliedBy(getApyGrowthRatio(assetApyPercentage, holdDays).plus(1)),
      );
    }, new BigNumber(0)),
    waitingTokens: perBuyTokens.plus(interestTokens).multipliedBy(months - 1 - index),
  }));

  return {
    perBuyTokens,
    steps,
    buyDates,
    waitingInterestTokens: totals.waitingInterestTokens,
    assetInterestTokens: totals.assetInterestTokens,
    totalBoughtTokens: depositTokens.plus(totals.waitingInterestTokens),
    projectedEarningsCents: totals.waitingInterestTokens
      .multipliedBy(stablePriceCents)
      .plus(totals.assetInterestTokens.multipliedBy(assetPriceCents)),
    extraAssetTokens: totals.assetBoughtTokens
      .plus(totals.assetInterestTokens)
      .minus(depositTokens.multipliedBy(priceRatio)),
  };
};
