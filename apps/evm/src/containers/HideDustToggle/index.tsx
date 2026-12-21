import { Toggle } from 'components';
import { useTranslation } from 'libs/translations';

export interface HideDustToggleProps {
  value: boolean;
  onChange: (value: boolean) => void;
}

export const HideDustToggle: React.FC<HideDustToggleProps> = ({ value, onChange }) => {
  const { t } = useTranslation();

  return (
    <Toggle
      className="font-normal"
      label={t('account.marketBreakdown.hideDust.label')}
      tooltip={t('account.marketBreakdown.hideDust.tooltip')}
      value={value}
      onChange={(_event, checked) => onChange(checked)}
    />
  );
};
