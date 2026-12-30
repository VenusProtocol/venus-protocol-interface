import { Button } from '@venusprotocol/ui';

import { SMART_DCA_SETTLEMENT_ESTIMATE_MS } from 'constants/smartDca';
import { PausedNotice } from 'containers/SmartDca/PausedNotice';
import { useIsWrongChain } from 'containers/SmartDca/useIsWrongChain';
import { useNow } from 'hooks/useNow';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPlan } from 'types';
import { formatSmartDcaDate, formatSmartDcaTokens, getSmartDcaPlanActions } from 'utilities';

import { LockedButton } from '../../LockedButton';
import { FooterNote } from '../FooterNote';

export interface MainStepProps {
  plan: SmartDcaPlan;
  isPaused: boolean;
  onCancel: () => void;
  onTopUp: () => void;
  onWithdraw: () => void;
}

export const MainStep: React.FC<MainStepProps> = ({
  plan,
  isPaused,
  onCancel,
  onTopUp,
  onWithdraw,
}) => {
  const { t, language } = useTranslation();
  const isWrongChain = useIsWrongChain();
  const now = useNow();
  const actions = getSmartDcaPlanActions({ plan, isPaused: isPaused || isWrongChain });
  const settlementDate =
    plan.nextBuyDate && new Date(plan.nextBuyDate.getTime() + SMART_DCA_SETTLEMENT_ESTIMATE_MS);
  const buyDate =
    plan.nextBuyDate && formatSmartDcaDate(plan.nextBuyDate, 'shortDate', language.bcp47Tag);
  let lockedTooltip: string | undefined;

  if (actions.isInThisBuy && buyDate && settlementDate) {
    lockedTooltip =
      settlementDate.getTime() <= now.getTime()
        ? t('smartDca.manage.lockedTooltipDelayed', { date: buyDate })
        : t('smartDca.manage.lockedTooltip', {
            date: buyDate,
            settlementDate: formatSmartDcaDate(settlementDate, 'shortDate', language.bcp47Tag),
            time: formatSmartDcaDate(settlementDate, 'time', language.bcp47Tag),
          });
  }

  let topUpLockedTooltip = lockedTooltip;

  if (topUpLockedTooltip === undefined && actions.isPairDisabled) {
    topUpLockedTooltip = t('smartDca.manage.pairDisabledTooltip');
  }

  if (topUpLockedTooltip === undefined && actions.isPairPaused) {
    topUpLockedTooltip = t('smartDca.manage.pairPausedTooltip');
  }

  return (
    <>
      {actions.canWithdraw ? (
        <FooterNote
          label={t('smartDca.manage.withdrawable')}
          value={formatSmartDcaTokens({ value: plan.holdingTokens, token: plan.pair.assetToken })}
        />
      ) : (
        <span />
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:flex-nowrap sm:items-center sm:justify-end">
        {isPaused && <PausedNotice />}

        <LockedButton
          disabled={!actions.canCancel}
          lockedTooltip={lockedTooltip}
          onClick={onCancel}
        >
          {t('smartDca.manage.cancelPlan')}
        </LockedButton>

        <LockedButton
          disabled={!actions.canTopUp}
          lockedTooltip={topUpLockedTooltip}
          onClick={onTopUp}
        >
          {t('smartDca.manage.topUp')}
        </LockedButton>

        <Button className="min-w-34 px-6" disabled={!actions.canWithdraw} onClick={onWithdraw}>
          {t('smartDca.manage.withdraw')}
        </Button>
      </div>
    </>
  );
};
