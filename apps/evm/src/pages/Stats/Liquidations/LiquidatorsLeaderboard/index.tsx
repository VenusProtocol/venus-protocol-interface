import { type LiquidatorLeaderboardRow, useGetLiquidatorsLeaderboard } from 'clients/api';
import { Card, Spinner, type TableColumn } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import { StatsTable } from '../../StatsTable';
import { WalletAddressLink } from '../../WalletAddressLink';
import { formatInteger } from '../../formatInteger';
import { formatEventTime } from '../formatEventTime';

const LEADERBOARD_SIZE = 10;

export interface LiquidatorsLeaderboardProps {
  fromMs?: number;
}

export const LiquidatorsLeaderboard: React.FC<LiquidatorsLeaderboardProps> = ({ fromMs }) => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetLiquidatorsLeaderboard({
    limit: LEADERBOARD_SIZE,
    fromMs,
  });

  const formatLiquidationTime = (liquidationAt?: string | null) =>
    liquidationAt ? formatEventTime({ blockTimestamp: liquidationAt, t }) : PLACEHOLDER_KEY;

  const columns: TableColumn<LiquidatorLeaderboardRow>[] = [
    {
      key: 'rank',
      label: t('statsPage.liquidations.leaderboard.columns.rank'),
      selectOptionLabel: t('statsPage.liquidations.leaderboard.columns.rank'),
      renderCell: (_row, rowIndex) => rowIndex + 1,
    },
    {
      key: 'liquidator',
      label: t('statsPage.liquidations.leaderboard.columns.liquidator'),
      selectOptionLabel: t('statsPage.liquidations.leaderboard.columns.liquidator'),
      renderCell: row => <WalletAddressLink address={row.liquidatorAddress} />,
    },
    {
      key: 'liquidations',
      label: t('statsPage.liquidations.leaderboard.columns.liquidations'),
      selectOptionLabel: t('statsPage.liquidations.leaderboard.columns.liquidations'),
      align: 'right',
      renderCell: row => formatInteger(row.liquidationCount),
    },
    {
      key: 'uniqueBorrowers',
      label: t('statsPage.liquidations.leaderboard.columns.uniqueBorrowers'),
      selectOptionLabel: t('statsPage.liquidations.leaderboard.columns.uniqueBorrowers'),
      align: 'right',
      renderCell: row =>
        row.uniqueBorrowers === undefined ? PLACEHOLDER_KEY : formatInteger(row.uniqueBorrowers),
    },
    {
      key: 'debtRepaid',
      label: t('statsPage.liquidations.leaderboard.columns.debtRepaid'),
      selectOptionLabel: t('statsPage.liquidations.leaderboard.columns.debtRepaid'),
      align: 'right',
      renderCell: row => formatCentsToReadableValue({ value: row.debtRepaidUsdCents }),
    },
    {
      key: 'collateralSeized',
      label: t('statsPage.liquidations.leaderboard.columns.collateralSeized'),
      selectOptionLabel: t('statsPage.liquidations.leaderboard.columns.collateralSeized'),
      align: 'right',
      renderCell: row => formatCentsToReadableValue({ value: row.collateralSeizedUsdCents }),
    },
    {
      key: 'bonus',
      label: t('statsPage.liquidations.leaderboard.columns.bonus'),
      selectOptionLabel: t('statsPage.liquidations.leaderboard.columns.bonus'),
      align: 'right',
      renderCell: row => formatCentsToReadableValue({ value: row.bonusUsdCents }),
    },
    {
      key: 'firstLiquidation',
      label: t('statsPage.liquidations.leaderboard.columns.firstLiquidation'),
      selectOptionLabel: t('statsPage.liquidations.leaderboard.columns.firstLiquidation'),
      align: 'right',
      renderCell: row => formatLiquidationTime(row.firstLiquidationAt),
    },
    {
      key: 'lastLiquidation',
      label: t('statsPage.liquidations.leaderboard.columns.lastLiquidation'),
      selectOptionLabel: t('statsPage.liquidations.leaderboard.columns.lastLiquidation'),
      align: 'right',
      renderCell: row => formatLiquidationTime(row.lastLiquidationAt),
    },
  ];

  const cardColumns = columns
    .filter(column => column.key !== 'rank')
    .map(column =>
      column.key === 'liquidator'
        ? {
            ...column,
            renderCell: (row: LiquidatorLeaderboardRow, rowIndex: number) => (
              <div className="flex items-center gap-x-2">
                <span>#{rowIndex + 1}</span>
                {column.renderCell(row, rowIndex)}
              </div>
            ),
          }
        : column,
    );

  if (isLoading) {
    return (
      <Card className="p-4 sm:p-6 flex justify-center">
        <Spinner />
      </Card>
    );
  }

  if (isError || !data) {
    return <p className="text-secondary">{t('statsPage.liquidations.leaderboard.unavailable')}</p>;
  }

  return (
    <StatsTable
      title={t('statsPage.liquidations.leaderboard.title')}
      header={
        <p className="text-b1r text-secondary">
          {t('statsPage.liquidations.leaderboard.rankedBy')}
        </p>
      }
      columns={columns}
      cardColumns={cardColumns}
      data={data}
      rowKeyExtractor={row => row.liquidatorAddress}
      placeholder={
        <p className="px-4 pb-4 text-secondary">{t('statsPage.liquidations.leaderboard.noData')}</p>
      }
    />
  );
};
