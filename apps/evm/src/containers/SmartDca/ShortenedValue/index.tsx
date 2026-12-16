import { Tooltip } from 'components';

export interface ShortenedValueProps {
  value: string;
  fullValue: string;
}

export const ShortenedValue: React.FC<ShortenedValueProps> = ({ value, fullValue }) =>
  value === fullValue ? (
    value
  ) : (
    <Tooltip className="w-fit" content={fullValue}>
      <span className="cursor-help underline decoration-dotted underline-offset-4">{value}</span>
    </Tooltip>
  );
