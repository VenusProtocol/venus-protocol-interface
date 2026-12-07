import { useIsSmDown } from 'hooks/responsive';

// "TOKEN (Pool name)" gives the token and the pool name
const POOL_LABEL_PATTERN = /^(.+?) (\(.+\))$/;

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
  const label = payload?.value ?? '';
  // On a phone the pool name goes on a second line, so the label is never cut
  const poolLabelMatch = isSmDown ? POOL_LABEL_PATTERN.exec(label) : null;

  return (
    <text x={x} y={y} fill={fill} textAnchor="end" className="text-xs">
      {poolLabelMatch ? (
        <>
          <tspan x={x} dy="-0.25em">
            {poolLabelMatch[1]}
          </tspan>
          <tspan x={x} dy="1.2em">
            {poolLabelMatch[2]}
          </tspan>
        </>
      ) : (
        <tspan x={x} dy="0.355em">
          {label}
        </tspan>
      )}
    </text>
  );
};
