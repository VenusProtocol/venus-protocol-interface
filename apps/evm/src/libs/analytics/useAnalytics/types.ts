import type { ChainId, ImportableProtocol, IosExploitKit } from 'types';
import type { Address } from 'viem';

// These props are automatically set with every event, but we allow individual events to override
// them
type CommonProps = {
  chainId?: ChainId;
  walletAddress?: Address;
  walletProvider?: string;
  origin?: string;
  page?: string;
};

type AnalyticEvent = CommonProps & {
  variant?: string;
};

type FundingSource = 'wallet' | 'collateral';

type AmountTx = AnalyticEvent & {
  poolName: string;
  assetSymbol: string;
  usdAmount: number;
};

type SupplyAmountTx = AmountTx & {
  fundingSource?: FundingSource;
};

type AmountSet = AmountTx & {
  maxSelected: boolean;
};

type SupplyAmountSet = AmountSet & {
  fundingSource?: FundingSource;
};

type BorrowAmountSet = AmountSet & {
  safeBorrowLimitExceeded: boolean;
};

type WithdrawAmountSet = AmountSet & {
  safeBorrowLimitExceeded?: boolean;
};

type RepayAmountSet = AmountSet & {
  selectedPercentage?: number;
};

type SwapAndSupply = AnalyticEvent & {
  poolName: string;
  fromTokenSymbol: string;
  fromTokenAmountTokens: number;
  toTokenSymbol: string;
  toTokenAmountTokens: number;
  priceImpactPercentage: number;
  slippageTolerancePercentage: number;
  exchangeRate?: number;
};

type CollateralChange = AnalyticEvent & {
  poolName: string;
  tokenSymbol: string;
  userSupplyBalanceTokens: number;
};

type Supply = AnalyticEvent & {
  poolName: string;
  tokenSymbol: string;
  tokenAmountTokens: number;
  fundingSource?: FundingSource;
};

type Withdraw = AnalyticEvent & {
  poolName: string;
  tokenSymbol: string;
  tokenAmountTokens: number;
  withdrewFullSupply: boolean;
};

type Borrow = AnalyticEvent & {
  poolName: string;
  tokenSymbol: string;
  tokenAmountTokens: number;
};

type Repay = AnalyticEvent & {
  poolName: string;
  tokenSymbol: string;
  tokenAmountTokens: number;
  repaidFullLoan: boolean;
};

type SwapAndRepay = AnalyticEvent & {
  poolName: string;
  fromTokenSymbol: string;
  fromTokenAmountTokens: number;
  toTokenSymbol: string;
  toTokenAmountTokens: number;
  priceImpactPercentage: number;
  slippageTolerancePercentage: number;
  exchangeRate?: number;
  repaidFullLoan: boolean;
};

type Swap = AnalyticEvent & {
  fromTokenSymbol: string;
  fromTokenAmountTokens: number;
  toTokenSymbol: string;
  toTokenAmountTokens: number;
  priceImpactPercentage: number;
  slippageTolerancePercentage: number;
  exchangeRate: number;
};

type XvsVaultTx = AnalyticEvent & {
  poolIndex: number;
  rewardTokenSymbol: string;
  tokenAmountTokens: number;
};

type XvsVaultClaim = AnalyticEvent & {
  poolIndex: number;
  rewardTokenSymbol: string;
};

type VaiVaultTx = AnalyticEvent & {
  tokenAmountTokens: number;
};

type RewardClaim = AnalyticEvent & {
  comptrollerAddress: string;
};

type Vote = AnalyticEvent & {
  proposalId: number;
  voteType: string;
};

type PositionImport = AnalyticEvent & {
  fromProtocol: ImportableProtocol;
  fromTokenSymbol: string;
  fromTokenAmountTokens: number;
  fromTokenAmountDollars: number;
  fromTokenApyPercentage: number;
  toVTokenAddress: Address;
  toTokenApyPercentage: number;
};

type SetEModeGroup = AnalyticEvent & {
  eModeGroupName: string;
};

type SwitchEModeGroup = SetEModeGroup & {
  prevEModeGroupName: string;
};

