import { useMemo, useState } from 'react';

import { useGetRiskDashboardCollateralAttribution, useGetRiskDashboardMarkets } from 'clients/api';
import { Card, Cell } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { ChartContent } from 'containers/ChartContent';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue, formatPercentageToReadableValue } from 'utilities';
import { UpdatedAtLabel } from '../../UpdatedAtLabel';
import { formatInteger } from '../../formatInteger';
import { getOldestAsOf } from '../../getOldestAsOf';
import { useGetTokenByMarketAddress } from '../../useGetTokenByMarketAddress';
import { BreakdownChart } from '../BreakdownChart';
import { MarketSelect } from '../MarketSelect';
import { buildBreakdownRows } from '../buildBreakdownRows';
import { calculateCollateralDeepDive } from '../calculateCollateralDeepDive';
import { formatAccountCount } from '../formatAccountCount';
import { pickMarketAddress } from '../pickMarketAddress';

export const CollateralDeepDive: React.FC = () => {
  const { t } = useTranslation();
  const attributionQuery = useGetRiskDashboardCollateralAttribution();
  const marketsQuery = useGetRiskDashboardMarkets();
  const getTokenByMarketAddress = useGetTokenByMarketAddress();
  const [selectedMarketAddress, setSelectedMarketAddress] = useState<string>();

  const attribution = attributionQuery.data;
  const markets = marketsQuery.data?.markets;

  const collateralMarketAddresses = useMemo(
    () => (attribution?.collateralMarkets ?? []).map(market => market.marketAddress),
    [attribution],
  );
  const collateralMarketAddress = pickMarketAddress({
    marketAddresses: collateralMarketAddresses,
    selectedMarketAddress,
  });

  const deepDive = useMemo(
    () =>
      attribution && collateralMarketAddress
        ? calculateCollateralDeepDive({
            attribution,
            markets: markets ?? [],
            collateralMarketAddress,
          })
        : undefined,
    [attribution, markets, collateralMarketAddress],
  );

  const breakdownRows = useMemo(
    () =>
      buildBreakdownRows({
        entries: deepDive?.breakdownEntries ?? [],
        totalUsdCents: deepDive?.debtSupportedUsdCents ?? '0',
        getTokenByMarketAddress,
      }),
    [deepDive, getTokenByMarketAddress],
  );

  const cells = deepDive
    ? [
        {
          id: 'totalDeposited',
          label: t('statsPage.collateral.collateralDeepDive.totalDeposited'),
          value: deepDive.totalDepositedUsdCents
            ? formatCentsToReadableValue({ value: deepDive.totalDepositedUsdCents })
            : PLACEHOLDER_KEY,
        },
        {
          id: 'collateralEnabled',
          label: t('statsPage.collateral.collateralDeepDive.collateralEnabled'),
          value: deepDive.collateralEnabledUsdCents
            ? formatCentsToReadableValue({ value: deepDive.collateralEnabledUsdCents })
            : PLACEHOLDER_KEY,
        },
        {
          id: 'usedAsCollateral',
          label: t('statsPage.collateral.collateralDeepDive.usedAsCollateral'),
          value:
            deepDive.usedAsCollateralRatio === null
              ? PLACEHOLDER_KEY
              : formatPercentageToReadableValue(deepDive.usedAsCollateralRatio * 100),
        },
        {
          id: 'debtSupported',
          label: t('statsPage.collateral.collateralDeepDive.debtSupported'),
          value: formatCentsToReadableValue({ value: deepDive.debtSupportedUsdCents }),
        },
        {
          id: 'debtAssets',
          label: t('statsPage.collateral.collateralDeepDive.debtAssets'),
          value: formatInteger(String(deepDive.debtAssetCount)),
        },
        {
          id: 'distinctUsers',
          label: t('statsPage.collateral.distinctUsers'),
          value: formatAccountCount(deepDive.accountCount),
        },
      ]
    : [];

  // Without markets, only the deposit values show a dash
  const isUnavailable = attributionQuery.isError || !attribution;

  return (
    <Card className="p-4 sm:p-6 flex flex-col gap-6">
      <div>
        <h2 className="text-lg">{t('statsPage.collateral.collateralDeepDive.title')}</h2>
        <p className="text-b1r text-secondary">
          {t('statsPage.collateral.collateralDeepDive.description')}
        </p>
        {!isUnavailable && (
          <UpdatedAtLabel
            asOf={getOldestAsOf([
              attribution.asOf,
              marketsQuery.data?.asOf,
              marketsQuery.data?.riskAsOf,
            ])}
          />
        )}
      </div>

      <ChartContent
        isLoading={attributionQuery.isLoading || marketsQuery.isLoading}
        isUnavailable={isUnavailable}
        unavailableMessage={t('statsPage.collateral.unavailable')}
        isEmpty={!deepDive}
        noDataMessage={t('statsPage.collateral.noData')}
      >
        {collateralMarketAddress && (
          <>
            <MarketSelect
              label={t('statsPage.collateral.collateralDeepDive.collateralAsset')}
              marketAddresses={collateralMarketAddresses}
              value={collateralMarketAddress}
              onChange={setSelectedMarketAddress}
            />

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
              {cells.map(({ id, ...cell }) => (
                <Cell key={id} className="min-w-0 whitespace-normal" {...cell} />
              ))}
            </div>

            <div>
              <h3 className="text-b1s mb-2">
                {t('statsPage.collateral.collateralDeepDive.breakdownTitle')}
              </h3>
              <BreakdownChart rows={breakdownRows} />
            </div>
          </>
        )}
      </ChartContent>
    </Card>
  );
};
