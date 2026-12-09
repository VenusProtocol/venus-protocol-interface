import { cn } from '@venusprotocol/ui';

import { useTranslation } from 'libs/translations';
import type { Tx } from 'types';
import { generateExplorerUrl, getTransactionName } from 'utilities';
import { Delimiter } from '../../Delimiter';
import { Icon } from '../../Icon';
import { Events } from './Events';
import { getTransactionIcon } from './getTransactionIcon';

export interface TransactionRowProps {
  transaction: Tx;
  className?: string;
}

export const TransactionRow: React.FC<TransactionRowProps> = ({ transaction, className }) => {
  const { chainId, txType, hash, blockTimestamp } = transaction;
  const { t } = useTranslation();

  const transactionTitle = getTransactionName({
    type: transaction.txType,
    t,
    isSpoke: 'isSpoke' in transaction && transaction.isSpoke,
    isSpokeLoanMarket: 'isSpokeLoanMarket' in transaction && transaction.isSpokeLoanMarket,
  });

  return (
    <a
      className={cn(
        'flex flex-col px-3 py-3 border border-card bg-card rounded-xl w-full items-center justify-evenly group hover:bg-row-hover @3xl:border-0 @3xl:bg-transparent @3xl:flex-row @3xl:px-6 @3xl:py-0 @3xl:h-15 @3xl:rounded-none',
        className,
      )}
      href={generateExplorerUrl({
        hash,
        urlType: 'tx',
        chainId,
      })}
      onClick={e => e.stopPropagation()}
      target="_blank"
      rel="noreferrer"
    >
      <div className="flex flex-col w-full @3xl:flex-row @3xl:gap-x-4">
        <div className="flex w-full @3xl:w-70 items-center">
          <div className="p-1.5 @3xl:p-2 mr-2 @3xl:mr-3 flex items-center justify-center bg-neutral rounded-full">
            <Icon className="h-3 w-3 @3xl:h-4 @3xl:w-4" name={getTransactionIcon(txType)} />
          </div>

          <div className="flex flex-row w-full @3xl:w-auto items-center @3xl:items-start justify-between @3xl:flex-col">
            <span className="text-sm">{transactionTitle}</span>

            <span className="text-secondary text-xs">
              {t('account.transactions.date.time', {
                date: new Date(blockTimestamp),
              })}
            </span>
          </div>
        </div>

        <Delimiter className="-mx-3 my-3 border-subtle @3xl:hidden" />

        <Events transaction={transaction} />
      </div>
    </a>
  );
};