type EModeClickRepayPositionsModal = AnalyticEvent & {
  tokenSymbol: string;
};

type PendleVault = AnalyticEvent & {
  pendleMarketAddress: Address;
  fromTokenSymbol: string;
  fromTokenAmountTokens: number;
  toTokenSymbol: string;
  toTokenAmountTokens: number;
  priceImpactPercentage: number;
  slippageTolerancePercentage: number;
};

type InstitutionalVaultTx = AnalyticEvent & {
  vaultAddress: Address;
  accountAddress?: Address;
};

type MarketsAdBanner = AnalyticEvent & {
  productPromoted: string;
  ctaUrl?: string;
};

export type ProShortcutVariant =
  | 'dashboard_core_supply'
  | 'dashboard_core_borrow'
  | 'dashboard_spoke_supply'
  | 'dashboard_spoke_borrow'
  | 'lite_earn_hub'
  | 'lite_earn_core'
  | 'lite_earn_xvs_vault'
  | 'lite_borrow_spoke'
  | 'lite_borrow_core';

export type ProShortcutDestination =
  | 'core_market'
  | 'spoke_market'
  | 'spoke_pools'
  | 'liquidity_hub'
  | 'prime_leaderboard';

export type ProShortcut = Omit<AnalyticEvent, 'variant'> & {
  variant: ProShortcutVariant;
  destination: ProShortcutDestination;
  poolName: string;
  assetSymbol: string;
};

type ProShortcutClick = ProShortcut & {
  activeTab?: string;
};

type HubSelected = AnalyticEvent & {
  assetSymbol: string;
};

type Version = 'pro' | 'lite';

type VersionSwitched = AnalyticEvent & {
  prevVersion: Version;
  version: Version;
};

export type DcaPeriod = 'open' | 'lock' | 'paused';

export type DcaInputError = 'below_minimum' | 'insufficient_balance' | 'months_out_of_range';

export type DcaReceiveTo = 'wallet' | 'core_pool';

export type DcaBlockedAction = 'create' | 'top_up' | 'withdraw' | 'cancel' | 'claim';

export type DcaBlockReason =
  | 'buy_started'
  | 'paused'
  | 'market_withdraw_unavailable'
  | 'market_deposit_unavailable';

export type DcaNewPlanVariant =
  | 'landing_preview_cta'
  | 'landing_asset_row'
  | 'plans_asset_row'
  | 'plans_group_add_plan';

export type DcaPlanContext = {
  planId: string;
  assetSymbol: string;
  stablecoinSymbol: string;
  planState: 'active' | 'matured';
  period: DcaPeriod;
  buysCompleted: number;
  totalBuys: number;
};

type DcaNavigation = AnalyticEvent & {
  assetSymbol?: string;
};

export type DcaPreviewAmountSet = AnalyticEvent & {
  assetSymbol: string;
  stablecoinSymbol: string;
  usdAmount?: number;
  totalBuys?: number;
  inputError?: DcaInputError;
  period: DcaPeriod;
};

type DcaNewPlanOpened = Omit<AnalyticEvent, 'variant'> & {
  variant: DcaNewPlanVariant;
  assetSymbol: string;
  prefilled: boolean;
  period: DcaPeriod;
};

export type DcaCreateAmountSet = DcaPreviewAmountSet & {
  maxSelected: boolean;
};

export type DcaApproval = Omit<AnalyticEvent, 'variant'> & {
  variant: 'create' | 'top_up';
  assetSymbol: string;
  stablecoinSymbol: string;
  planId?: string;
};

export type DcaCreateTx = AnalyticEvent & {
  assetSymbol: string;
  stablecoinSymbol: string;
  usdAmount?: number;
  totalBuys: number;
  period: DcaPeriod;
};

type DcaPlanCreated = DcaCreateTx & {
  planId?: string;
  tokenAmountTokens: number;
};

type DcaPlanEvent = AnalyticEvent & DcaPlanContext;

export type DcaTopUpAmountSet = DcaPlanEvent & {
  usdAmount?: number;
  maxSelected: boolean;
  inputError?: DcaInputError;
};

export type DcaTopUpTx = DcaPlanEvent & {
  usdAmount?: number;
};

