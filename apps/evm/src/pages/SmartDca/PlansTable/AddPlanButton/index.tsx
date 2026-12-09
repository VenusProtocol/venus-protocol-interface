import { TertiaryButton, cn } from '@venusprotocol/ui';

import { useIsWrongChain } from 'containers/SmartDca/useIsWrongChain';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPair } from 'types';
import type { SmartDcaAssetGroup } from 'utilities';

export interface AddPlanButtonProps {
  group: SmartDcaAssetGroup;
  pairs: SmartDcaPair[];
  isPaused: boolean;
  onAddPlan: (group: SmartDcaAssetGroup) => void;
  className?: string;
}

export const AddPlanButton: React.FC<AddPlanButtonProps> = ({
  group,
  pairs,
  isPaused,
  onAddPlan,
  className,
}) => {
  const { t } = useTranslation();
  const isWrongChain = useIsWrongChain();

  return (
    <TertiaryButton
      size="sm"
      className={cn('min-w-30', className)}
      disabled={
        isPaused ||
        isWrongChain ||
        pairs
          .filter(pair => pair.assetToken.address === group.assetToken.address)
          .every(pair => pair.isPaused)
      }
      onClick={() => onAddPlan(group)}
    >
      {t('smartDca.plan.addPlan')}
    </TertiaryButton>
  );
};
