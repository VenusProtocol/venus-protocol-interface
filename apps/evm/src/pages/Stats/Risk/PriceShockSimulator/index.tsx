import { useState } from 'react';

import {
  type ApiRiskDashboardPriceShockAssetClass,
  useGetRiskDashboardPriceShockStress,
} from 'clients/api';
import { Card, Cell, TextField, Toggle } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { useScenarioLabels } from 'containers/DrawdownControls';
import useDebounceValue from 'hooks/useDebounceValue';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import { UpdatedAtLabel } from '../../UpdatedAtLabel';
import { ROWS_PER_PAGE } from '../../constants';
import { formatInteger } from '../../formatInteger';
import { PRICE_SHOCK_WALLETS_PAGE_PARAM_KEY } from '../constants';
import { sumCollateralAtRiskUsdCents } from '../sumCollateralAtRiskUsdCents';
import { useRiskWalletsPagination } from '../useRiskWalletsPagination';
import { PriceShockWalletsTable } from './PriceShockWalletsTable';
import {
  PRICE_SHOCK_ASSET_CLASSES,
  type PriceChangePercentages,
  buildPriceShocks,
  hasInvalidPriceChange,
  isPriceChangePercentageValid,
} from './buildPriceShocks';

const NO_PRICE_CHANGES: PriceChangePercentages = {
  bnb: '',
  btc: '',
  eth: '',
  stablecoin: '',
  unclassified: '',
};

export const PriceShockSimulator: React.FC = () => {
  const { t } = useTranslation();
  const [priceChangePercentages, setPriceChangePercentages] = useState(NO_PRICE_CHANGES);
  const [includeNearMiss, setIncludeNearMiss] = useState(false);
  // Send one request when the user stops typing
  const debouncedPriceChangePercentages = useDebounceValue(priceChangePercentages);
  const shocks = buildPriceShocks(debouncedPriceChangePercentages);
  const isPriceChangeInvalid = hasInvalidPriceChange(priceChangePercentages);
  // No results while a field is out of range, so the results always match every field.
  // The debounced values can still hold a value that the user corrected.
  const hasPendingInvalidPriceChange =
    isPriceChangeInvalid || hasInvalidPriceChange(debouncedPriceChangePercentages);
  const { currentPage, setCurrentPage, resetToFirstPage } = useRiskWalletsPagination(
    PRICE_SHOCK_WALLETS_PAGE_PARAM_KEY,
  );

  const { data, isLoading, isError } = useGetRiskDashboardPriceShockStress(
    {
      shocks,
      includeNearMiss,
      page: currentPage + 1,
      limit: ROWS_PER_PAGE,
    },
    {
      enabled: shocks.length > 0 && !hasPendingInvalidPriceChange,
    },
  );

  const scenarioLabels = useScenarioLabels();
  const assetClassLabels: Record<ApiRiskDashboardPriceShockAssetClass, string> = {
    ...scenarioLabels,
    unclassified: t('statsPage.risk.priceShock.otherAssets'),
  };

  const totals = data?.totals;
  const cells = [
    {
      id: 'estimatedBadDebt',
      label: t('statsPage.risk.calculator.estimatedBadDebt'),
      value: totals
        ? formatCentsToReadableValue({ value: totals.estimatedBadDebtUsdCents })
        : PLACEHOLDER_KEY,
    },
    {
      id: 'collateralAtRisk',
      label: t('statsPage.risk.collateralAtRisk'),
      tooltip: t('statsPage.risk.priceShock.collateralAtRiskTooltip'),
      value: totals
        ? formatCentsToReadableValue({
            value: sumCollateralAtRiskUsdCents({
              eligibleCollateralUsdCents: totals.eligibleCollateralUsdCents,
              nearMissCollateralUsdCents: totals.collateralAtRiskUsdCents,
            }),
          })
        : PLACEHOLDER_KEY,
    },
    {
      id: 'eligibleWallets',
      label: t('statsPage.risk.calculator.eligibleWallets'),
      value: totals ? formatInteger(String(totals.eligibleWalletCount)) : PLACEHOLDER_KEY,
    },
    {
      id: 'atRiskWallets',
      label: t('statsPage.risk.calculator.atRiskWallets'),
      value: totals ? formatInteger(String(totals.atRiskWalletCount)) : PLACEHOLDER_KEY,
    },
  ];

  const handlePriceChange = (
    assetClass: ApiRiskDashboardPriceShockAssetClass,
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const { value } = event.currentTarget;
    setPriceChangePercentages(previous => ({ ...previous, [assetClass]: value }));
    resetToFirstPage();
  };

  const handleIncludeNearMissChange = (_event: React.ChangeEvent, checked: boolean) => {
    setIncludeNearMiss(checked);
    resetToFirstPage();
  };

  return (
    <Card className="p-4 sm:p-6 flex flex-col gap-6">
      <div>
        <h2 className="text-lg">{t('statsPage.risk.priceShock.title')}</h2>
        <p className="text-b1r text-secondary">{t('statsPage.risk.priceShock.description')}</p>
        <UpdatedAtLabel asOf={data?.asOf} />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5 sm:gap-6">
        {PRICE_SHOCK_ASSET_CLASSES.map(assetClass => (
          <TextField
            key={assetClass}
            id={`price-shock-${assetClass}`}
            type="number"
            size="sm"
            label={assetClassLabels[assetClass]}
            labelClassName="text-b1s"
            placeholder="0"
            value={priceChangePercentages[assetClass]}
            onChange={event => handlePriceChange(assetClass, event)}
            hasError={!isPriceChangePercentageValid(priceChangePercentages[assetClass])}
            rightAdornment={<span className="text-b1r text-secondary">%</span>}
          />
        ))}
      </div>

      {isPriceChangeInvalid && (
        <p className="text-b1r text-danger">{t('statsPage.risk.priceShock.invalidPriceChange')}</p>
      )}

      {!hasPendingInvalidPriceChange && shocks.length === 0 && (
        <p className="text-b1r text-secondary">{t('statsPage.risk.priceShock.noShock')}</p>
      )}

      {!hasPendingInvalidPriceChange && shocks.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
            {cells.map(({ id, ...cell }) => (
              <Cell key={id} className="min-w-0 whitespace-normal" {...cell} />
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-b1s">{t('statsPage.risk.affectedWallets.title')}</h3>

              <Toggle
                value={includeNearMiss}
                onChange={handleIncludeNearMissChange}
                label={t('statsPage.risk.affectedWallets.includeNearMiss')}
                tooltip={t('statsPage.risk.priceShock.includeNearMissTooltip')}
              />
            </div>

            <p className="text-b1r text-secondary">
              {includeNearMiss
                ? t('statsPage.risk.priceShock.walletsDescriptionWithNearMiss')
                : t('statsPage.risk.priceShock.walletsDescription')}
            </p>

            <PriceShockWalletsTable
              wallets={data?.wallets ?? []}
              total={data?.total ?? 0}
              includeNearMiss={includeNearMiss}
              isLoading={isLoading}
              isError={isError}
              onPageChange={setCurrentPage}
            />
          </div>
        </>
      )}
    </Card>
  );
};
