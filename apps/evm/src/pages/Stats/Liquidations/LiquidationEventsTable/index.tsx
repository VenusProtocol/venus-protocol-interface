import { type LiquidationEvent, useGetLiquidationEvents } from 'clients/api';
import { Pagination, Spinner, Table, type TableColumn, TokenIconWithSymbol } from 'components';
import { ChainExplorerLink } from 'containers/ChainExplorerLink';
import { useTranslation } from 'libs/translations';
import { useChainId } from 'libs/wallet';
import { useRef } from 'react';
import { formatCentsToReadableValue, truncateAddress } from 'utilities';
import { WalletAddressLink } from '../../WalletAddressLink';
import { useGetTokenByMarketAddress } from '../../useGetTokenByMarketAddress';
import { formatEventTime } from '../formatEventTime';
import { EVENTS_PER_PAGE, LIQUIDATION_EVENTS_PAGE_PARAM_KEY } from './constants';

export interface LiquidationEventsTableProps {
  currentPage: number;
  onPageChange: (pageIndex: number) => void;
  fromMs?: number;
}

export const LiquidationEventsTable: React.FC<LiquidationEventsTableProps> = ({
  currentPage,
  onPageChange,
  fromMs,
}) => {
  const { t } = useTranslation();
  const { chainId } = useChainId();
  const getTokenByMarketAddress = useGetTokenByMarketAddress();
  const containerRef = useRef<HTMLDivElement>(null);
  const { data, isLoading, isError } = useGetLiquidationEvents({
    page: currentPage + 1,
    limit: EVENTS_PER_PAGE,
    fromMs,
  });

  const renderMarketCell = (marketAddress: string) => {
    const token = getTokenByMarketAddress(marketAddress);
    return token ? <TokenIconWithSymbol token={token} /> : truncateAddress(marketAddress);
  };

  const columns: TableColumn<LiquidationEvent>[] = [
    {
      key: 'time',
      label: t('statsPage.liquidations.events.columns.time'),
      selectOptionLabel: t('statsPage.liquidations.events.columns.time'),
      renderCell: event => formatEventTime({ blockTimestamp: event.blockTimestamp, t }),
    },
    {
      key: 'borrower',
      label: t('statsPage.liquidations.events.columns.borrower'),
      selectOptionLabel: t('statsPage.liquidations.events.columns.borrower'),
      renderCell: event => <WalletAddressLink address={event.borrowerAddress} />,
    },
    {
      key: 'liquidator',
      label: t('statsPage.liquidations.events.columns.liquidator'),
      selectOptionLabel: t('statsPage.liquidations.events.columns.liquidator'),
      renderCell: event => <WalletAddressLink address={event.liquidatorAddress} />,
    },
    {
      key: 'debtAsset',
      label: t('statsPage.liquidations.events.columns.debtAsset'),
      selectOptionLabel: t('statsPage.liquidations.events.columns.debtAsset'),
      renderCell: event => renderMarketCell(event.debtMarketAddress),
    },
    {
      key: 'collateralAsset',
      label: t('statsPage.liquidations.events.columns.collateralAsset'),
      selectOptionLabel: t('statsPage.liquidations.events.columns.collateralAsset'),
      renderCell: event => renderMarketCell(event.collateralMarketAddress),
    },
    {
      key: 'debtRepaid',
      label: t('statsPage.liquidations.events.columns.debtRepaid'),
      selectOptionLabel: t('statsPage.liquidations.events.columns.debtRepaid'),
      align: 'right',
      renderCell: event =>
        formatCentsToReadableValue({ value: event.repayAmountUsdCents ?? undefined }),
    },
    {
      key: 'collateralSeized',
      label: t('statsPage.liquidations.events.columns.collateralSeized'),
      selectOptionLabel: t('statsPage.liquidations.events.columns.collateralSeized'),
      align: 'right',
      renderCell: event =>
        formatCentsToReadableValue({ value: event.collateralSeizedUsdCents ?? undefined }),
    },
    {
      key: 'transaction',
      label: t('statsPage.liquidations.events.columns.transaction'),
      selectOptionLabel: t('statsPage.liquidations.events.columns.transaction'),
      align: 'right',
      renderCell: event => (
        <ChainExplorerLink hash={event.txHash} text={event.txHash} urlType="tx" chainId={chainId} />
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="w-full min-h-32 flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (isError || !data) {
    return <p className="text-secondary">{t('statsPage.liquidations.events.unavailable')}</p>;
  }

  return (
    <div ref={containerRef} className="flex flex-col">
      <Table
        className="pt-4"
        title={t('statsPage.liquidations.events.title')}
        variant="primary"
        minWidth="1200px"
        tableLayout="auto"
        columns={columns}
        data={data.events}
        rowKeyExtractor={event => `${event.txHash}-${event.logIndex}`}
        placeholder={
          <p className="px-4 pb-4 text-secondary">{t('statsPage.liquidations.events.noData')}</p>
        }
      />

      <Pagination
        itemsCount={data.count}
        itemsPerPageCount={EVENTS_PER_PAGE}
        paramKey={LIQUIDATION_EVENTS_PAGE_PARAM_KEY}
        onChange={onPageChange}
        scrollToRef={containerRef}
      />
    </div>
  );
};
