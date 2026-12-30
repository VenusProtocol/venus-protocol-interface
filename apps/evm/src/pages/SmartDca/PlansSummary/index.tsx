import { useState } from 'react';

import { ButtonGroup, InfoIcon } from 'components';
import { ApyPill } from 'containers/SmartDca/ApyPill';
import { useBreakpointUp } from 'hooks/responsive';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPlansSummary } from 'types';
import {
  formatSmartDcaCents,
  formatSmartDcaPercentageChange,
  getSmartDcaSignClassName,
} from 'utilities';

import { SummaryTile } from './SummaryTile';

export interface PlansSummaryProps {
  summary: SmartDcaPlansSummary;
}

export const PlansSummary: React.FC<PlansSummaryProps> = ({ summary }) => {
  const { t } = useTranslation();
  const shorten = !useBreakpointUp('lg');
  const [totalViewIndex, setTotalViewIndex] = useState(0);
  const isPnlView = totalViewIndex === 1;
  const totalCents = isPnlView ? summary.pnlCents : summary.earnedCents;

  const label = (text: string) => (
    <span className="whitespace-nowrap text-xs text-secondary xl:text-sm">{text}</span>
  );

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
      <SummaryTile
        label={label(t('smartDca.summary.deposited'))}
        value={formatSmartDcaCents({ value: summary.depositedCents, shorten })}
      />

      <SummaryTile
        label={
          <>
            {label(t('smartDca.summary.holdings'))}
            <ApyPill apyPercentage={summary.holdingsApyPercentage} />
          </>
        }
        value={formatSmartDcaCents({ value: summary.holdingsCents, shorten })}
        subClassName={getSmartDcaSignClassName(summary.holdingsEarnedCents)}
        sub={t('smartDca.summary.earned', {
          value: formatSmartDcaCents({ value: summary.holdingsEarnedCents, sign: true, shorten }),
        })}
      />

      <SummaryTile
        label={
          <>
            {label(t('smartDca.summary.waiting'))}
            <ApyPill apyPercentage={summary.waitingApyPercentage} />
          </>
        }
        value={formatSmartDcaCents({ value: summary.waitingCents, shorten })}
        subClassName={getSmartDcaSignClassName(summary.waitingEarnedCents)}
        sub={t('smartDca.summary.earned', {
          value: formatSmartDcaCents({ value: summary.waitingEarnedCents, sign: true, shorten }),
        })}
      />

      <SummaryTile
        label={
          <>
            {label(t('smartDca.summary.total'))}
            <ButtonGroup
              buttonSize="sm"
              buttonClassName="max-xl:text-xs"
              ariaLabel={t('smartDca.summary.total')}
              buttonLabels={[t('smartDca.summary.earnedTab'), t('smartDca.summary.pnlTab')]}
              activeButtonIndex={totalViewIndex}
              onButtonClick={setTotalViewIndex}
            />
          </>
        }
        valueClassName={getSmartDcaSignClassName(totalCents)}
        subClassName={getSmartDcaSignClassName(summary.pnlCents)}
        sub={
          isPnlView && summary.pnlPercentage
            ? t('smartDca.summary.pnlChange', {
                value: formatSmartDcaPercentageChange(summary.pnlPercentage),
              })
            : undefined
        }
        value={
          <span className="inline-flex items-center gap-1.5">
            {formatSmartDcaCents({ value: totalCents, sign: true, shorten })}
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
