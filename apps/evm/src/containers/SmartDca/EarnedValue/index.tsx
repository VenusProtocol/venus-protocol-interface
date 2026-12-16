import { cn } from '@venusprotocol/ui';
import type BigNumber from 'bignumber.js';

import { TokenIcon, Tooltip } from 'components';
import { useTranslation } from 'libs/translations';
import type { Token } from 'types';
import { formatSmartDcaCents, formatSmartDcaTokens, getSmartDcaSignClassName } from 'utilities';

export interface EarnedValueRow {
  token: Token;
  isStable?: boolean;
  tokens?: BigNumber;
  cents?: BigNumber;
}

export interface EarnedValueProps {
  totalCents?: BigNumber;
  rows: EarnedValueRow[];
  shortenFrom?: number;
  className?: string;
}

export const EarnedValue: React.FC<EarnedValueProps> = ({
  totalCents,
  rows,
  shortenFrom,
  className,
}) => {
  const { t } = useTranslation();

  const content = (
    <div className="flex w-60 flex-col gap-1.5 text-sm">
      {rows.map(row => (
        <span key={row.token.address} className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-primary">
            <TokenIcon token={row.token} className="size-3.5" />
            {formatSmartDcaTokens({
              value: row.tokens,
              token: row.token,
              isStable: row.isStable,
              sign: true,
            })}
          </span>

          <span className="text-secondary">{formatSmartDcaCents({ value: row.cents })}</span>
        </span>
      ))}

      <span className="flex justify-between gap-3 border-t border-default pt-1.5">
        <span className="text-secondary">{t('smartDca.earned.total')}</span>
        <span className={cn('font-semibold', getSmartDcaSignClassName(totalCents))}>
          {formatSmartDcaCents({ value: totalCents, sign: true })}
        </span>
      </span>
    </div>
  );

  return (
    <Tooltip className={cn('w-fit', className)} content={content}>
      <button
        type="button"
        className={cn(
          'cursor-help border-0 bg-transparent p-0 whitespace-nowrap font-semibold underline decoration-dotted underline-offset-4',
          getSmartDcaSignClassName(totalCents),
        )}
      >
        {formatSmartDcaCents({
          value: totalCents,
          sign: true,
          shorten: shortenFrom !== undefined,
          shortenFrom,
        })}
      </button>
    </Tooltip>
  );
};
