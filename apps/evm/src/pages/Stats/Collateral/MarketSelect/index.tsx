import { Select } from 'components';
import { useRenderMarketToken } from '../../MarketToken';

export interface MarketSelectProps {
  label: string;
  marketAddresses: string[];
  value: string;
  onChange: (marketAddress: string) => void;
}

export const MarketSelect: React.FC<MarketSelectProps> = ({
  label,
  marketAddresses,
  value,
  onChange,
}) => {
  const renderMarketToken = useRenderMarketToken();
  const options = marketAddresses.map(marketAddress => ({
    value: marketAddress,
    label: renderMarketToken(marketAddress),
  }));

  return (
    <Select
      label={label}
      value={value}
      options={options}
      onChange={newValue => onChange(String(newValue))}
      size="small"
      className="sm:w-64"
      dropdownClassName="overflow-y-auto max-h-70 scrollbar-thin scrollbar-track-cards scrollbar-thumb-grey"
    />
  );
};
