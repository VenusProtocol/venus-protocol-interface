import type { SmartDcaPlan } from 'types';

export interface SmartDcaPlanActions {
  canTopUp: boolean;
  canCancel: boolean;
  canWithdraw: boolean;
  canClaim: boolean;
  isInThisBuy: boolean;
  isNotInThisBuy: boolean;
  isPairDisabled: boolean;
}

export interface GetSmartDcaPlanActionsInput {
  plan: SmartDcaPlan;
  isPaused: boolean;
}

export const getSmartDcaPlanActions = ({
  plan,
  isPaused,
}: GetSmartDcaPlanActionsInput): SmartDcaPlanActions => {
  const hasHolding = plan.holdingTokens.isGreaterThan(0);
  const isPairDisabled = !plan.pair.isEnabled;
  const isInThisBuy = plan.pair.isLocked && plan.isInCurrentRound;
  // The pair period can lag behind a settled buy
  const hasBoughtInThisBuy =
    !!plan.lastBuyDate &&
    !!plan.pair.nextBuyDate &&
    plan.lastBuyDate.getTime() >= plan.pair.nextBuyDate.getTime();
  const isNotInThisBuy =
    plan.status !== 'matured' &&
    plan.pair.isLocked &&
    !plan.isInCurrentRound &&
    !hasBoughtInThisBuy;

  if (isPaused) {
    return {
      canTopUp: false,
      canCancel: false,
      canWithdraw: false,
      canClaim: false,
      isInThisBuy,
      isNotInThisBuy,
      isPairDisabled,
    };
  }

  if (plan.status === 'matured') {
    return {
      canTopUp: false,
      canCancel: false,
      canWithdraw: false,
      canClaim: hasHolding,
      isInThisBuy: false,
      isNotInThisBuy: false,
      isPairDisabled,
    };
  }

  return {
    canTopUp: !isInThisBuy && !isPairDisabled,
    canCancel: !isInThisBuy,
    canWithdraw: hasHolding,
    canClaim: false,
    isInThisBuy,
    isNotInThisBuy,
    isPairDisabled,
  };
};
