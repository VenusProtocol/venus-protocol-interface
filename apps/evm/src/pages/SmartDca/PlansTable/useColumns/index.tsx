import { TertiaryButton, cn } from '@venusprotocol/ui';

import { Icon, type TableColumn, TokenIconWithSymbol } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { ApyPill } from 'containers/SmartDca/ApyPill';
import { EarnedValue } from 'containers/SmartDca/EarnedValue';
import { useIsWrongChain } from 'containers/SmartDca/useIsWrongChain';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPair } from 'types';
import {
  type SmartDcaAssetGroup,
  formatSmartDcaCents,
  formatSmartDcaDate,
  formatSmartDcaTokens,
  getSmartDcaNextBuyState,
} from 'utilities';

import { NextBuyCell } from '../NextBuyCell';
import { StableIcons } from '../StableIcons';
import { getAssetKey } from '../getAssetKey';

export interface UseColumnsInput {
  pairs: SmartDcaPair[];
  isPaused: boolean;
  openAssetKeys: string[];
  onToggle: (assetKey: string) => void;
  onAddPlan: (group: SmartDcaAssetGroup) => void;
}

export const useColumns = ({
  pairs,
  isPaused,
  openAssetKeys,
  onToggle,
  onAddPlan,
}: UseColumnsInput) => {
  const { t, language } = useTranslation();
  const isWrongChain = useIsWrongChain();

  const columns: TableColumn<SmartDcaAssetGroup>[] = [
    {
      key: 'asset',
      label: t('smartDca.columns.asset'),
      selectOptionLabel: t('smartDca.columns.asset'),
      renderCell: group => <TokenIconWithSymbol token={group.assetToken} size="lg" />,
    },
    {
      key: 'holding',
      label: t('smartDca.columns.holding'),
      selectOptionLabel: t('smartDca.columns.holding'),
      renderCell: group => (
        <div className="flex flex-col gap-0.5 max-xl:items-end">
          <span className="text-sm font-semibold">
            {formatSmartDcaTokens({ value: group.holdingTokens, token: group.assetToken })}
          </span>
          <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-secondary">
            {formatSmartDcaCents({ value: group.holdingCents })}
            <ApyPill apyPercentage={group.assetApyPercentage} />
          </span>
        </div>
      ),
    },
    {
      key: 'waiting',
      label: t('smartDca.columns.waiting'),
      selectOptionLabel: t('smartDca.columns.waiting'),
      renderCell: group => (
        <div className="flex flex-col gap-0.5 max-xl:items-end">
          <span className="text-sm font-semibold">
            {formatSmartDcaCents({ value: group.waitingCents })}
          </span>
          <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-secondary">
            <StableIcons tokens={group.stableTokens} />
            <ApyPill apyPercentage={group.waitingApyPercentage} />
          </span>
        </div>
      ),
    },
    {
      key: 'avgCost',
      label: t('smartDca.columns.avgCost'),
      selectOptionLabel: t('smartDca.columns.avgCost'),
      renderCell: group => (
        <div className="flex flex-col gap-0.5 max-xl:items-end">
          <span className="text-sm font-semibold">
            {group.avgCostCents
              ? formatSmartDcaCents({ value: group.avgCostCents })
              : PLACEHOLDER_KEY}
          </span>
          <span className="flex items-center gap-1.5 text-xs text-secondary">
            <StableIcons tokens={group.stableTokens} />
            {group.stableTokens.length > 1
              ? t('smartDca.columns.blended')
              : group.stableTokens[0]?.symbol}
          </span>
        </div>
      ),
    },
    {
      key: 'earned',
      label: t('smartDca.columns.earned'),
      selectOptionLabel: t('smartDca.columns.earned'),
      renderCell: group => (
        <EarnedValue
          className="text-sm max-xl:ml-auto"
          totalCents={group.earnedCents}
          rows={[
            {
              token: group.assetToken,
              tokens: group.earnedAssetTokens,
              cents: group.earnedAssetCents,
            },
            ...group.stableEarnings,
          ]}
        />
      ),
    },
    {
      key: 'nextBuy',
      label: t('smartDca.columns.nextBuy'),
      selectOptionLabel: t('smartDca.columns.nextBuy'),
      renderCell: group => {
        const state = getSmartDcaNextBuyState({
          isPaused,
          isCompleted: group.isCompleted,
          isBuying: group.isBuying,
        });

        const subs = {
          scheduled: t('smartDca.approximately', {
            value: formatSmartDcaCents({ value: group.nextBuyCents }),
          }),
          buying: t('smartDca.approximately', {
            value: formatSmartDcaCents({ value: group.nextBuyCents }),
          }),
          completed: group.lastBuyDate
            ? t('smartDca.nextBuy.lastBuy', {
                date: formatSmartDcaDate(group.lastBuyDate, 'fullDate', language.bcp47Tag),
              })
            : undefined,
          paused: t('smartDca.nextBuy.noBuysWhilePaused'),
        };

        return (
          <div className="max-xl:flex max-xl:justify-end">
            <NextBuyCell state={state} date={group.nextBuyDate} sub={subs[state]} isBold />
          </div>
        );
      },
    },
    {
      key: 'actions',
      label: <span className="sr-only">{t('smartDca.columns.actions')}</span>,
      selectOptionLabel: t('smartDca.columns.actions'),
      align: 'right',
      renderCell: group => {
        const assetKey = getAssetKey(group);
        const isOpen = openAssetKeys.includes(assetKey);

        return (
          <div className="flex items-center justify-end gap-2">
            <TertiaryButton
              size="sm"
              className="min-w-30"
              disabled={
                isPaused ||
                isWrongChain ||
                pairs
                  .filter(pair => pair.assetToken.address === group.assetToken.address)
                  .every(pair => pair.isPaused)
              }
              onClick={() => onAddPlan(group)}
            >
              {t('smartDca.plan.addPlan')}
            </TertiaryButton>

            <TertiaryButton
              size="sm"
              className="size-[39px] shrink-0 p-0"
              aria-expanded={isOpen}
              aria-label={
                isOpen
                  ? t('smartDca.plan.hidePlans', { tokenSymbol: group.assetToken.symbol })
                  : t('smartDca.plan.showPlans', { tokenSymbol: group.assetToken.symbol })
              }
              onClick={() => onToggle(assetKey)}
            >
              <Icon
                name="chevronDown"
                className={cn('size-4 text-inherit', isOpen && 'rotate-180')}
              />
            </TertiaryButton>
          </div>
        );
      },
    },
  ];

  return columns;
};
