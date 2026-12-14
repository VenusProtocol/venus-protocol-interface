import BigNumber from 'bignumber.js';

import type { ApiRiskDashboardPriceShock, ApiRiskDashboardPriceShockAssetClass } from 'clients/api';

export const PRICE_SHOCK_ASSET_CLASSES: ApiRiskDashboardPriceShockAssetClass[] = [
  'bnb',
  'btc',
  'eth',
  'stablecoin',
  'unclassified',
];

export type PriceChangePercentages = Record<ApiRiskDashboardPriceShockAssetClass, string>;

// A price can fall by less than 100% and rise by up to 100%
const MIN_PRICE_CHANGE_PERCENTAGE_EXCLUSIVE = -100;
const MAX_PRICE_CHANGE_PERCENTAGE = 100;

export const isPriceChangePercentageValid = (value: string) => {
  if (value.trim() === '') {
    return true;
  }

  const percentage = Number(value);
  return (
    Number.isFinite(percentage) &&
    percentage > MIN_PRICE_CHANGE_PERCENTAGE_EXCLUSIVE &&
    percentage <= MAX_PRICE_CHANGE_PERCENTAGE
  );
};

export const hasInvalidPriceChange = (priceChangePercentages: PriceChangePercentages) =>
  PRICE_SHOCK_ASSET_CLASSES.some(
    assetClass => !isPriceChangePercentageValid(priceChangePercentages[assetClass]),
  );

export const buildPriceShocks = (
  priceChangePercentages: PriceChangePercentages,
): ApiRiskDashboardPriceShock[] =>
  PRICE_SHOCK_ASSET_CLASSES.filter(assetClass => {
    const value = priceChangePercentages[assetClass];
    return value.trim() !== '' && isPriceChangePercentageValid(value) && Number(value) !== 0;
  }).map(assetClass => ({
    assetClass,
    priceChangeRatio: new BigNumber(priceChangePercentages[assetClass]).div(100).toNumber(),
  }));
