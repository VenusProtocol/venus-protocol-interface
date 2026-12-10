import { Spinner } from '@venusprotocol/ui';
import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';

import { useGetSmartDcaPlan } from 'clients/api';
import { ErrorState, Modal } from 'components';
import { BuyBricks } from 'containers/SmartDca/BuyBricks';
import { DialogTitle } from 'containers/SmartDca/DialogTitle';
import { PeriodChip } from 'containers/SmartDca/PeriodChip';
import { useTranslation } from 'libs/translations';
import { useAccountAddress } from 'libs/wallet';
import type { SmartDcaConfig, SmartDcaPlan } from 'types';
import { formatSmartDcaDate, formatSmartDcaTokens, getSmartDcaPlanActions } from 'utilities';

import { HISTORY_PAGE_PARAM_KEY, HistoryTable } from './HistoryTable';
import { ManageFooter } from './ManageFooter';
import { PlanStats } from './PlanStats';
import { ProgressLine } from './ProgressLine';

export interface ManageDcaPlanModalProps {
  isOpen: boolean;
  planId: string;
  config: SmartDcaConfig;
  handleClose: () => void;
}

export const ManageDcaPlanModal: React.FC<ManageDcaPlanModalProps> = ({
  isOpen,
  planId,
  config,
  handleClose,
}) => {
  const { t, language } = useTranslation();
  const { accountAddress } = useAccountAddress();
  const { data, error, refetch } = useGetSmartDcaPlan({ accountAddress, planId });
  const lastPlanRef = useRef<{ accountAddress?: string; plan?: SmartDcaPlan }>({});
  const [, setSearchParams] = useSearchParams();
  const hasClosedGonePlanRef = useRef(false);

  const closeModal = () => {
    setSearchParams(
      currentSearchParams => {
        const newSearchParams = new URLSearchParams(currentSearchParams);
        newSearchParams.delete(HISTORY_PAGE_PARAM_KEY);
        return newSearchParams;
      },
      { replace: true },
    );
    handleClose();
  };

  if (data?.plan || lastPlanRef.current.accountAddress !== accountAddress) {
    lastPlanRef.current = { accountAddress, plan: data?.plan };
  }

  const { plan } = lastPlanRef.current;
  const isPlanGone = !!data && !plan;

  useEffect(() => {
    if (isPlanGone && !hasClosedGonePlanRef.current) {
      hasClosedGonePlanRef.current = true;
      closeModal();
    }
  }, [isPlanGone, closeModal]);

  if (!plan) {
    return (
      <Modal isOpen={isOpen} handleClose={closeModal} className="max-w-180">
        {error ? (
          <ErrorState button={{ label: t('errorState.buttonLabel'), onClick: () => refetch() }} />
        ) : (
          <Spinner />
        )}
      </Modal>
    );
  }

  const { pair } = plan;
  const isMatured = plan.status === 'matured';
  const { isNotInThisBuy } = getSmartDcaPlanActions({ plan, isPaused: config.isPaused });

  return (
    <Modal
      isOpen={isOpen}
      handleClose={closeModal}
      className="max-w-180"
      noHorizontalPadding
      contentClassName="pb-0 md:pb-0"
      title={
        <DialogTitle
          token={pair.assetToken}
          title={t('smartDca.manage.title', {
            tokenSymbol: pair.assetToken.symbol,
            amount: formatSmartDcaTokens({
              value: plan.depositedTokens,
              token: pair.stableToken,
              isStable: true,
              decimalPlaces: plan.depositedTokens.isInteger() ? 0 : 2,
            }),
          })}
          priceCents={pair.assetPriceCents}
          chips={
            <>
              <PeriodChip variant={isMatured ? 'success' : 'brand'}>
                {isMatured ? t('smartDca.manage.matured') : t('smartDca.manage.active')}
              </PeriodChip>
              {isNotInThisBuy && !!pair.nextBuyDate && (
                <PeriodChip variant="neutral">
                  {t('smartDca.manage.notInBuy', {
                    date: formatSmartDcaDate(pair.nextBuyDate, 'shortDate', language.bcp47Tag),
                  })}
                </PeriodChip>
              )}
            </>
          }
        />
      }
    >
      <div className="flex flex-col gap-6 px-4 pb-6 sm:px-6">
        <div className="flex flex-col gap-2.5">
          <ProgressLine plan={plan} isPaused={config.isPaused} />
          <BuyBricks
            plan={plan}
            variant="detailed"
            feeRatePercentage={config.feeRatePercentage}
            isPaused={config.isPaused}
            className="-my-2"
          />
        </div>

        <PlanStats plan={plan} />

        <HistoryTable plan={plan} />
      </div>

      <ManageFooter plan={plan} isPaused={config.isPaused} onClose={closeModal} />
    </Modal>
  );
};
