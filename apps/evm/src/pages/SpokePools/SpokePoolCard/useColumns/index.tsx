import { cn } from '@venusprotocol/ui';

import {
  Apy,
  InfoIcon,
  LayeredValues,
  ProgressBar,
  ProtectionModeIndicator,
  type TableColumn,
  TokenIconWithSymbol,
} from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { useTranslation } from 'libs/translations';
import type { SpokeAsset } from 'types';
import {
  compareBigNumbers,
  formatCentsToReadableValue,
  formatPercentageToReadableValue,
  formatTokensToReadableValue,
  getCombinedDistributionApys,
} from 'utilities';

export interface UseColumnsInput {
  kinkPercentages: Record<string, number>;
}

export const useColumns = ({ kinkPercentages }: UseColumnsInput) => {
  const { t, Trans } = useTranslation();

  const columns: TableColumn<SpokeAsset>[] = [
    {
      key: 'loanAsset',
      label: t('spokePools.table.columns.loanAsset'),
      selectOptionLabel: t('spokePools.table.columns.loanAsset'),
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
              tooltipType="list"
              tokenName={asset.vToken.underlyingToken.symbol}
            />
          )}

          {asset.isInactive && (
            <InfoIcon
              iconClassName="text-caution"
              iconName="attention"
              tooltip={t('marketTable.assetColumn.pausedAssetTooltip')}
            />
          )}
        </div>
      ),
    },
    {
      key: 'borrowed',
      label: t('spokePools.table.columns.borrowed'),
      selectOptionLabel: t('spokePools.table.columns.borrowed'),
      align: 'right',
      sortRows: (rowA, rowB, direction) =>
        compareBigNumbers(rowA.userBorrowBalanceCents, rowB.userBorrowBalanceCents, direction),
      renderCell: asset =>
        asset.userBorrowBalanceTokens.isGreaterThan(0) ? (
          <LayeredValues
            className={cn(asset.isInactive && 'text-secondary')}
            topValue={formatTokensToReadableValue({
              value: asset.userBorrowBalanceTokens,
              token: asset.vToken.underlyingToken,
              addSymbol: false,
            })}
            bottomValue={formatCentsToReadableValue({ value: asset.userBorrowBalanceCents })}
          />
        ) : (
          PLACEHOLDER_KEY
        ),
    },
    {
      key: 'borrowApy',
      label: (
        <Trans
          i18nKey="spokePools.table.columns.borrowApy.title"
          components={{
            InfoIcon: (
              <InfoIcon
                tooltip={t('spokePools.table.columns.borrowApy.tooltip')}
                className="align-sub ml-1"
              />
            ),
          }}
        />
      ),
      selectOptionLabel: t('spokePools.table.columns.borrowApy.selectOptionLabel'),
      align: 'right',
      sortRows: (rowA, rowB, direction) =>
        compareBigNumbers(
          getCombinedDistributionApys({ asset: rowA }).totalBorrowApyPercentage,
          getCombinedDistributionApys({ asset: rowB }).totalBorrowApyPercentage,
          direction,
        ),
      renderCell: asset => (
        <Apy
          className={cn('font-semibold', asset.isInactive && 'text-secondary')}
          type="borrow"
          token={asset.vToken.underlyingToken}
          baseApyPercentage={asset.borrowApyPercentage}
          tokenDistributions={asset.borrowTokenDistributions}
          userBalanceTokens={asset.userBorrowBalanceTokens}
        />
      ),
    },
    {
      key: 'liquidity',
      label: t('spokePools.table.columns.liquidity'),
      selectOptionLabel: t('spokePools.table.columns.liquidity'),
      align: 'right',
      sortRows: (rowA, rowB, direction) =>
        compareBigNumbers(rowA.liquidityCents, rowB.liquidityCents, direction),
      renderCell: asset => (
        <LayeredValues
          className={cn(asset.isInactive && 'text-secondary')}
          topValue={formatTokensToReadableValue({
            value: asset.cashTokens,
            token: asset.vToken.underlyingToken,
            addSymbol: false,
          })}
          bottomValue={formatCentsToReadableValue({ value: asset.liquidityCents })}
        />
      ),
    },
    {
      key: 'totalBorrow',
      label: t('spokePools.table.columns.totalBorrow'),
      selectOptionLabel: t('spokePools.table.columns.totalBorrow'),
      align: 'right',
      sortRows: (rowA, rowB, direction) =>
        compareBigNumbers(rowA.borrowBalanceCents, rowB.borrowBalanceCents, direction),
      renderCell: asset => (
        <LayeredValues
          className={cn(asset.isInactive && 'text-secondary')}
          topValue={formatTokensToReadableValue({
            value: asset.borrowBalanceTokens,
            token: asset.vToken.underlyingToken,
            addSymbol: false,
          })}
          bottomValue={formatCentsToReadableValue({ value: asset.borrowBalanceCents })}
        />
      ),
    },
    {
      key: 'utilizationRate',
      label: (
        <Trans
          i18nKey="spokePools.table.columns.utilizationRate.title"
          components={{
            InfoIcon: (
              <InfoIcon
                tooltip={t('spokePools.table.columns.utilizationRate.tooltip')}
                className="align-sub ml-1"
              />
            ),
          }}
        />
      ),
      selectOptionLabel: t('spokePools.table.columns.utilizationRate.selectOptionLabel'),
      align: 'right',
      renderCell: asset => {
        if (asset.utilizationRatePercentage === undefined) {
          return PLACEHOLDER_KEY;
        }

        const kinkPercentage = kinkPercentages[asset.vToken.address.toLowerCase()];

        return (
          <div className="space-y-1">
            <p className={cn('text-b1r', asset.isInactive && 'text-secondary')}>
              {formatPercentageToReadableValue(asset.utilizationRatePercentage)}
            </p>

            <ProgressBar
              min={0}
              max={100}
              progressBars={[
                {
                  value: asset.utilizationRatePercentage,
                  className:
                    kinkPercentage !== undefined &&
                    asset.utilizationRatePercentage >= kinkPercentage
                      ? 'bg-warning'
                      : undefined,
                },
              ]}
              marks={
                kinkPercentage !== undefined && kinkPercentage < 100
                  ? [{ value: kinkPercentage, className: 'bg-neutral-bold' }]
                  : undefined
              }
              className="max-lg:w-24"
            />
          </div>
        );
      },
    },
  ];

  return columns;
};
