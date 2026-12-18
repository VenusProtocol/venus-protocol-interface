import { ButtonGroup } from 'components';
import { useTranslation } from 'libs/translations';
import { HISTORY_PERIODS } from './constants';

export interface HistoryPeriodButtonGroupProps {
  days: number;
  onDaysChange: (days: number) => void;
}

export const HistoryPeriodButtonGroup: React.FC<HistoryPeriodButtonGroupProps> = ({
  days,
  onDaysChange,
}) => {
  const { t } = useTranslation();

  return (
    <ButtonGroup
      buttonSize="sm"
      buttonLabels={HISTORY_PERIODS.map(period => t(period.labelKey))}
      activeButtonIndex={HISTORY_PERIODS.findIndex(period => period.days === days)}
      onButtonClick={index => onDaysChange(HISTORY_PERIODS[index].days)}
    />
  );
};
