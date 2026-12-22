import { Toggle } from 'components';
import type { HideDustSide } from 'hooks/useHideDust';
import { useTranslation } from 'libs/translations';

export interface HideDustToggleProps {
  side: HideDustSide;
  value: boolean;
  onChange: (value: boolean) => void;
}

export const HideDustToggle: React.FC<HideDustToggleProps> = ({ side, value, onChange }) => {
  const { t } = useTranslation();

  return (
    <Toggle
      className="font-normal"
      label={t('account.marketBreakdown.hideDust.label')}
      tooltip={t('account.marketBreakdown.hideDust.tooltip')}
      aria-label={
        side === 'supply'
          ? t('account.marketBreakdown.hideDust.supplyAriaLabel')
          : t('account.marketBreakdown.hideDust.borrowAriaLabel')
      }
      value={value}
      onChange={(_event, checked) => onChange(checked)}
    />
  );
};
