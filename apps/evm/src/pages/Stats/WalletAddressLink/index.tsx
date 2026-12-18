import { Username } from 'components';
import { Link } from 'containers/Link';
import type { Address } from 'viem';
import { DEBANK_PROFILE_URL } from './constants';

export interface WalletAddressLinkProps {
  address: Address;
}

export const WalletAddressLink: React.FC<WalletAddressLinkProps> = ({ address }) => (
  <Username address={address} className="text-b1r">
    {({ innerContent }) => (
      <Link href={`${DEBANK_PROFILE_URL}/${address}`} rel="noopener noreferrer">
        {innerContent}
      </Link>
    )}
  </Username>
);
