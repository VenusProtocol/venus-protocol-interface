import { cn } from '@venusprotocol/ui';

import { TokenIcon } from 'components';
import type { Token } from 'types';

export interface StableIconsProps {
  tokens: Token[];
  className?: string;
}

export const StableIcons: React.FC<StableIconsProps> = ({ tokens, className }) => (
  <span
    className={cn('inline-flex items-center', className)}
    title={tokens.map(token => token.symbol).join(' + ')}
  >
    {tokens.map((token, index) => (
      <TokenIcon
        key={token.address}
        token={token}
        className={cn('size-3.5 rounded-full', index > 0 && '-ml-1')}
      />
    ))}
  </span>
);
