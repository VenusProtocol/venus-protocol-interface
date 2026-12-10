import { cn } from '@venusprotocol/ui';

import { Card, Table } from 'components';
import type { SmartDcaPair } from 'types';
import type { SmartDcaAssetGroup } from 'utilities';

import { PlanGroupCard } from './PlanGroupCard';
import { PlanGroupFooter } from './PlanGroupFooter';
import { COLUMN_WIDTHS } from './columnWidths';
import { getAssetKey } from './getAssetKey';
import { useColumns } from './useColumns';

export interface PlansTableProps {
  groups: SmartDcaAssetGroup[];
  pairs: SmartDcaPair[];
  isPaused: boolean;
  openAssetKeys: string[];
  highlightedAssetKey?: string;
  onToggle: (assetKey: string) => void;
  onAddPlan: (group: SmartDcaAssetGroup) => void;
  onManage: (planId: string) => void;
}

export const PlansTable: React.FC<PlansTableProps> = ({
  groups,
  pairs,
  isPaused,
  openAssetKeys,
  highlightedAssetKey,
  onToggle,
  onAddPlan,
  onManage,
}) => {
  const columns = useColumns({ pairs, isPaused, openAssetKeys, onToggle, onAddPlan });

  return (
    <>
      <Card variant="glass" className="hidden p-2 xl:block">
        <Table
          columns={columns}
          columnWidths={COLUMN_WIDTHS}
          tableLayout="fixed"
          data={groups}
          rowKeyExtractor={getAssetKey}
          variant="secondary"
          className="border-0 bg-transparent shadow-none before:hidden"
          getRowClassName={group =>
            cn(
              'border-t border-default transition-colors duration-500',
              getAssetKey(group) === highlightedAssetKey && 'bg-brand/10',
            )
          }
          renderRowFooter={group => (
            <div data-smart-dca-asset={getAssetKey(group)} className="scroll-mt-6">
              <PlanGroupFooter
                group={group}
                isOpen={openAssetKeys.includes(getAssetKey(group))}
                isPaused={isPaused}
                onManage={onManage}
              />
            </div>
          )}
        />
      </Card>

      <div className="flex flex-col gap-4 xl:hidden">
        {groups.map(group => (
          <PlanGroupCard
            key={getAssetKey(group)}
            group={group}
            columns={columns}
            pairs={pairs}
            isPaused={isPaused}
            isOpen={openAssetKeys.includes(getAssetKey(group))}
            isHighlighted={getAssetKey(group) === highlightedAssetKey}
            onToggle={onToggle}
            onAddPlan={onAddPlan}
            onManage={onManage}
          />
        ))}
      </div>
    </>
  );
};
