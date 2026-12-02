import { ButtonGroup } from 'components';
import { useTranslation } from 'libs/translations';
import { TOP_COUNTS } from './constants';

export interface TopCountButtonGroupProps {
  count: number;
  onCountChange: (count: number) => void;
}

export const TopCountButtonGroup: React.FC<TopCountButtonGroupProps> = ({
  count,
  onCountChange,
}) => {
  const { t } = useTranslation();

  return (
    <ButtonGroup
      buttonSize="sm"
      buttonLabels={TOP_COUNTS.map(topCount => t('statsPage.topCount', { topCount }))}
      activeButtonIndex={TOP_COUNTS.findIndex(topCount => topCount === count)}
      onButtonClick={index => onCountChange(TOP_COUNTS[index])}
    />
  );
};
