export const LOAN_ASSET_PARAM_KEY = 'loanAsset';
export const COLLATERAL_PARAM_KEY = 'collateral';
export const POOL_PARAM_KEY = 'pool';

// Every filter group, so clearing them stays in one place
export const FILTER_PARAM_KEYS = [
  LOAN_ASSET_PARAM_KEY,
  COLLATERAL_PARAM_KEY,
  POOL_PARAM_KEY,
] as const;

export const PARAM_VALUE_SEPARATOR = ',';

export const SPOKE_POOL_COLUMN_WIDTHS = [
  '15.5%',
  '13.5%',
  '17.5%',
  '15.5%',
  '16.5%',
  '19%',
  '2rem',
];