type DcaPlanToppedUp = DcaTopUpTx & {
  tokenAmountTokens: number;
};

export type DcaReceiveTx = DcaPlanEvent & {
  receiveTo: DcaReceiveTo;
  usdAmount?: number;
};

type DcaReceived = DcaReceiveTx & {
  tokenAmountTokens: number;
};

export type DcaCancelTx = DcaPlanEvent & {
  usdAmount?: number;
  waitingUsdAmount?: number;
  holdingUsdAmount?: number;
};

type DcaActionBlocked = AnalyticEvent &
  Partial<DcaPlanContext> & {
    blockedAction: DcaBlockedAction;
    blockReason: DcaBlockReason;
  };

type IosRiskEvent = AnalyticEvent & {
  kit: IosExploitKit;
  ios_version: string;
};

type IosRiskPopupShown = IosRiskEvent & {
  browser: string;
  layer: 'lite' | 'pro';
  wallet_connected: boolean;
};

type IosRiskAcknowledged = IosRiskEvent & {
  time_to_ack_ms: number;
};

type IosRiskDetectFailed = AnalyticEvent & {
  user_agent: string;
};

type AppEmbeddedInIframe = AnalyticEvent & {
  ancestorOrigins: string[];
  referrerOrigin?: string;
  isSafeApp: boolean;
};

type CspViolationObserved = AnalyticEvent & {
  effectiveDirective: string;
  blockedOrigin: string;
  sourceFile?: string;
  sample?: string;
  disposition: string;
  inAppBrowser?: string;
};

type CspSessionSummary = AnalyticEvent & {
  violationCounts: Record<string, number>;
  resourceOrigins: Record<string, string[]>;
  inAppBrowser?: string;
};

