import { cn } from '@venusprotocol/ui';

import { TokenIcon } from 'components/TokenIcon';
import type { Token } from 'types';

export interface EventProps {
  title: string | React.ReactNode;
  description: string;
  token?: Token;
  isTitleWrapped?: boolean;
  className?: string;
}

export const Event: React.FC<EventProps> = ({
  token,
  title,
  description,
  isTitleWrapped = false,
  className,
}) => (
  <div className={cn('flex w-full items-center gap-x-2', className)}>
    {token && <TokenIcon className="shrink-0" token={token} />}

    <div className="flex flex-col grow min-w-0">
      <span className={cn('text-sm', isTitleWrapped ? 'break-words' : 'truncate')}>{title}</span>

      <span className="text-secondary text-xs truncate">{description}</span>
    </div>
  </div>
);
