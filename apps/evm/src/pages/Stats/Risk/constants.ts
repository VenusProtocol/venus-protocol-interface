import type { ApiRiskDashboardScenario } from 'clients/api';

export const SCENARIOS: ApiRiskDashboardScenario[] = ['all', 'bnb', 'btc', 'eth', 'stablecoin'];

export const DEFAULT_DRAWDOWN_PERCENTAGE = 30;
export const MAX_DRAWDOWN_PERCENTAGE = 80;

export const AFFECTED_WALLETS_PAGE_PARAM_KEY = 'affectedWalletsPage';
export const AFFECTED_WALLETS_PER_PAGE = 50;
