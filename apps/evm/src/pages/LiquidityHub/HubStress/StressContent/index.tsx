import { Cell } from 'components';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import { StressCurveChart } from '../StressCurveChart';
import { StressLegend } from '../StressLegend';
import { StressTable } from '../StressTable';
import { sumStressAtDrawdown } from '../sumStressAtDrawdown';
import type { StressRow } from '../types';

export interface StressContentProps {
  rows: StressRow[];
  drawdownPercentage: number;
}

export const StressContent: React.FC<StressContentProps> = ({ rows, drawdownPercentage }) => {
  const { t } = useTranslation();
  const coveredRows = rows.filter(row => row.points);
  const totals = sumStressAtDrawdown({ rows, drawdownPercentage });

  return (
    <div className="w-full flex flex-col gap-6">
      {coveredRows.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
            <Cell
              className="min-w-0 whitespace-normal"
              label={t('liquidityHub.stress.totalStressedEligibleDebt')}
              value={formatCentsToReadableValue({ value: totals.stressedEligibleDebtUsdCents })}
            />
            <Cell
              className="min-w-0 whitespace-normal"
              label={t('liquidityHub.stress.totalStressedBadDebt')}
              value={formatCentsToReadableValue({ value: totals.stressedBadDebtUsdCents })}
            />
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-b1s">{t('liquidityHub.stress.chartTitle')}</h3>
            <StressLegend rows={coveredRows} />
            <div className="w-full h-72">
              <StressCurveChart
                coveredRows={coveredRows}
                markerDrawdownPercentage={drawdownPercentage}
              />
            </div>
          </div>
        </>
      )}

      <StressTable rows={rows} drawdownPercentage={drawdownPercentage} />
    </div>
  );
};
