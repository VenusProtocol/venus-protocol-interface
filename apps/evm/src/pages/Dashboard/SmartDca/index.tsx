import BigNumber from 'bignumber.js';

import type { CellProps } from 'components';
import { routes } from 'constants/routing';
import { HidableUserBalance } from 'containers/HidableUserBalance';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPlan } from 'types';
import { formatCentsToReadableValue, groupSmartDcaPlansByAsset } from 'utilities';

import { PositionCardsTab } from '../PositionCardsTab';
import { DcaCard } from './DcaCard';

export interface SmartDcaProps {
  plans: SmartDcaPlan[];
  isPaused: boolean;
}

export const SmartDca: React.FC<SmartDcaProps> = ({ plans, isPaused }) => {
  const { t } = useTranslation();
  const groups = groupSmartDcaPlansByAsset(plans);
  const isBalanceUnknown = plans.some(plan => !plan.holdingCents || !plan.waitingCents);

  const { suppliedCents, dailyEarningsCents } = plans.reduce(
    (acc, plan) => {
      const holdingCents = plan.holdingCents ?? new BigNumber(0);
      const waitingCents = plan.waitingCents ?? new BigNumber(0);
      const yearlyCents = holdingCents
        .multipliedBy(plan.pair.assetApyPercentage ?? 0)
        .plus(waitingCents.multipliedBy(plan.pair.stableApyPercentage ?? 0))
        .dividedBy(100);

      return {
        suppliedCents: acc.suppliedCents.plus(holdingCents).plus(waitingCents),
        dailyEarningsCents: acc.dailyEarningsCents.plus(yearlyCents.dividedBy(365)),
      };
    },
    { suppliedCents: new BigNumber(0), dailyEarningsCents: new BigNumber(0) },
  );

  const summaryCells: CellProps[] = [
    {
      label: t('smartDca.dashboard.totalSuppliedValue'),
      value: (
        <HidableUserBalance>
          {formatCentsToReadableValue({
            value: isBalanceUnknown ? undefined : suppliedCents,
          })}
        </HidableUserBalance>
      ),
    },
    {
      label: t('smartDca.dashboard.dailyEarnings'),
      value: (
        <HidableUserBalance>
          {formatCentsToReadableValue({
            value: isBalanceUnknown ? undefined : dailyEarningsCents,
          })}
        </HidableUserBalance>
      ),
      tooltip: t('smartDca.dashboard.dailyEarningsTooltip'),
    },
  ];

  return (
    <PositionCardsTab
      items={groups}
      activePositionFilter={() => true}
      summaryCells={summaryCells}
      placeholderTitle={t('smartDca.dashboard.placeholder')}
      placeholderRoute={routes.smartDca.path}
      renderCard={group => <DcaCard group={group} isPaused={isPaused} />}
      getKey={group => group.assetToken.address}
      paginationParamKey="dcaPage"
    />
  );
};
