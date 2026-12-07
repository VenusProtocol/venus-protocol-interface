import { t } from 'libs/translations';

export const customErrorPhrases: Record<string, string> = {
  ActionPaused: t('contractErrors.actionPaused'),
  InsufficientLiquidity: t('contractErrors.insufficientLiquidity'),
  BorrowCashNotAvailable: t('contractErrors.insufficientLiquidity'),
  RedeemTransferOutNotPossible: t('contractErrors.insufficientLiquidity'),
  InsufficientCollateral: t('contractErrors.insufficientCollateral'),
  SupplyNotAllowed: t('contractErrors.supplyNotAllowed'),
  SupplyCapExceeded: t('contractErrors.supplyCapExceeded'),
  HubCapacityExceeded: t('contractErrors.hubCapacityExceeded'),
  InsufficientShares: t('contractErrors.slippageExceeded'),
  InsufficientAssets: t('contractErrors.slippageExceeded'),
  BorrowCapExceeded: t('contractErrors.borrowCapExceeded'),
  TooMuchRepay: t('contractErrors.tooMuchRepay'),
  SwapDeadlineExpire: t('contractErrors.swapDeadlineExpire'),
  PlanInRunningRound: t('contractErrors.planInRunningRound'),
  PlanMatured: t('contractErrors.planMatured'),
  PlanNotActive: t('contractErrors.planNotActive'),
  DepositTooSmall: t('contractErrors.depositTooSmall'),
  PairDisabled: t('contractErrors.pairUnavailable'),
  PairLocked: t('contractErrors.pairUnavailable'),
  PairPaused: t('contractErrors.pairUnavailable'),
};
