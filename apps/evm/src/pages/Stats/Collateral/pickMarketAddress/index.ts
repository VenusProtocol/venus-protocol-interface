import { areAddressesEqual } from 'utilities';

export interface PickMarketAddressInput {
  marketAddresses: string[];
  selectedMarketAddress?: string;
}

// A refetch can drop the selected market from the list
export const pickMarketAddress = ({
  marketAddresses,
  selectedMarketAddress,
}: PickMarketAddressInput): string | undefined =>
  marketAddresses.find(
    marketAddress =>
      selectedMarketAddress !== undefined &&
      areAddressesEqual(marketAddress, selectedMarketAddress),
  ) ?? marketAddresses[0];
