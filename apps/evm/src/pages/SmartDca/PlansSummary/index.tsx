import { cn } from '@venusprotocol/ui';
import BigNumber from 'bignumber.js';
import { useState } from 'react';

import { ButtonGroup, InfoIcon } from 'components';
import { ApyPill } from 'containers/SmartDca/ApyPill';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPlansSummary } from 'types';
import { formatSmartDcaCents } from 'utilities';

import { SummaryTile } from './SummaryTile';

export interface PlansSummaryProps {
  summary: SmartDcaPlansSummary;
}

export const PlansSummary: React.FC<PlansSummaryProps> = ({ summary }) => {
  const { t } = useTranslation();
  const [totalViewIndex, setTotalViewIndex] = useState(0);
  const isPnlView = totalViewIndex === 1;
  const totalCents = isPnlView ? summary.pnlCents : summary.earnedCents;
  const isNegative = !!totalCents?.integerValue(BigNumber.ROUND_HALF_UP).isLessThan(0);

  const label = (text: string) => (
    <span className="whitespace-nowrap text-xs text-secondary xl:text-sm">{text}</span>
  );

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
      <SummaryTile
        label={label(t('smartDca.summary.deposited'))}
        value={formatSmartDcaCents({ value: summary.depositedCents })}
      />

      <SummaryTile
        label={
          <>
            {label(t('smartDca.summary.holdings'))}
            <ApyPill apyPercentage={summary.holdingsApyPercentage} />
          </>
        }
        value={formatSmartDcaCents({ value: summary.holdingsCents })}
        sub={t('smartDca.summary.earned', {
          value: formatSmartDcaCents({ value: summary.holdingsEarnedCents, sign: true }),
        })}
      />

      <SummaryTile
        label={
          <>
            {label(t('smartDca.summary.waiting'))}
            <ApyPill apyPercentage={summary.waitingApyPercentage} />
          </>
        }
        value={formatSmartDcaCents({ value: summary.waitingCents })}
        sub={t('smartDca.summary.earned', {
          value: formatSmartDcaCents({ value: summary.waitingEarnedCents, sign: true }),
        })}
      />

      <SummaryTile
        label={
          <>
            {label(t('smartDca.summary.total'))}
            <ButtonGroup
              buttonSize="sm"
              ariaLabel={t('smartDca.summary.total')}
              buttonLabels={[t('smartDca.summary.earnedTab'), t('smartDca.summary.pnlTab')]}
              activeButtonIndex={totalViewIndex}
              onButtonClick={setTotalViewIndex}
            />
          </>
        }
        valueClassName={cn(
          isNegative && 'text-danger',
          !isNegative && !!totalCents && 'text-success',
        )}
        value={
          <span className="inline-flex items-center gap-1.5">
            {formatSmartDcaCents({ value: totalCents, sign: true })}
            <InfoIcon
              className="text-secondary"
              tooltip={
                isPnlView ? t('smartDca.summary.pnlTooltip') : t('smartDca.summary.earnedTooltip')
              }
            />
          </span>
        }
      />
    </div>
  );
};
