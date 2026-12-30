import { Spinner } from '@venusprotocol/ui';
import { isToday, isYesterday } from 'date-fns';
import { useMemo } from 'react';

import type { GetAccountTransactionHistoryOutput } from 'clients/api';
import { useTranslation } from 'libs/translations';
import { Card } from '../Card';
import { ErrorState } from '../ErrorState';
import { TransactionRow } from './TransactionRow';

export interface TransactionsListProps {
  transactions: GetAccountTransactionHistoryOutput['transactions'];
  isLoading?: boolean;
  error?: unknown;
  refetch?: () => void;
}

export const TransactionsList: React.FC<TransactionsListProps> = ({
  transactions,
  isLoading = false,
  error,
  refetch,
}) => {
  const { t } = useTranslation();

  const transactionsGroupedByDate = useMemo(
    () =>
      transactions.reduce<Record<string, GetAccountTransactionHistoryOutput['transactions']>>(
        (acc, txData) => {
          const isTodayGroup = isToday(txData.blockTimestamp);
          const isYesterdayGroup = isYesterday(txData.blockTimestamp);

          let dayGroup = t('account.transactions.date.full', {
            date: new Date(txData.blockTimestamp),
          });

          if (isTodayGroup) {
            dayGroup = t('account.transactions.today');
          } else if (isYesterdayGroup) {
            dayGroup = t('account.transactions.yesterday');
          }

          if (!acc[dayGroup]) {
            acc[dayGroup] = [];
          }

          acc[dayGroup].push(txData);

          return acc;
        },
        {},
      ),
    [transactions, t],
  );

  if (isLoading) {
    return <Spinner />;
  }

  if (transactions.length === 0 && error) {
    return (
      <Card className="flex min-h-60.5 flex-col items-center justify-center p-3">
        <ErrorState
          message={t('account.transactions.errorState.failedToFetchMessage')}
          button={refetch && { label: t('errorState.buttonLabel'), onClick: refetch }}
        />
      </Card>
    );
  }

  if (transactions.length === 0) {
    return (
      <Card className="flex min-h-60.5 flex-col items-center justify-center gap-3 p-3 text-center">
        <h2 className="text-b1r">{t('account.transactions.placeholder.title')}</h2>

        <p className="text-b1r text-secondary">
          {t('account.transactions.placeholder.description')}
        </p>
      </Card>
    );
  }

  return (
    <div className="w-full @container/transactionList">
      <ul className="flex flex-col items-center justify-evenly space-y-6 @3xl:border @3xl:border-card @3xl:bg-card @3xl:py-4 @3xl:rounded-xl @3xl:space-y-4 lg:py-6">
        {Object.entries(transactionsGroupedByDate).map(([day, dayTransactions]) => (
          <li key={day} className="flex flex-col w-full space-y-3 @3xl:space-y-0">
            <span className="text-base font-semibold @3xl:px-6 @3xl:mb-2">{day}</span>

            {dayTransactions.map((transaction, index) => (
              <TransactionRow
                key={`${transaction.hash}-${transaction.blockNumber}-${index}`}
                transaction={transaction}
              />
            ))}
          </li>
        ))}
      </ul>
    </div>
  );
};