type EventMap = {
  connect_wallet_initiated: AnalyticEvent;
  wallet_connected: AnalyticEvent;
  wallet_disconnected: AnalyticEvent;
  wallet_switched: AnalyticEvent;

  supply_amount_set: SupplyAmountSet;
  supply_initiated: SupplyAmountTx;
  supply_rejected: SupplyAmountTx;
  supply_signed: SupplyAmountTx;
  'Tokens supplied': Supply;

  withdraw_amount_set: WithdrawAmountSet;
  withdraw_risks_acknowledged: WithdrawAmountSet;
  withdraw_initiated: AmountTx;
  withdraw_rejected: AmountTx;
  withdraw_signed: AmountTx;
  'Tokens withdrawn': Withdraw;

  borrow_amount_set: BorrowAmountSet;
  borrow_risks_acknowledged: BorrowAmountSet;
  borrow_initiated: AmountTx;
  borrow_rejected: AmountTx;
  borrow_signed: AmountTx;
  'Tokens borrowed': Borrow;

  repay_amount_set: RepayAmountSet;
  repay_initiated: AmountTx;
  repay_rejected: AmountTx;
  repay_signed: AmountTx;
  'Tokens repaid': Repay;

  'Tokens swapped': Swap;
  'Tokens swapped and supplied': SwapAndSupply;
  'Tokens swapped and repaid': SwapAndRepay;

  'Tokens collateralized': CollateralChange;
  'Tokens decollateralized': CollateralChange;

  'Tokens staked in XVS vault': XvsVaultTx;
  'Token withdrawal requested from XVS vault': XvsVaultTx;
  'Token withdrawals executed from XVS vault': XvsVaultClaim;
  'XVS vesting vault reward claimed': XvsVaultClaim;
  'Tokens staked in VAI vault': VaiVaultTx;
  'Tokens withdrawn from VAI vault': VaiVaultTx;

  'Pool reward claimed': RewardClaim;
  'Prime reward claimed': AnalyticEvent;
  'VAI vault reward claimed': AnalyticEvent;

  'Vote cast': Vote;

  'Import positions modal displayed': AnalyticEvent;
  'Import positions modal closed': AnalyticEvent;
  'Position import initiated': PositionImport;
  'Position import status unknown': PositionImport;
  'Position import canceled': PositionImport;
  'Position imported': PositionImport;

  e_mode_navigation: AnalyticEvent;
  hub_navigation: AnalyticEvent;
  hub_selected: HubSelected;
  e_mode_learn_more_click: AnalyticEvent;
  e_mode_open_positions_modal: AnalyticEvent;
  e_mode_click_repay_positions_modal: EModeClickRepayPositionsModal;

  enable_e_mode_initiated: SetEModeGroup;
  enable_e_mode_rejected: SetEModeGroup;
  enable_e_mode_signed: SetEModeGroup;
  'E-mode group enabled': SetEModeGroup;

  disable_e_mode_initiated: SetEModeGroup;
  disable_e_mode_rejected: SetEModeGroup;
  disable_e_mode_signed: SetEModeGroup;
  'E-mode group disabled': SetEModeGroup;

  switch_e_mode_initiated: SwitchEModeGroup;
  switch_e_mode_rejected: SwitchEModeGroup;
  switch_e_mode_signed: SwitchEModeGroup;

  'Pendle vault deposit': PendleVault;
  'Pendle vault withdraw': PendleVault;
  'Pendle vault redeemAtMaturity': PendleVault;
  'Institutional vault deposit': InstitutionalVaultTx;
  'Institutional vault redeem': InstitutionalVaultTx;
  'Institutional vault withdraw': InstitutionalVaultTx;

  vault_request_modal_viewed: AnalyticEvent;
  vault_request_modal_closed: AnalyticEvent;

  pro_shortcut_viewed: ProShortcut;
  pro_shortcut_click: ProShortcutClick;

  promo_banner_viewed: MarketsAdBanner;
  promo_banner_cta_click: MarketsAdBanner;
  promo_banner_dismissed: MarketsAdBanner;

  version_switched: VersionSwitched;

  dca_navigation: DcaNavigation;
  dca_preview_amount_set: DcaPreviewAmountSet;
  dca_new_plan_opened: DcaNewPlanOpened;
  dca_create_amount_set: DcaCreateAmountSet;
  dca_approval_initiated: DcaApproval;
  dca_approval_rejected: DcaApproval;
  dca_approval_signed: DcaApproval;
  dca_create_initiated: DcaCreateTx;
  dca_create_rejected: DcaCreateTx;
  dca_create_signed: DcaCreateTx;
  'DCA plan created': DcaPlanCreated;
  dca_manage_opened: DcaPlanEvent;
  dca_top_up_opened: DcaPlanEvent;
  dca_top_up_amount_set: DcaTopUpAmountSet;
  dca_top_up_initiated: DcaTopUpTx;
  dca_top_up_rejected: DcaTopUpTx;
  dca_top_up_signed: DcaTopUpTx;
  'DCA plan topped up': DcaPlanToppedUp;
  dca_withdraw_opened: DcaTopUpTx;
  dca_withdraw_initiated: DcaReceiveTx;
  dca_withdraw_rejected: DcaReceiveTx;
  dca_withdraw_signed: DcaReceiveTx;
  'DCA tokens withdrawn': DcaReceived;
  dca_cancel_opened: DcaCancelTx;
  dca_cancel_kept: DcaPlanEvent;
  dca_cancel_initiated: DcaCancelTx;
  dca_cancel_rejected: DcaCancelTx;
  dca_cancel_signed: DcaCancelTx;
  'DCA plan cancelled': DcaCancelTx;
  dca_claim_initiated: DcaReceiveTx;
  dca_claim_rejected: DcaReceiveTx;
  dca_claim_signed: DcaReceiveTx;
  'DCA plan claimed': DcaReceived;
  dca_action_blocked: DcaActionBlocked;

  ios_risk_popup_shown: IosRiskPopupShown;
  ios_risk_update_clicked: IosRiskEvent;
  ios_risk_acknowledged: IosRiskAcknowledged;
  ios_risk_detect_failed: IosRiskDetectFailed;

  app_embedded_in_iframe: AppEmbeddedInIframe;
  csp_violation_observed: CspViolationObserved;
  csp_session_summary: CspSessionSummary;
};

export type AnalyticEventName = keyof EventMap;

export type AnalyticEventProps<T extends AnalyticEventName> = EventMap[T];
