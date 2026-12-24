import { cn } from '@venusprotocol/ui';
import { Username } from 'components';
import { Link } from 'containers/Link';
import type { Address } from 'viem';
import { DEBANK_PROFILE_URL } from './constants';

export interface WalletAddressLinkProps {
  address: Address;
  className?: string;
}

export const WalletAddressLink: React.FC<WalletAddressLinkProps> = ({ address, className }) => (
  <Username address={address} className={cn('text-b1r', className)}>
    {({ innerContent }) => (
      <Link href={`${DEBANK_PROFILE_URL}/${address}`} rel="noopener noreferrer">
        {innerContent}
      </Link>
    )}
  </Username>
);
