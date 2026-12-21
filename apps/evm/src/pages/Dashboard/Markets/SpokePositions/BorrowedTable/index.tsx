import {
  Apy,
  LayeredValues,
  ProgressBar,
  ProtectionModeIndicator,
  Table,
  type TableColumn,
  TokenIconWithSymbol,
} from 'components';
import { HidableUserBalance } from 'containers/HidableUserBalance';
import { useTranslation } from 'libs/translations';
import type { SpokeAsset, SpokePool } from 'types';
import {
  compareBigNumbers,
  formatCentsToReadableValue,
  formatPercentageToReadableValue,
  formatTokensToReadableValue,
  getCombinedDistributionApys,
} from 'utilities';

export interface BorrowedTableProps {
  title?: React.ReactNode;
  placeholder?: React.ReactNode;
  spokePool: SpokePool;
  loanAssets: SpokeAsset[];
  onRowClick: (asset: SpokeAsset) => void;
}

export const BorrowedTable: React.FC<BorrowedTableProps> = ({
  title,
  placeholder,
  spokePool,
  loanAssets,
  onRowClick,
}) => {
  const { t } = useTranslation();

  const borrowLimitCents = spokePool.userBorrowLimitCents;

  const getLimitSharePercentage = (asset: SpokeAsset) =>
    borrowLimitCents?.isGreaterThan(0)
      ? asset.userBorrowBalanceCents.dividedBy(borrowLimitCents).multipliedBy(100).toNumber()
      : 0;

  const columns: TableColumn<SpokeAsset>[] = [
    {
      key: 'asset',
      label: t('account.spoke.borrowed.columns.asset'),
      selectOptionLabel: t('account.spoke.borrowed.columns.asset'),
      renderCell: asset => (
        <div className="flex items-center gap-x-2">
          <TokenIconWithSymbol
            token={asset.vToken.underlyingToken}
            size="xl"
            symbolClassName="font-normal group-hover:font-semibold"
          />

          {asset.isProtectionModeEnabled && (
            <ProtectionModeIndicator
              variant="icon"
              tooltipType="borrow"
              tokenName={asset.vToken.underlyingToken.symbol}
              userBorrowBalanceCents={asset.userBorrowBalanceProtectedCents}
            />
          )}
        </div>
      ),
    },
    {
      key: 'apy',
      label: t('account.spoke.borrowed.columns.apy'),
      selectOptionLabel: t('account.spoke.borrowed.columns.apy'),
      align: 'right',
      sortRows: (rowA, rowB, direction) =>
        compareBigNumbers(
          getCombinedDistributionApys({ asset: rowA }).totalBorrowApyPercentage,
          getCombinedDistributionApys({ asset: rowB }).totalBorrowApyPercentage,
          direction,
        ),
      renderCell: asset => (
        <Apy
          type="borrow"
          token={asset.vToken.underlyingToken}
          baseApyPercentage={asset.borrowApyPercentage}
          tokenDistributions={asset.borrowTokenDistributions}
          userBalanceTokens={asset.userBorrowBalanceTokens}
        />
      ),
    },
    {
      key: 'balance',
      label: t('account.spoke.borrowed.columns.balance'),
      selectOptionLabel: t('account.spoke.borrowed.columns.balance'),
      align: 'right',
      sortRows: (rowA, rowB, direction) =>
        compareBigNumbers(rowA.userBorrowBalanceCents, rowB.userBorrowBalanceCents, direction),
      renderCell: asset => (
        <HidableUserBalance>
          <LayeredValues
            topValue={formatTokensToReadableValue({
              value: asset.userBorrowBalanceTokens,
              token: asset.vToken.underlyingToken,
              addSymbol: false,
            })}
            bottomValue={formatCentsToReadableValue({ value: asset.userBorrowBalanceCents })}
          />
        </HidableUserBalance>
      ),
    },
    {
      key: 'limitShare',
      label: t('account.spoke.borrowed.columns.limitShare'),
      selectOptionLabel: t('account.spoke.borrowed.columns.limitShare'),
      align: 'right',
      sortRows: (rowA, rowB, direction) =>
        compareBigNumbers(rowA.userBorrowBalanceCents, rowB.userBorrowBalanceCents, direction),
      renderCell: asset => (
        <HidableUserBalance>
          <div className="flex items-center justify-end gap-x-2">
            <ProgressBar
              min={0}
              max={100}
              progressBars={[{ value: getLimitSharePercentage(asset) }]}
              className="w-16"
            />

            <span className="text-b1r">
              {formatPercentageToReadableValue(getLimitSharePercentage(asset))}
            </span>
          </div>
        </HidableUserBalance>
      ),
    },
  ];

  return (
    <Table
      className="pt-4"
      title={title}
      placeholder={placeholder}
      data={loanAssets}
      columns={columns}
      rowKeyExtractor={asset => asset.vToken.address}
      rowOnClick={(_event, asset) => onRowClick(asset)}
      columnWidths={['24%', '32%', '20%', '24%']}
      tableHeaderClassName="border-subtle"
      tableRowClassName="h-15 hover:bg-table-row-hover"
      breakpoint="md"
      hideCardDelimiter
    />
  );
};
