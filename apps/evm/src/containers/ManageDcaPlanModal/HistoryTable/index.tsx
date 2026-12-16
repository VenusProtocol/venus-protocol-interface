import { useRef } from 'react';

import { Pagination, Table, type TableColumn } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { ChainExplorerLink } from 'containers/ChainExplorerLink';
import { useSmartDcaPagination } from 'containers/SmartDca/useSmartDcaPagination';
import { useBreakpointUp } from 'hooks/responsive';
import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { useTranslation } from 'libs/translations';
import { useChainId } from 'libs/wallet';
import type { SmartDcaBuy, SmartDcaPlan } from 'types';
import { formatSmartDcaDate, formatSmartDcaTokens, generateExplorerUrl } from 'utilities';

export interface HistoryTableProps {
  plan: SmartDcaPlan;
}

const ITEMS_PER_PAGE = 4;
export const HISTORY_PAGE_PARAM_KEY = 'dcaHistoryPage';

export const HistoryTable: React.FC<HistoryTableProps> = ({ plan }) => {
  const historyRef = useRef<HTMLDivElement>(null);
  const { t, language } = useTranslation();
  const { chainId } = useChainId();
  const { address: smartDcaAddress } = useGetContractAddress({ name: 'SmartDca' });
  const { currentPage: pageIndex, setCurrentPage } = useSmartDcaPagination({
    paramKey: HISTORY_PAGE_PARAM_KEY,
  });
  const { stableToken, assetToken } = plan.pair;
  const isMdUp = useBreakpointUp('md');

  const doneBuys = plan.buys
    .filter(buy => buy.status === 'done')
    .sort((a, b) => b.date.getTime() - a.date.getTime());
  const pageBuys = doneBuys.slice(pageIndex * ITEMS_PER_PAGE, (pageIndex + 1) * ITEMS_PER_PAGE);

  const columns: TableColumn<SmartDcaBuy>[] = [
    {
      key: 'date',
      label: t('smartDca.history.date'),
      selectOptionLabel: t('smartDca.history.date'),
      renderCell: buy =>
        buy.txHash ? (
          <a
            href={generateExplorerUrl({ hash: buy.txHash, urlType: 'tx', chainId })}
            target="_blank"
            rel="noopener noreferrer"
            onClick={event => event.stopPropagation()}
            className="whitespace-nowrap text-sm text-primary hover:text-brand"
          >
            {formatSmartDcaDate(buy.date, 'fullDate', language.bcp47Tag)}
          </a>
        ) : (
          <span className="whitespace-nowrap">
            {formatSmartDcaDate(buy.date, 'fullDate', language.bcp47Tag)}
          </span>
        ),
    },
    {
      key: 'spent',
      label: t('smartDca.history.spent'),
      selectOptionLabel: t('smartDca.history.spent'),
      renderCell: buy => (
        <span className="whitespace-nowrap">
          {formatSmartDcaTokens({
            value: buy.spentTokens,
            token: stableToken,
            isStable: true,
          })}
        </span>
      ),
    },
    {
      key: 'fee',
      label: t('smartDca.history.fee'),
      selectOptionLabel: t('smartDca.history.fee'),
      renderCell: buy => (
        <span className="whitespace-nowrap">
          {formatSmartDcaTokens({
            value: buy.feeTokens,
            token: stableToken,
            isStable: true,
          })}
        </span>
      ),
    },
    {
      key: 'bought',
      label: t('smartDca.history.bought'),
      selectOptionLabel: t('smartDca.history.bought'),
      renderCell: buy => (
        <span className="whitespace-nowrap">
          {`+${formatSmartDcaTokens({ value: buy.boughtTokens, token: assetToken })}`}
        </span>
      ),
    },
    {
      key: 'price',
      label: t('smartDca.history.price'),
      selectOptionLabel: t('smartDca.history.price'),
      align: 'right',
      renderCell: buy => (
        <span className="whitespace-nowrap">
          {formatSmartDcaTokens({ value: buy.priceTokens, token: stableToken, isStable: true })}
        </span>
      ),
    },
  ];

  return (
    <div ref={historyRef} className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold">{t('smartDca.history.title')}</h3>

        {!!smartDcaAddress && (
          <ChainExplorerLink hash={smartDcaAddress} urlType="address" chainId={chainId} />
        )}
      </div>

      {doneBuys.length === 0 ? (
        <p className="py-3 text-sm text-secondary">
          {t('smartDca.history.empty', {
            date: plan.nextBuyDate
              ? formatSmartDcaDate(plan.nextBuyDate, 'shortDate', language.bcp47Tag)
              : PLACEHOLDER_KEY,
          })}
        </p>
      ) : (
        <>
          <Table
            columns={
              isMdUp
                ? columns
                : columns.filter(column => column.key !== 'spent' && column.key !== 'fee')
            }
            data={pageBuys}
            rowKeyExtractor={buy => `${buy.buyIndex}`}
            size="compact"
            breakpoint="sm"
            className="sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none sm:before:hidden [&_td]:px-3 [&_th]:px-3"
            tableLayout="auto"
            rowOnClick={(_event, buy) =>
              buy.txHash &&
              window.open(
                generateExplorerUrl({ hash: buy.txHash, urlType: 'tx', chainId }),
                '_blank',
                'noopener,noreferrer',
              )
            }
          />

          <Pagination
            itemsCount={doneBuys.length}
            itemsPerPageCount={ITEMS_PER_PAGE}
            paramKey={HISTORY_PAGE_PARAM_KEY}
            onChange={setCurrentPage}
            scrollToRef={historyRef}
          />
        </>
      )}
    </div>
  );
};
