import { useIsSmDown } from 'hooks/responsive';
import { splitMarketLabel } from '../splitMarketLabel';

export interface MarketLabelAxisTickProps {
  x?: number;
  y?: number;
  fill?: string;
  payload?: { value: string };
}

export const MarketLabelAxisTick: React.FC<MarketLabelAxisTickProps> = ({
  x,
  y,
  fill,
  payload,
}) => {
  const isSmDown = useIsSmDown();
  const [tokenLabel, poolLabel] = splitMarketLabel({
    label: payload?.value ?? '',
    isWrapped: isSmDown,
  });

  return (
    <text x={x} y={y} fill={fill} textAnchor="end" className="text-xs">
      {poolLabel ? (
        <>
          <tspan x={x} dy="-0.25em">
            {tokenLabel}
          </tspan>
          <tspan x={x} dy="1.2em">
            {poolLabel}
          </tspan>
        </>
      ) : (
        <tspan x={x} dy="0.355em">
          {tokenLabel}
        </tspan>
      )}
    </text>
  );
};
