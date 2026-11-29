import { TertiaryButton } from '@venusprotocol/ui';

import { Icon, Tooltip } from 'components';

export interface LockedButtonProps {
  children: React.ReactNode;
  lockedTooltip?: string;
  disabled: boolean;
  onClick: () => void;
}

export const LockedButton: React.FC<LockedButtonProps> = ({
  children,
  lockedTooltip,
  disabled,
  onClick,
}) => {
  const button = (
    <TertiaryButton className="min-w-34 px-6 max-sm:w-full" disabled={disabled} onClick={onClick}>
      <span className="inline-flex items-center gap-1.5">
        {children}
        {!!lockedTooltip && <Icon name="lock" className="size-3.5 text-inherit" />}
      </span>
    </TertiaryButton>
  );

  if (!lockedTooltip) {
    return button;
  }

  return (
    <Tooltip className="max-sm:w-full" content={lockedTooltip}>
      {button}
    </Tooltip>
  );
};
