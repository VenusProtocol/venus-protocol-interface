import { useRef } from 'react';

import { Pagination, type TableColumn } from 'components';
import { StatsTable } from '../../StatsTable';
import { RISK_WALLETS_PER_PAGE } from '../constants';
import type { RiskWallet } from '../useRiskWalletColumns';

export interface RiskWalletsTableProps<TWallet extends RiskWallet> {
  columns: TableColumn<TWallet>[];
  wallets: TWallet[];
  total: number;
  isLoading: boolean;
  isError: boolean;
  unavailableMessage: string;
  noDataMessage: string;
  pageParamKey: string;
  onPageChange: (page: number) => void;
}

export const RiskWalletsTable = <TWallet extends RiskWallet>({
  columns,
  wallets,
  total,
  isLoading,
  isError,
  unavailableMessage,
  noDataMessage,
  pageParamKey,
  onPageChange,
}: RiskWalletsTableProps<TWallet>) => {
  const containerRef = useRef<HTMLDivElement>(null);

  let placeholder: string | undefined;
  if (isError) {
    placeholder = unavailableMessage;
  } else if (!isLoading && wallets.length === 0) {
    placeholder = noDataMessage;
  }

  return (
    <div ref={containerRef} className="flex flex-col">
      <StatsTable
        columns={columns}
        data={wallets}
        isFetching={isLoading}
        rowKeyExtractor={wallet =>
          `${pageParamKey}-row-${wallet.address}-${wallet.comptrollerAddress}`
        }
        placeholder={placeholder}
      />

      <Pagination
        itemsCount={total}
        itemsPerPageCount={RISK_WALLETS_PER_PAGE}
        paramKey={pageParamKey}
        onChange={onPageChange}
        scrollToRef={containerRef}
        className="[&>*:last-child]:mr-0"
      />
    </div>
  );
};
