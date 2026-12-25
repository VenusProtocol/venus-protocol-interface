import { cn } from '@venusprotocol/ui';
import { useRef } from 'react';

import { AccordionAnimatedContent, Pagination } from 'components';
import { useSmartDcaPagination } from 'containers/SmartDca/useSmartDcaPagination';
import type { SmartDcaAssetGroup } from 'utilities';

import { PlanRow } from '../PlanRow';

const PLANS_PER_PAGE = 10;

export interface PlanGroupFooterProps {
  group: SmartDcaAssetGroup;
  isOpen: boolean;
  isPaused: boolean;
  onManage: (planId: string) => void;
  className?: string;
}

export const PlanGroupFooter: React.FC<PlanGroupFooterProps> = ({
  group,
  isOpen,
  isPaused,
  onManage,
  className,
}) => {
  const plansRef = useRef<HTMLDivElement>(null);
  const paramKey = `dcaPlansPage${group.assetToken.symbol}`;
  const { currentPage: pageIndex, setCurrentPage } = useSmartDcaPagination({ paramKey });
  const pagePlans = group.plans.slice(pageIndex * PLANS_PER_PAGE, (pageIndex + 1) * PLANS_PER_PAGE);

  return (
    <AccordionAnimatedContent isOpen={isOpen}>
      <div ref={plansRef} className={cn('flex scroll-mt-6 flex-col gap-1 pb-3', className)}>
        {pagePlans.map(plan => (
          <PlanRow key={plan.planId} plan={plan} isPaused={isPaused} onManage={onManage} />
        ))}

        <Pagination
          itemsCount={group.plans.length}
          itemsPerPageCount={PLANS_PER_PAGE}
          paramKey={paramKey}
          onChange={setCurrentPage}
          scrollToRef={plansRef}
        />
      </div>
    </AccordionAnimatedContent>
  );
};
