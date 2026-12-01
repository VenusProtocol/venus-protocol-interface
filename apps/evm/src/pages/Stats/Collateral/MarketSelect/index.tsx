import { Select } from 'components';
import { MarketToken } from '../../MarketToken';
import { useGetTokenByMarketAddress } from '../../useGetTokenByMarketAddress';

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
  const getTokenByMarketAddress = useGetTokenByMarketAddress();

  const options = marketAddresses.map(marketAddress => ({
    value: marketAddress,
    label: (
      <MarketToken marketAddress={marketAddress} token={getTokenByMarketAddress(marketAddress)} />
    ),
  }));

  return (
    <Select
      label={label}
      value={value}
      options={options}
      onChange={newValue => onChange(String(newValue))}
      className="sm:w-64"
      dropdownClassName="overflow-y-auto max-h-70 scrollbar-thin scrollbar-track-cards scrollbar-thumb-grey"
    />
  );
};
