import { AccordionAnimatedContent, Pagination } from 'components';
import { useUrlPagination } from 'hooks/useUrlPagination';
import type { SmartDcaAssetGroup } from 'utilities';

import { PlanRow } from '../PlanRow';

const PLANS_PER_PAGE = 10;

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
}) => {
  const paramKey = `dcaPlansPage${group.assetToken.symbol}`;
  const { currentPage: pageIndex, setCurrentPage } = useUrlPagination({ paramKey });
  const pagePlans = group.plans.slice(pageIndex * PLANS_PER_PAGE, (pageIndex + 1) * PLANS_PER_PAGE);

  return (
    <AccordionAnimatedContent isOpen={isOpen}>
      <div className="flex flex-col gap-1 pb-3 xl:px-2">
        {pagePlans.map(plan => (
          <PlanRow key={plan.planId} plan={plan} isPaused={isPaused} onManage={onManage} />
        ))}

        <Pagination
          itemsCount={group.plans.length}
          itemsPerPageCount={PLANS_PER_PAGE}
          paramKey={paramKey}
          onChange={setCurrentPage}
        />
      </div>
    </AccordionAnimatedContent>
  );
};
