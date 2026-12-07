import { useMemo } from 'react';

import {
  type ApiRiskDashboardDrawdownPoint,
  type ApiRiskDashboardScenario,
  useGetRiskDashboardPoolDrawdownCurve,
} from 'clients/api';
import { Table, type TableColumn } from 'components';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import { compareNullable } from '../../../compareNullable';
import { formatInteger } from '../../../formatInteger';
import { useGetPoolLabel } from '../../useGetPoolLabel';

interface PoolDrawdownRow {
  key: string;
  poolLabel: string;
  point: ApiRiskDashboardDrawdownPoint;
}

type CentsField = 'collateralAtRiskUsdCents' | 'eligibleDebtUsdCents' | 'estimatedBadDebtUsdCents';
type CountField = 'eligibleWalletCount' | 'atRiskWalletCount';

export interface PoolDrawdownTableProps {
  scenario: ApiRiskDashboardScenario;
  drawdownPercentage: number;
}

export const PoolDrawdownTable: React.FC<PoolDrawdownTableProps> = ({
  scenario,
  drawdownPercentage,
}) => {
  const { t } = useTranslation();
  const getPoolLabel = useGetPoolLabel();
  const { data, isLoading, isError } = useGetRiskDashboardPoolDrawdownCurve({ scenario });

  const rows = useMemo<PoolDrawdownRow[]>(
    () =>
      (data?.pools ?? []).flatMap(pool => {
        // points[N] is the point at N% drawdown
        const point = pool.points[drawdownPercentage];
        return point
          ? [
              {
                key: `${pool.comptrollerAddress}-${pool.emodePoolId}`,
                poolLabel: getPoolLabel(pool.comptrollerAddress, pool.emodePoolId),
                point,
              },
            ]
          : [];
      }),
    [data, drawdownPercentage, getPoolLabel],
  );

  const makeCountColumn = (field: CountField, label: string): TableColumn<PoolDrawdownRow> => ({
    key: field,
    label,
    selectOptionLabel: label,
    align: 'right',
    renderCell: row => formatInteger(String(row.point[field])),
    sortRows: (a, b, direction) => compareNullable(a.point[field], b.point[field], direction),
  });

  const makeCentsColumn = (field: CentsField, label: string): TableColumn<PoolDrawdownRow> => ({
    key: field,
    label,
    selectOptionLabel: label,
    align: 'right',
    renderCell: row => formatCentsToReadableValue({ value: row.point[field] }),
    sortRows: (a, b, direction) =>
      compareNullable(Number(a.point[field]), Number(b.point[field]), direction),
  });

  const collateralAtRiskColumn = makeCentsColumn(
    'collateralAtRiskUsdCents',
    t('statsPage.risk.collateralAtRisk'),
  );

  const columns: TableColumn<PoolDrawdownRow>[] = [
    {
      key: 'pool',
      label: t('statsPage.risk.affectedWallets.columns.pool'),
      selectOptionLabel: t('statsPage.risk.affectedWallets.columns.pool'),
      renderCell: row => row.poolLabel,
      sortRows: (a, b, direction) =>
        direction === 'asc'
          ? a.poolLabel.localeCompare(b.poolLabel)
          : b.poolLabel.localeCompare(a.poolLabel),
    },
    makeCountColumn('eligibleWalletCount', t('statsPage.risk.calculator.eligibleWallets')),
    makeCountColumn('atRiskWalletCount', t('statsPage.risk.calculator.atRiskWallets')),
    collateralAtRiskColumn,
    makeCentsColumn('eligibleDebtUsdCents', t('statsPage.risk.poolDrawdown.columns.eligibleDebt')),
    makeCentsColumn('estimatedBadDebtUsdCents', t('statsPage.risk.calculator.estimatedBadDebt')),
  ];

  let placeholder: string | undefined;
  if (isError) {
    placeholder = t('statsPage.risk.poolDrawdown.unavailable');
  } else if (!isLoading && rows.length === 0) {
    placeholder = t('statsPage.risk.noData');
  }

  return (
    <Table
      variant="primary"
      minWidth="1000px"
      tableLayout="auto"
      columns={columns}
      data={rows}
      isFetching={isLoading}
      rowKeyExtractor={row => `pool-drawdown-table-row-${row.key}`}
      initialOrder={{ orderBy: collateralAtRiskColumn, orderDirection: 'desc' }}
      placeholder={placeholder}
    />
  );
};
