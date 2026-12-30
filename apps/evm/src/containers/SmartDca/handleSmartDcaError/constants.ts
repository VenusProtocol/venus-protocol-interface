import { smartDcaAbi } from 'libs/contracts';

export const SMART_DCA_ERROR_NAMES: string[] = smartDcaAbi.flatMap(item =>
  item.type === 'error' ? [item.name] : [],
);

export const PAUSED_REASONS = ['Pausable: paused'];
export const PAUSED_ERROR_NAMES = ['EnforcedPause'];
export const WITHDRAWAL_UNAVAILABLE_REASONS = ['math error', 'action is paused'];
export const HUB_WITHDRAWAL_UNAVAILABLE_REASONS = ['ERC4626: redeem more than max'];

export const HUB_ERROR_NAMES = [
  'HubCapacityExceeded',
  'HubInsufficientLiquidity',
  'HubPaused',
  'HubWithdrawCapExceeded',
  'YieldGroupPaused',
];

export const DEPOSIT_UNAVAILABLE_ERROR_NAMES = [
  'ActionPaused',
  'HubCapacityExceeded',
  'HubPaused',
  'SupplyCapExceeded',
  'YieldGroupPaused',
];

export const WITHDRAWAL_UNAVAILABLE_ERROR_NAMES = [
  'ActionPaused',
  'HubInsufficientLiquidity',
  'HubPaused',
  'HubWithdrawCapExceeded',
  'RedeemTransferOutNotPossible',
  'YieldGroupPaused',
];
