import { LINE_COLORS } from '../StressCurveChart/constants';
import type { StressRow } from '../types';

export interface StressLegendProps {
  rows: StressRow[];
}

export const StressLegend: React.FC<StressLegendProps> = ({ rows }) => (
  <div className="flex flex-wrap gap-x-4 gap-y-2">
    {rows.map((row, index) => {
      const bgColor = LINE_COLORS[index % LINE_COLORS.length];

      return (
        <div key={row.id} className="flex items-center gap-2">
          <span
            className="inline-block w-2 h-2 rounded-full"
            style={{ backgroundColor: `${bgColor}` }}
          />
          <span className="text-b2r text-secondary">{row.resourceName}</span>
        </div>
      );
    })}
  </div>
);
