import { theme } from '@venusprotocol/ui';
import { type RiskDashboardTopWalletsKind, useGetRiskDashboardTopWallets } from 'clients/api';
import { ChartContent } from 'containers/ChartContent';
import { useTranslation } from 'libs/translations';
import { useMemo } from 'react';
import {
  Bar,
  CartesianGrid,
  BarChart as RCBarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { truncateAddress } from 'utilities';
import { useGetMarketTokens } from '../../useGetMarketTokens';
import { useGetVaiMarketAddress } from '../../useGetVaiMarketAddress';
import { useMarketColors } from '../../useMarketColors';
import { TopWalletsTooltip } from './TopWalletsTooltip';
import { buildChartData } from './buildChartData';
import { collectMarketAddresses } from './collectMarketAddresses';
import { BORROW_KEY_PREFIX, SUPPLY_KEY_PREFIX } from './constants';
import { formatYAxisTick } from './formatYAxisTick';
import { getYAxisDomain } from './getYAxisDomain';
import type { MarketMeta } from './types';

export interface TopWalletsTableProps {
  kind: RiskDashboardTopWalletsKind;
  limit: number;
}

export const TopWalletsTable: React.FC<TopWalletsTableProps> = ({ kind, limit }) => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardTopWallets({ kind, limit });
  const tokenByMarketAddress = useGetMarketTokens();
  const vaiMarketAddress = useGetVaiMarketAddress();

  const marketMetaByAddress = useMemo(() => {
    const map: Record<string, MarketMeta> = {};
    for (const [marketAddress, token] of tokenByMarketAddress) {
      map[marketAddress] = { symbol: token.symbol, iconSrc: token.iconSrc };
    }
    return map;
  }, [tokenByMarketAddress]);

  const chartData = useMemo(
    () => (data ? buildChartData({ wallets: data.wallets, vaiMarketAddress }) : []),
    [data, vaiMarketAddress],
  );

  const yAxisDomain = useMemo(() => getYAxisDomain(chartData), [chartData]);

  const marketAddresses = useMemo(() => collectMarketAddresses(chartData), [chartData]);

  const marketsBySizeDesc = useMemo(() => {
    const totalAbsByMarket = new Map<string, number>();
    for (const datum of chartData) {
      for (const market of marketAddresses) {
        const supplyVal = datum[`${SUPPLY_KEY_PREFIX}${market}`];
        const borrowVal = datum[`${BORROW_KEY_PREFIX}${market}`];
        const supply = typeof supplyVal === 'number' ? supplyVal : 0;
        const borrow = typeof borrowVal === 'number' ? Math.abs(borrowVal) : 0;
        totalAbsByMarket.set(market, (totalAbsByMarket.get(market) ?? 0) + supply + borrow);
      }
    }
    return [...marketAddresses].sort(
      (marketA, marketB) =>
        (totalAbsByMarket.get(marketB) ?? 0) - (totalAbsByMarket.get(marketA) ?? 0),
    );
  }, [chartData, marketAddresses]);

  const { colorByMarket } = useMarketColors(marketAddresses);

  const unavailableMessage =
    kind === 'suppliers'
      ? t('statsPage.topWallets.unavailableSuppliers')
      : t('statsPage.topWallets.unavailableBorrowers');

  return (
    <div className="w-full h-100 flex items-center justify-center">
      <ChartContent
        isLoading={isLoading}
        isUnavailable={isError || !data}
        unavailableMessage={unavailableMessage}
        isEmpty={data?.wallets.length === 0}
        noDataMessage={t('statsPage.topWallets.noData')}
      >
        <div className="w-full h-full flex gap-4">
          <div className="flex-1 min-w-0">
            <ResponsiveContainer>
              <RCBarChart
                data={chartData}
                margin={{ top: 16, left: 0, right: 8, bottom: 0 }}
                stackOffset="sign"
              >
                <CartesianGrid
                  stroke={theme.colors.lightGrey}
                  strokeOpacity={0.3}
                  vertical={false}
                />

                <XAxis
                  dataKey="shortAddress"
                  axisLine={false}
                  tickLine={false}
                  tickMargin={8}
                  stroke={theme.colors.grey}
                  interval="preserveStartEnd"
                  angle={-30}
                  textAnchor="end"
                  height={56}
                  tick={{ fill: theme.colors.white, fontSize: 11, fontFamily: 'monospace' }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickMargin={8}
                  width={72}
                  stroke={theme.colors.grey}
                  domain={yAxisDomain.domain}
                  ticks={yAxisDomain.ticks}
                  tick={({ payload, x, y }) => (
                    <text
                      x={x}
                      y={y}
                      dy={4}
                      textAnchor="end"
                      fill={theme.colors.grey}
                      fontSize={12}
                    >
                      {formatYAxisTick(payload.value)}
                    </text>
                  )}
                />

                <Tooltip
                  cursor={{ fill: theme.colors.lightGrey, fillOpacity: 0.1 }}
                  content={<TopWalletsTooltip marketMetaByAddress={marketMetaByAddress} />}
                />

                <ReferenceLine y={0} stroke={theme.colors.lightGrey} />

                {marketAddresses.map(market => {
                  const dataKey = `${SUPPLY_KEY_PREFIX}${market}`;
                  return (
                    <Bar
                      key={dataKey}
                      dataKey={dataKey}
                      stackId="positions"
                      fill={colorByMarket[market] ?? theme.colors.grey}
                    />
                  );
                })}

                {marketAddresses.map(market => {
                  const dataKey = `${BORROW_KEY_PREFIX}${market}`;
                  return (
                    <Bar
                      key={dataKey}
                      dataKey={dataKey}
                      stackId="positions"
                      fill={colorByMarket[market] ?? theme.colors.grey}
                      fillOpacity={0.6}
                    />
                  );
                })}
              </RCBarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-col gap-2 overflow-y-auto py-2 pr-1 shrink-0">
            {marketsBySizeDesc.map(market => {
              const meta = marketMetaByAddress[market];
              const label = meta?.symbol ?? truncateAddress(market);
              const bgColor = colorByMarket[market] ?? theme.colors.grey;

              return (
                <div key={market} className="flex items-center gap-2">
                  <span
                    className="inline-block w-3 h-3 rounded-sm shrink-0"
                    style={{ backgroundColor: `${bgColor}` }}
                  />
                  <span className="text-b2r text-secondary whitespace-nowrap">{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </ChartContent>
    </div>
  );
};
