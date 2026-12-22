import { useMemo, useState } from 'react';

import { useGetRiskDashboardCollateralAttribution } from 'clients/api';
import { Card, Cell } from 'components';
import { ChartContent } from 'containers/ChartContent';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import { UpdatedAtLabel } from '../../UpdatedAtLabel';
import { formatInteger } from '../../formatInteger';
import { useGetTokenByMarketAddress } from '../../useGetTokenByMarketAddress';
import { BreakdownChart } from '../BreakdownChart';
import { MarketSelect } from '../MarketSelect';
import { buildBreakdownRows } from '../buildBreakdownRows';
import { calculateDebtSpotlight } from '../calculateDebtSpotlight';
import { formatAccountCount } from '../formatAccountCount';
import { pickMarketAddress } from '../pickMarketAddress';

export const DebtSpotlight: React.FC = () => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardCollateralAttribution();
  const getTokenByMarketAddress = useGetTokenByMarketAddress();
  const [selectedMarketAddress, setSelectedMarketAddress] = useState<string>();

  const debtMarketAddresses = useMemo(
    () => (data?.debtMarkets ?? []).map(market => market.marketAddress),
    [data],
  );
  const debtMarketAddress = pickMarketAddress({
    marketAddresses: debtMarketAddresses,
    selectedMarketAddress,
  });

  const spotlight = useMemo(
    () =>
      data && debtMarketAddress
        ? calculateDebtSpotlight({ attribution: data, debtMarketAddress })
        : undefined,
    [data, debtMarketAddress],
  );

  const breakdownRows = useMemo(
    () =>
      buildBreakdownRows({
        entries: spotlight?.breakdownEntries ?? [],
        totalUsdCents: spotlight?.totalAttributedDebtUsdCents ?? '0',
        getTokenByMarketAddress,
      }),
    [spotlight, getTokenByMarketAddress],
  );

  const cells = spotlight
    ? [
        {
          id: 'totalAttributedDebt',
          label: t('statsPage.collateral.debtSpotlight.totalAttributedDebt'),
          value: formatCentsToReadableValue({ value: spotlight.totalAttributedDebtUsdCents }),
        },
        {
          id: 'collateralSources',
          label: t('statsPage.collateral.debtSpotlight.collateralSources'),
          value: formatInteger(String(spotlight.collateralSourceCount)),
        },
        {
          id: 'distinctUsers',
          label: t('statsPage.collateral.distinctUsers'),
          value: formatAccountCount(spotlight.accountCount),
        },
      ]
    : [];

  return (
    <Card className="p-4 sm:p-6 flex flex-col gap-6">
      <div>
        <h2 className="text-lg">{t('statsPage.collateral.debtSpotlight.title')}</h2>
        <p className="text-b1r text-secondary">
          {t('statsPage.collateral.debtSpotlight.description')}
        </p>
        <UpdatedAtLabel asOf={data?.asOf} />
      </div>

      <ChartContent
        isLoading={isLoading}
        isUnavailable={isError || !data}
        unavailableMessage={t('statsPage.collateral.unavailable')}
        isEmpty={!spotlight}
        noDataMessage={t('statsPage.collateral.noData')}
      >
        {debtMarketAddress && (
          <>
            <MarketSelect
              label={t('statsPage.collateral.debtSpotlight.debtAsset')}
              marketAddresses={debtMarketAddresses}
              value={debtMarketAddress}
              onChange={setSelectedMarketAddress}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
              {cells.map(({ id, ...cell }) => (
                <Cell key={id} className="min-w-0 whitespace-normal" {...cell} />
              ))}
            </div>

            <div>
              <h3 className="text-b1s mb-2">
                {t('statsPage.collateral.debtSpotlight.breakdownTitle')}
              </h3>
              <BreakdownChart rows={breakdownRows} />
            </div>
          </>
        )}
      </ChartContent>
    </Card>
  );
};
