import { useGetPool } from 'clients/api';
import { Card, Select, TokenIconWithSymbol } from 'components';
import { ChartContent } from 'containers/ChartContent';
import { useChain } from 'hooks/useChain';
import { useTranslation } from 'libs/translations';
import { useMemo, useState } from 'react';
import { areAddressesEqual } from 'utilities';
import { CardHeader } from '../../CardHeader';
import { HistoryPeriodButtonGroup } from '../../HistoryPeriodButtonGroup';
import { DEFAULT_HISTORY_PERIOD_DAYS } from '../../HistoryPeriodButtonGroup/constants';
import { SupplyBorrowApyLegend } from '../SupplyBorrowApyLineChart/SupplyBorrowApyLegend';
import { AssetRatesLineChart } from './AssetRatesLineChart';
import { sortAssetsByBorrows } from './sortAssetsByBorrows';

export const AssetRatesChart: React.FC = () => {
  const { t } = useTranslation();
  const { corePoolComptrollerContractAddress } = useChain();
  const { data: corePoolData, isLoading: isCorePoolLoading } = useGetPool({
    poolComptrollerAddress: corePoolComptrollerContractAddress,
  });
  const [selectedVTokenAddress, setSelectedVTokenAddress] = useState<string>();
  const [days, setDays] = useState(DEFAULT_HISTORY_PERIOD_DAYS);

  const assets = useMemo(
    () => sortAssetsByBorrows(corePoolData?.pool?.assets ?? []),
    [corePoolData],
  );

  const selectedAsset =
    assets.find(
      asset =>
        selectedVTokenAddress !== undefined &&
        areAddressesEqual(asset.vToken.address, selectedVTokenAddress),
    ) ?? assets[0];

  const assetOptions = assets.map(asset => ({
    value: asset.vToken.address,
    label: <TokenIconWithSymbol token={asset.vToken.underlyingToken} />,
  }));

  return (
    <Card className="p-4 sm:p-6">
      <CardHeader className="mb-2" title={t('statsPage.rates.assetRates.title')}>
        <div className="flex flex-wrap items-center gap-2">
          {selectedAsset && (
            <Select
              value={selectedAsset.vToken.address}
              options={assetOptions}
              onChange={newValue => setSelectedVTokenAddress(String(newValue))}
              menuTitle={t('statsPage.rates.assetRates.asset')}
              size="small"
              dropdownClassName="overflow-y-auto max-h-70 scrollbar-thin scrollbar-track-cards scrollbar-thumb-grey"
            />
          )}

          <HistoryPeriodButtonGroup days={days} onDaysChange={setDays} />
        </div>
      </CardHeader>

      <SupplyBorrowApyLegend className="mb-4" />

      <div className="w-full h-100 flex items-center justify-center">
        <ChartContent
          isLoading={isCorePoolLoading}
          isUnavailable={!selectedAsset}
          unavailableMessage={t('statsPage.rates.assetRates.unavailable')}
        >
          {selectedAsset && <AssetRatesLineChart vToken={selectedAsset.vToken} days={days} />}
        </ChartContent>
      </div>
    </Card>
  );
};
