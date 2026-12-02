import { TokenIconWithSymbol } from 'components';
import type { Token } from 'types';

export interface MarketTokenProps {
  marketAddress: string;
  token?: Token;
}

export const MarketToken: React.FC<MarketTokenProps> = ({ marketAddress, token }) => {
  if (!token) {
    return <span className="break-all">{marketAddress}</span>;
  }

  return <TokenIconWithSymbol token={token} />;
};
