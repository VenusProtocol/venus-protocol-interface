import { Button } from '@venusprotocol/ui';

import { useIsWrongChain } from 'containers/SmartDca/useIsWrongChain';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPair, SmartDcaPlansSummary } from 'types';
import type { SmartDcaAssetGroup } from 'utilities';

import { PeriodMeta } from '../PeriodMeta';
import { PlansSummary } from '../PlansSummary';
import { PlansTable } from '../PlansTable';

export interface YourPlansProps {
  summary: SmartDcaPlansSummary;
  groups: SmartDcaAssetGroup[];
  pairs: SmartDcaPair[];
  isPaused: boolean;
  openAssetKeys: string[];
  highlightedAssetKey?: string;
  onToggle: (assetKey: string) => void;
  onAddPlan: (group: SmartDcaAssetGroup) => void;
  onManage: (planId: string) => void;
  onNewPlan: () => void;
}

export const YourPlans: React.FC<YourPlansProps> = ({
  summary,
  groups,
  pairs,
  isPaused,
  onNewPlan,
  ...tableProps
}) => {
  const { t } = useTranslation();
  const isWrongChain = useIsWrongChain();
  const userPairIds = new Set(
    groups.flatMap(group =>
      group.plans.filter(plan => plan.status === 'active').map(plan => plan.pair.pairId),
    ),
  );
  const lockedPair = pairs.find(pair => pair.isLocked && userPairIds.has(pair.pairId));

  return (
    <section aria-labelledby="smart-dca-plans-heading" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="smart-dca-plans-heading" className="text-lg font-semibold">
          {t('smartDca.plans.title')}
        </h2>

        <div className="flex flex-wrap items-center gap-4">
          <PeriodMeta
            isPaused={isPaused}
            runningBuyDate={lockedPair?.nextBuyDate}
            nextBuyDate={summary.nextBuyDate}
            nextBuyTotalCents={summary.nextBuyTotalCents}
          />

          <Button className="max-sm:w-full" disabled={isPaused || isWrongChain} onClick={onNewPlan}>
            {t('smartDca.plans.newPlan')}
          </Button>
        </div>
      </div>

      <PlansSummary summary={summary} />

      <PlansTable groups={groups} pairs={pairs} isPaused={isPaused} {...tableProps} />
    </section>
  );
};
