import { TertiaryButton, cn } from '@venusprotocol/ui';

import { Icon, type TableColumn, TokenIcon, TokenIconWithSymbol } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { useIsWrongChain } from 'containers/SmartDca/useIsWrongChain';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPair } from 'types';
import {
  type SmartDcaPairGroup,
  formatPercentageToReadableValue,
  formatSmartDcaCents,
} from 'utilities';

export interface UseColumnsInput {
  isPaused: boolean;
  getActivePlanCount: (group: SmartDcaPairGroup) => number;
  onShowPlans: (group: SmartDcaPairGroup) => void;
  onStartPlan: (group: SmartDcaPairGroup, pair?: SmartDcaPair) => void;
}

export const useColumns = ({
  isPaused,
  getActivePlanCount,
  onShowPlans,
  onStartPlan,
}: UseColumnsInput) => {
  const { t } = useTranslation();
  const isWrongChain = useIsWrongChain();

  const columns: TableColumn<SmartDcaPairGroup>[] = [
    {
      key: 'asset',
      label: t('smartDca.columns.asset'),
      selectOptionLabel: t('smartDca.columns.asset'),
      renderCell: group => <TokenIconWithSymbol token={group.assetToken} size="lg" />,
    },
    {
      key: 'price',
      label: t('smartDca.columns.price'),
      selectOptionLabel: t('smartDca.columns.price'),
      renderCell: group => formatSmartDcaCents({ value: group.assetPriceCents }),
    },
    {
      key: 'assetApy',
      label: t('smartDca.columns.assetApy'),
      selectOptionLabel: t('smartDca.columns.assetApy'),
      renderCell: group => (
        <span className="text-success">
          {formatPercentageToReadableValue(group.assetApyPercentage)}
        </span>
      ),
    },
    {
      key: 'waitingApy',
      label: t('smartDca.columns.waitingApy'),
      selectOptionLabel: t('smartDca.columns.waitingApy'),
      renderCell: group => (
        <span className={cn(group.maxStableApyPercentage && 'text-success')}>
          {group.maxStableApyPercentage
            ? t('smartDca.upTo', {
                apy: formatPercentageToReadableValue(group.maxStableApyPercentage),
              })
            : PLACEHOLDER_KEY}
        </span>
      ),
    },
    {
      key: 'payWith',
      label: t('smartDca.columns.payWith'),
      selectOptionLabel: t('smartDca.columns.payWith'),
      renderCell: group => (
        <div className="flex items-center gap-1">
          {group.pairs.map(pair => (
            <button
              key={pair.pairId}
              type="button"
              aria-label={pair.stableToken.symbol}
              title={
                pair.isPaused
                  ? t('smartDca.pairs.payWithPaused', { tokenSymbol: pair.stableToken.symbol })
                  : pair.stableToken.symbol
              }
              className="flex cursor-pointer rounded-full transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isPaused || isWrongChain || pair.isPaused}
              onClick={() => onStartPlan(group, pair)}
            >
              <TokenIcon token={pair.stableToken} className="size-5" />
            </button>
          ))}
        </div>
      ),
    },
    {
      key: 'yourPlans',
      label: t('smartDca.columns.yourPlans'),
      selectOptionLabel: t('smartDca.columns.yourPlans'),
      renderCell: group => {
        const count = getActivePlanCount(group);

        if (count === 0) {
          return <span className="text-secondary">{PLACEHOLDER_KEY}</span>;
        }

        return (
          <button
            type="button"
            className="inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-brand hover:text-brand-hover"
            onClick={() => onShowPlans(group)}
          >
            {t('smartDca.pairs.activePlans', { count })}
            <Icon name="arrowUpFull" className={cn('size-3.5 text-inherit')} />
          </button>
        );
      },
    },
    {
      key: 'action',
      label: <span className="sr-only">{t('smartDca.columns.actions')}</span>,
      selectOptionLabel: t('smartDca.columns.actions'),
      align: 'right',
      renderCell: group => (
        <TertiaryButton
          size="sm"
          className="min-w-30 max-md:w-full"
          disabled={isPaused || isWrongChain || group.pairs.every(pair => pair.isPaused)}
          onClick={() => onStartPlan(group)}
        >
          {t('smartDca.pairs.startPlan')}
        </TertiaryButton>
      ),
    },
  ];

  return columns;
};
