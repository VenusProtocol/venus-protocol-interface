import { Table, type TableColumn } from 'components';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import type { StressRow } from '../types';

export interface StressTableProps {
  rows: StressRow[];
  drawdownPercentage: number;
}

export const StressTable: React.FC<StressTableProps> = ({ rows, drawdownPercentage }) => {
  const { t } = useTranslation();

  const notCovered = <span className="text-secondary">{t('liquidityHub.stress.notCovered')}</span>;

  const columns: TableColumn<StressRow>[] = [
    {
      key: 'resource',
      label: t('liquidityHub.stress.columns.resource'),
      selectOptionLabel: t('liquidityHub.stress.columns.resource'),
      renderCell: row => (
        <div className="flex flex-col">
          <span className="text-b1s">{row.resourceName}</span>
          {row.yieldGroupNameTranslationKey && (
            <span className="text-b2r text-secondary">{t(row.yieldGroupNameTranslationKey)}</span>
          )}
        </div>
      ),
    },
    {
      key: 'stressedEligibleDebt',
      label: t('liquidityHub.stress.columns.stressedEligibleDebt'),
      selectOptionLabel: t('liquidityHub.stress.columns.stressedEligibleDebt'),
      align: 'right',
      renderCell: row =>
        row.points
          ? formatCentsToReadableValue({
              value: row.points[drawdownPercentage]?.stressedEligibleDebtUsdCents ?? '0',
            })
          : notCovered,
    },
    {
      key: 'stressedBadDebt',
      label: t('liquidityHub.stress.columns.stressedBadDebt'),
      selectOptionLabel: t('liquidityHub.stress.columns.stressedBadDebt'),
      align: 'right',
      renderCell: row =>
        row.points
          ? formatCentsToReadableValue({
              value: row.points[drawdownPercentage]?.stressedBadDebtUsdCents ?? '0',
            })
          : notCovered,
    },
  ];

  return <Table columns={columns} data={rows} rowKeyExtractor={row => row.id} tableLayout="auto" />;
};
