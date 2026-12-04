import { cn } from '@venusprotocol/ui';
import BigNumber from 'bignumber.js';

import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { ApyPill } from 'containers/SmartDca/ApyPill';
import { EarnedValue } from 'containers/SmartDca/EarnedValue';
import { PlanStat } from 'containers/SmartDca/PlanStat';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPlan } from 'types';
import { formatSmartDcaCents, formatSmartDcaTokens } from 'utilities';

export interface PlanStatsProps {
  plan: SmartDcaPlan;
}

export const PlanStats: React.FC<PlanStatsProps> = ({ plan }) => {
  const { t } = useTranslation();
  const { pair } = plan;
  const hasBuys = plan.totalBoughtTokens.isGreaterThan(0);
  const roundedPnlCents = plan.pnlCents?.integerValue(BigNumber.ROUND_HALF_UP);

  return (
    <div className="grid grid-cols-2 gap-4 border-y border-subtle py-4 sm:grid-cols-3">
      <PlanStat
        label={t('smartDca.manage.totalBought')}
        value={formatSmartDcaTokens({
          value: plan.totalBoughtTokens,
          token: pair.assetToken,
        })}
        sub={
          hasBuys
            ? t('smartDca.manage.spent', {
                value: formatSmartDcaTokens({
                  value: plan.totalSpentTokens,
                  token: pair.stableToken,
                  isStable: true,
                }),
              })
            : t('smartDca.plan.noBuysYet')
        }
      />

      <PlanStat
        label={t('smartDca.columns.holding')}
        value={formatSmartDcaTokens({ value: plan.holdingTokens, token: pair.assetToken })}
        sub={
          <>
            {formatSmartDcaCents({ value: plan.holdingCents })}
            {plan.holdingTokens.isGreaterThan(0) && (
              <ApyPill apyPercentage={pair.assetApyPercentage} />
            )}
          </>
        }
      />

      <PlanStat
        label={t('smartDca.columns.waiting')}
        value={formatSmartDcaTokens({
          value: plan.waitingTokens,
          token: pair.stableToken,
          isStable: true,
        })}
        sub={
          <>
            {formatSmartDcaCents({ value: plan.waitingCents })}
            {plan.waitingTokens.isGreaterThan(0) && (
              <ApyPill apyPercentage={pair.stableApyPercentage} />
            )}
          </>
        }
      />

      <PlanStat
        label={t('smartDca.columns.avgCost')}
        value={
          plan.avgCostTokens
            ? formatSmartDcaTokens({
                value: plan.avgCostTokens,
                token: pair.stableToken,
                isStable: true,
              })
            : PLACEHOLDER_KEY
        }
      />

      <PlanStat
        label={t('smartDca.columns.earned')}
        value={
          <EarnedValue
            totalCents={plan.earnedCents}
            rows={[
              {
                token: pair.assetToken,
                tokens: plan.earnedAssetTokens,
                cents: plan.earnedAssetCents,
              },
              {
                token: pair.stableToken,
                tokens: plan.earnedStableTokens,
                isStable: true,
                cents: plan.earnedStableCents,
              },
            ]}
          />
        }
      />

      <PlanStat
        label={t('smartDca.manage.pnl')}
        valueClassName={cn(
          roundedPnlCents?.isLessThan(0) && 'text-danger',
          roundedPnlCents?.isGreaterThanOrEqualTo(0) && 'text-success',
        )}
        value={formatSmartDcaCents({ value: plan.pnlCents, sign: true })}
      />
    </div>
  );
};
