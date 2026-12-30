import { useMemo } from 'react';

import { type ApiRiskDashboardScenario, useGetRiskDashboardPoolDrawdownCurve } from 'clients/api';
import type { TableColumn } from 'components';
import { useTranslation } from 'libs/translations';
import { PaginatedStatsTable } from '../../../PaginatedStatsTable';
import { compareNullable } from '../../../compareNullable';
import { convertNullableCentsToNumber } from '../../../convertNullableCentsToNumber';
import { formatNullableCount, formatNullableUsdCents } from '../../../formatNullableFigure';
import { POOL_DRAWDOWN_PAGE_PARAM_KEY } from '../../constants';
import {
  type DrawdownFigures,
  type RiskDefinition,
  getDrawdownFigures,
} from '../../getDrawdownFigures';
import { useGetPoolLabel } from '../../useGetPoolLabel';

interface PoolDrawdownRow {
  key: string;
  poolLabel: string;
  figures: DrawdownFigures;
}

type CentsField = 'collateralAtRiskUsdCents' | 'eligibleDebtUsdCents' | 'badDebtUsdCents';
type CountField = 'eligibleWalletCount' | 'atRiskWalletCount';

export interface PoolDrawdownTableProps {
  scenario: ApiRiskDashboardScenario;
  drawdownPercentage: number;
  definition: RiskDefinition;
}

export const PoolDrawdownTable: React.FC<PoolDrawdownTableProps> = ({
  scenario,
  drawdownPercentage,
  definition,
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
                figures: getDrawdownFigures(point, definition),
              },
            ]
          : [];
      }),
    [data, drawdownPercentage, definition, getPoolLabel],
  );

  const makeCountColumn = (field: CountField, label: string): TableColumn<PoolDrawdownRow> => ({
    key: field,
    label,
    selectOptionLabel: label,
    align: 'right',
    renderCell: row => formatNullableCount(row.figures[field]),
    sortRows: (a, b, direction) => compareNullable(a.figures[field], b.figures[field], direction),
  });

  const makeCentsColumn = (field: CentsField, label: string): TableColumn<PoolDrawdownRow> => ({
    key: field,
    label,
    selectOptionLabel: label,
    align: 'right',
    renderCell: row => formatNullableUsdCents(row.figures[field]),
    sortRows: (a, b, direction) =>
      compareNullable(
        convertNullableCentsToNumber(a.figures[field]),
        convertNullableCentsToNumber(b.figures[field]),
        direction,
      ),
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
      renderCell: row => <p>{row.poolLabel}</p>,
      sortRows: (a, b, direction) =>
        direction === 'asc'
          ? a.poolLabel.localeCompare(b.poolLabel)
          : b.poolLabel.localeCompare(a.poolLabel),
    },
    makeCountColumn('eligibleWalletCount', t('statsPage.risk.calculator.eligibleWallets')),
    makeCountColumn('atRiskWalletCount', t('statsPage.risk.calculator.atRiskWallets')),
    collateralAtRiskColumn,
    makeCentsColumn('eligibleDebtUsdCents', t('statsPage.risk.poolDrawdown.columns.eligibleDebt')),
    makeCentsColumn(
      'badDebtUsdCents',
      definition === 'calibrated'
        ? t('statsPage.risk.calculator.badDebt')
        : t('statsPage.risk.calculator.estimatedBadDebt'),
    ),
  ];

  let placeholder: string | undefined;
  if (isError) {
    placeholder = t('statsPage.risk.poolDrawdown.unavailable');
  } else if (!isLoading && rows.length === 0) {
    placeholder = t('statsPage.risk.noData');
  }

  return (
    <PaginatedStatsTable
      columns={columns}
      data={rows}
      isFetching={isLoading}
      rowKeyExtractor={row => `pool-drawdown-table-row-${row.key}`}
      initialOrder={{ orderBy: collateralAtRiskColumn, orderDirection: 'desc' }}
      placeholder={placeholder}
      pageParamKey={POOL_DRAWDOWN_PAGE_PARAM_KEY}
    />
  );
};
