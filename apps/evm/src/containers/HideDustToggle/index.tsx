import { InfoIcon, Toggle } from 'components';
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
    <div className="inline-flex items-center gap-x-2 font-normal">
      <span className="text-secondary whitespace-nowrap text-sm">
        {t('account.marketBreakdown.hideDust.label')}
      </span>

      <InfoIcon tooltip={t('account.marketBreakdown.hideDust.tooltip')} />

      <Toggle
        aria-label={
          side === 'supply'
            ? t('account.marketBreakdown.hideDust.supplyAriaLabel')
            : t('account.marketBreakdown.hideDust.borrowAriaLabel')
        }
        value={value}
        onChange={(_event, checked) => onChange(checked)}
      />
    </div>
  );
};
