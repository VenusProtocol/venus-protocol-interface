import { Checkbox, type CheckboxProps, Icon, Tooltip } from 'components';

import { RewardGroupContent } from '../RewardGroupContent';
import type { InternalRewardsGroup } from '../types';

export interface RewardGroupProps {
  group: InternalRewardsGroup;
  onCheckChange?: (newIsChecked: boolean) => void;
}

export const InternalRewardGroup: React.FC<RewardGroupProps> = ({ group, onCheckChange }) => {
  const handleOnCheckChange: CheckboxProps['onChange'] = event =>
    onCheckChange?.(event.currentTarget.checked);

  if (group.disabledTooltip) {
    return (
      <RewardGroupContent
        rightTitleComponent={
          <div className="flex items-center gap-x-2">
            <Tooltip className="inline-flex" content={group.disabledTooltip}>
              <button type="button" className="inline-flex" aria-label={group.disabledTooltip}>
                <Icon name="attention" className="size-5 text-caution" />
              </button>
            </Tooltip>

            <div>
              <Checkbox onChange={handleOnCheckChange} value={group.isChecked} disabled />
            </div>
          </div>
        }
        group={group}
      />
    );
  }

  return (
    <RewardGroupContent
      rightTitleComponent={
        !group.isDisabled && <Checkbox onChange={handleOnCheckChange} value={group.isChecked} />
      }
      group={group}
    />
  );
};
