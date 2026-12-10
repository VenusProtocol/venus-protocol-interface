import { cn } from '@venusprotocol/ui';

import { Card, type TableColumn } from 'components';
import type { SmartDcaPair } from 'types';
import type { SmartDcaAssetGroup } from 'utilities';

import { AddPlanButton } from '../AddPlanButton';
import { ExpandButton } from '../ExpandButton';
import { PlanGroupFooter } from '../PlanGroupFooter';
import { getAssetKey } from '../getAssetKey';

const STAT_COLUMN_KEYS = ['holding', 'waiting', 'avgCost', 'earned'];

export interface PlanGroupCardProps {
  group: SmartDcaAssetGroup;
  columns: TableColumn<SmartDcaAssetGroup>[];
  pairs: SmartDcaPair[];
  isPaused: boolean;
  isOpen: boolean;
  isHighlighted: boolean;
  onToggle: (assetKey: string) => void;
  onAddPlan: (group: SmartDcaAssetGroup) => void;
  onManage: (planId: string) => void;
}

export const PlanGroupCard: React.FC<PlanGroupCardProps> = ({
  group,
  columns,
  pairs,
  isPaused,
  isOpen,
  isHighlighted,
  onToggle,
  onAddPlan,
  onManage,
}) => {
  const [assetColumn] = columns;
  const statColumns = columns.filter(column => STAT_COLUMN_KEYS.includes(column.key));
  const nextBuyColumn = columns.find(column => column.key === 'nextBuy');

  return (
    <Card className="border-raised bg-surface-popup backdrop-blur-raised">
      <div
        className={cn(
          '-m-1 flex scroll-mt-6 flex-col rounded-lg p-2 transition-colors duration-500',
          isHighlighted && 'bg-brand/10',
        )}
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm">{assetColumn.renderCell(group, 0)}</div>
            <ExpandButton group={group} isOpen={isOpen} onToggle={onToggle} />
          </div>

          <dl className="grid grid-cols-2 gap-x-3 gap-y-3.5">
            {statColumns.map(column => (
              <div key={column.key} className="flex min-w-0 flex-col gap-0.5">
                <dt className="text-xs text-secondary">{column.label}</dt>
                <dd>{column.renderCell(group, 0)}</dd>
              </div>
            ))}
          </dl>

          {nextBuyColumn && (
            <div className="flex items-start justify-between gap-3 border-t border-subtle pt-3 text-sm">
              <span className="text-secondary">{nextBuyColumn.label}</span>
              {nextBuyColumn.renderCell(group, 0)}
            </div>
          )}
        </div>

        <div data-smart-dca-asset={getAssetKey(group)}>
          <PlanGroupFooter
            className="gap-2 pt-4 pb-0"
            group={group}
            isOpen={isOpen}
            isPaused={isPaused}
            onManage={onManage}
          />
        </div>

        <AddPlanButton
          className="mt-4 self-end max-md:w-full"
          group={group}
          pairs={pairs}
          isPaused={isPaused}
          onAddPlan={onAddPlan}
        />
      </div>
    </Card>
  );
};
