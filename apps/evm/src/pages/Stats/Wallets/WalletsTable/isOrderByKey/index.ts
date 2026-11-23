import type { RiskDashboardWalletsOrderBy } from 'clients/api';

const ORDER_BY_KEYS: RiskDashboardWalletsOrderBy[] = [
  'supply',
  'collateral',
  'borrow',
  'healthFactor',
  'badDebt',
  'badDebtDuration',
];

export const isOrderByKey = (key: string): key is RiskDashboardWalletsOrderBy =>
  ORDER_BY_KEYS.some(orderByKey => orderByKey === key);
