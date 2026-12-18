import { Button, cn } from '@venusprotocol/ui';
import { Dropdown, Icon, TokenIcon } from 'components';
import { GatedAssetAcknowledgementModal } from 'containers/GatedAssetAcknowledgementModal';
import { useBreakpointUp } from 'hooks/responsive';
import { useUserChainSettings } from 'hooks/useUserChainSettings';
import { useTranslation } from 'libs/translations';
import { useState } from 'react';

import { Panel } from './Panel';
import type { CollateralOption } from './types';

export type { CollateralOption } from './types';

export interface CollateralSelectProps {
  options: CollateralOption[];
  value: CollateralOption;
  onChange: (option: CollateralOption) => void;
}

export const CollateralSelect: React.FC<CollateralSelectProps> = ({ options, value, onChange }) => {
  const { t } = useTranslation();
  const isMdOrUp = useBreakpointUp('md');
  const [userChainSettings] = useUserChainSettings();
  const [pendingOption, setPendingOption] = useState<CollateralOption>();

  return (
    <>
      <Dropdown
        menuTitle={isMdOrUp ? undefined : t('lite.collateralSelect.title')}
        menuClassName="w-max min-w-80 overflow-hidden"
        renderMenuInPortal
        optionsDom={({ setIsDropdownOpen }) => (
          <Panel
            options={options}
            value={value}
            onSelect={option => {
              setIsDropdownOpen(false);

              if (option.asset.isGated && !userChainSettings.doNotShowGatedAssetModal) {
                setPendingOption(option);
                return;
              }

              onChange(option);
            }}
          />
        )}
      >
        {({ isDropdownOpen, handleToggleDropdown }) => (
          <Button
            variant="secondary"
            aria-label={t('lite.collateralSelect.ariaLabel')}
            onClick={handleToggleDropdown}
            className={cn('h-9 px-3', isDropdownOpen && 'border-brand')}
            contentClassName="gap-x-2 text-b1s"
          >
            <TokenIcon token={value.token} />
            <span>{value.token.symbol}</span>
            <Icon
              name="chevronDown"
              className={cn('size-3 text-secondary', isDropdownOpen && 'rotate-180')}
            />
          </Button>
        )}
      </Dropdown>

      {pendingOption && (
        <GatedAssetAcknowledgementModal
          onAccept={() => {
            onChange(pendingOption);
            setPendingOption(undefined);
          }}
          onReject={() => setPendingOption(undefined)}
        />
      )}
    </>
  );
};
