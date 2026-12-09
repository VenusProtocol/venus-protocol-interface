import { useState } from 'react';

import { ButtonGroup, Card, NoResults, Table, type TableColumn } from 'components';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPair } from 'types';
import { type SmartDcaPairGroup, groupSmartDcaPairsByAsset } from 'utilities';

import { COLUMN_WIDTHS } from './columnWidths';
import { useColumns } from './useColumns';

export interface StartPlanSectionProps {
  pairs: SmartDcaPair[];
  isPaused: boolean;
  getActivePlanCount: (group: SmartDcaPairGroup) => number;
  onShowPlans: (group: SmartDcaPairGroup) => void;
  onStartPlan: (group: SmartDcaPairGroup, pair?: SmartDcaPair) => void;
}

export const StartPlanSection: React.FC<StartPlanSectionProps> = ({
  pairs,
  isPaused,
  getActivePlanCount,
  onShowPlans,
  onStartPlan,
}) => {
  const { t } = useTranslation();
  const [categoryIndex, setCategoryIndex] = useState(0);
  const columns = useColumns({ isPaused, getActivePlanCount, onShowPlans, onStartPlan });
  const groups = categoryIndex === 0 ? groupSmartDcaPairsByAsset(pairs) : [];

  const cardColumns: TableColumn<SmartDcaPairGroup>[] = columns.map(column => ({
    ...column,
    label: <span className="text-xs">{column.label}</span>,
    renderCell:
      column.key === 'asset'
        ? (group, rowIndex) => <div className="text-sm">{column.renderCell(group, rowIndex)}</div>
        : column.renderCell,
  }));

  return (
    <section aria-labelledby="smart-dca-start-heading" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="smart-dca-start-heading" className="text-lg font-semibold">
            {t('smartDca.pairs.title')}
          </h2>
          <p className="text-sm text-secondary">{t('smartDca.pairs.subtitle')}</p>
        </div>

        <ButtonGroup
          className="max-md:w-full"
          fullWidth={false}
          buttonSize="sm"
          ariaLabel={t('smartDca.pairs.categoryLabel')}
          buttonLabels={[
            t('smartDca.pairs.crypto'),
            t('smartDca.pairs.bStock'),
            t('smartDca.pairs.rwa'),
          ]}
          activeButtonIndex={categoryIndex}
          onButtonClick={setCategoryIndex}
        />
      </div>

      {groups.length > 0 ? (
        <Card
          variant="glass"
          className="p-0 max-xl:border-0 max-xl:bg-transparent max-xl:p-0 max-xl:shadow-none max-xl:before:hidden"
        >
          <Table
            breakpoint="xl"
            columns={columns}
            cardColumns={cardColumns}
            columnWidths={COLUMN_WIDTHS}
            data={groups}
            rowKeyExtractor={group => group.assetToken.address}
            className="border-0 bg-transparent shadow-none before:hidden"
            minWidth="880px"
          />
        </Card>
      ) : (
        <Card variant="glass">
          <NoResults iconName="magnifier" title={t('smartDca.pairs.empty')} />
        </Card>
      )}
    </section>
  );
};
