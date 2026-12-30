import { theme } from '@venusprotocol/ui';
import { formatPercentageToReadableValue } from 'utilities';

export interface ShareLabelProps {
  x?: number | string;
  y?: number | string;
  width?: number | string;
  height?: number | string;
  value?: number | string;
}

// Recharts wraps label text at spaces, which splits "< 0.01%"
export const ShareLabel: React.FC<ShareLabelProps> = ({ x, y, width, height, value }) => (
  <text
    x={Number(x) + Number(width) + 6}
    y={Number(y) + Number(height) / 2}
    dominantBaseline="middle"
    fill={theme.colors.grey}
    className="text-xs"
  >
    {formatPercentageToReadableValue(Number(value) * 100)}
  </text>
);
