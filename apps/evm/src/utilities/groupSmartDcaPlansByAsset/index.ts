import BigNumber from 'bignumber.js';

import type { SmartDcaPlan, Token } from 'types';
import { areAddressesEqual } from 'utilities/areAddressesEqual';

export interface SmartDcaAssetGroup {
  assetToken: Token;
  plans: SmartDcaPlan[];
  stableTokens: Token[];
  holdingTokens: BigNumber;
  holdingCents?: BigNumber;
  waitingCents?: BigNumber;
  assetApyPercentage?: BigNumber;
  waitingApyPercentage?: BigNumber;
  avgCostCents?: BigNumber;
  earnedCents?: BigNumber;
  earnedAssetTokens: BigNumber;
  earnedAssetCents?: BigNumber;
  stableEarnings: { token: Token; tokens: BigNumber; cents?: BigNumber; isStable: true }[];
  nextBuyDate?: Date;
  nextBuyCents?: BigNumber;
  lastBuyDate?: Date;
  isBuying: boolean;
  isCompleted: boolean;
}

const sumKnown = (values: (BigNumber | undefined)[]) =>
  values.reduce<BigNumber | undefined>(
    (total, value) => (total && value ? total.plus(value) : undefined),
    new BigNumber(0),
  );

export const groupSmartDcaPlansByAsset = (plans: SmartDcaPlan[]): SmartDcaAssetGroup[] => {
  const groups = new Map<string, SmartDcaPlan[]>();

  plans.forEach(plan => {
    const key = plan.pair.assetToken.address.toLowerCase();
    groups.set(key, [...(groups.get(key) ?? []), plan]);
  });

  return [...groups.values()].map(groupPlans => {
    const [firstPlan] = groupPlans;
    const sum = (getValue: (plan: SmartDcaPlan) => BigNumber | undefined) =>
      groupPlans.reduce((total, plan) => total.plus(getValue(plan) ?? 0), new BigNumber(0));

    const waitingCents = sumKnown(groupPlans.map(plan => plan.waitingCents));
    const weightedWaitingApy = sum(plan =>
      plan.waitingCents?.multipliedBy(plan.pair.stableApyPercentage ?? 0),
    );
    const spentCents = sumKnown(
      groupPlans.map(
        plan =>
          plan.pair.stablePriceCents &&
          plan.totalSpentTokens.multipliedBy(plan.pair.stablePriceCents),
      ),
    );
    const boughtTokens = sum(plan => plan.totalBoughtTokens);
    const activePlans = groupPlans.filter(plan => plan.status === 'active');
    const nextBuyTimes = activePlans.flatMap(plan => plan.nextBuyDate?.getTime() ?? []);
    const nextBuyTime = nextBuyTimes.length > 0 ? Math.min(...nextBuyTimes) : undefined;
    const lastBuyTimes = groupPlans.flatMap(plan => plan.lastBuyDate?.getTime() ?? []);

    const stableTokens = groupPlans
      .map(plan => plan.pair.stableToken)
      .filter(
        (token, index, tokens) =>
          tokens.findIndex(other => areAddressesEqual(other.address, token.address)) === index,
      );

    return {
      assetToken: firstPlan.pair.assetToken,
      plans: groupPlans,
      stableTokens,
      holdingTokens: sum(plan => plan.holdingTokens),
      holdingCents: sumKnown(groupPlans.map(plan => plan.holdingCents)),
      waitingCents,
      assetApyPercentage: firstPlan.pair.assetApyPercentage,
      waitingApyPercentage:
        stableTokens.length === 1
          ? firstPlan.pair.stableApyPercentage
          : !waitingCents || waitingCents.isZero()
            ? undefined
            : weightedWaitingApy.dividedBy(waitingCents),
      avgCostCents:
        !spentCents || boughtTokens.isZero() ? undefined : spentCents.dividedBy(boughtTokens),
      earnedCents: sumKnown(groupPlans.map(plan => plan.earnedCents)),
      earnedAssetTokens: sum(plan => plan.earnedAssetTokens),
      earnedAssetCents: sumKnown(groupPlans.map(plan => plan.earnedAssetCents)),
      stableEarnings: stableTokens.map(token => {
        const stablePlans = groupPlans.filter(plan =>
          areAddressesEqual(plan.pair.stableToken.address, token.address),
        );

        return {
          token,
          isStable: true as const,
          tokens: stablePlans.reduce(
            (total, plan) => total.plus(plan.earnedStableTokens),
            new BigNumber(0),
          ),
          cents: sumKnown(stablePlans.map(plan => plan.earnedStableCents)),
        };
      }),
      nextBuyDate: nextBuyTime === undefined ? undefined : new Date(nextBuyTime),
      nextBuyCents: sumKnown(
        activePlans
          .filter(plan => plan.nextBuyDate?.getTime() === nextBuyTime)
          .map(plan => plan.nextBuyCents),
      ),
      lastBuyDate: lastBuyTimes.length > 0 ? new Date(Math.max(...lastBuyTimes)) : undefined,
      isBuying: activePlans.some(plan => plan.pair.isLocked && plan.isInCurrentRound),
      isCompleted: activePlans.length === 0,
    };
  });
};
