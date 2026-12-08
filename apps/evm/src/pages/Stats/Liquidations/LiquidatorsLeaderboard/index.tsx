import { type LiquidatorLeaderboardRow, useGetLiquidatorsLeaderboard } from 'clients/api';
import { Card, Spinner, Table, type TableColumn, Username } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import { formatInteger } from '../../formatInteger';
import { formatEventTime } from '../formatEventTime';

const LEADERBOARD_SIZE = 10;

const formatLiquidationTime = (liquidationAt?: string | null) =>
  liquidationAt ? formatEventTime(liquidationAt) : PLACEHOLDER_KEY;

export interface LiquidatorsLeaderboardProps {
  fromMs?: number;
}

export const LiquidatorsLeaderboard: React.FC<LiquidatorsLeaderboardProps> = ({ fromMs }) => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetLiquidatorsLeaderboard({
    limit: LEADERBOARD_SIZE,
    fromMs,
  });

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
      renderCell: row => (
        <Username address={row.liquidatorAddress} className="text-b1r text-primary" />
      ),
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
    <Table
      className="pt-4"
      title={t('statsPage.liquidations.leaderboard.title')}
      variant="primary"
      columns={columns}
      data={data}
      rowKeyExtractor={row => row.liquidatorAddress}
      placeholder={
        <p className="px-4 pb-4 text-secondary">{t('statsPage.liquidations.leaderboard.noData')}</p>
      }
    />
  );
};
