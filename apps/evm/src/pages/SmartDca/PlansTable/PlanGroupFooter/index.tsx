import { AccordionAnimatedContent } from 'components';
import type { SmartDcaAssetGroup } from 'utilities';

import { PlanRow } from '../PlanRow';

export interface PlanGroupFooterProps {
  group: SmartDcaAssetGroup;
  isOpen: boolean;
  isPaused: boolean;
  onManage: (planId: string) => void;
}

export const PlanGroupFooter: React.FC<PlanGroupFooterProps> = ({
  group,
  isOpen,
  isPaused,
  onManage,
}) => (
  <AccordionAnimatedContent isOpen={isOpen}>
    <div className="flex flex-col gap-1 pb-3 xl:px-2">
      {group.plans.map(plan => (
        <PlanRow key={plan.planId} plan={plan} isPaused={isPaused} onManage={onManage} />
      ))}
    </div>
  </AccordionAnimatedContent>
);
