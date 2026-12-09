import { TertiaryButton, cn } from '@venusprotocol/ui';

import { Icon } from 'components';
import { useTranslation } from 'libs/translations';
import type { SmartDcaAssetGroup } from 'utilities';

import { getAssetKey } from '../getAssetKey';

export interface ExpandButtonProps {
  group: SmartDcaAssetGroup;
  isOpen: boolean;
  onToggle: (assetKey: string) => void;
}

export const ExpandButton: React.FC<ExpandButtonProps> = ({ group, isOpen, onToggle }) => {
  const { t } = useTranslation();

  return (
    <TertiaryButton
      size="sm"
      className="size-[39px] shrink-0 p-0"
      aria-expanded={isOpen}
      aria-label={
        isOpen
          ? t('smartDca.plan.hidePlans', { tokenSymbol: group.assetToken.symbol })
          : t('smartDca.plan.showPlans', { tokenSymbol: group.assetToken.symbol })
      }
      onClick={() => onToggle(getAssetKey(group))}
    >
      <Icon name="chevronDown" className={cn('size-4 text-inherit', isOpen && 'rotate-180')} />
    </TertiaryButton>
  );
};
