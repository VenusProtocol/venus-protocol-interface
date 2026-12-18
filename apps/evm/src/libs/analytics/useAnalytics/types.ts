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
