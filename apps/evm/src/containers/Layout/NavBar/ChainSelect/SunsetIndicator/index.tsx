import { cn } from '@venusprotocol/ui';
import { Icon, Tooltip } from 'components';
import { CHAIN_SUNSET_DATE } from 'constants/sunsetChains';
import { useTranslation } from 'libs/translations';

export { SunsetModal } from './SunsetModal';

export interface SunsetIndicatorProps {
  className?: string;
}

export const SunsetIndicator: React.FC<SunsetIndicatorProps> = ({ className }) => {
  const { t } = useTranslation();

  return (
    <Tooltip
      isHoverOnly
      className={cn('flex flex-none items-center justify-center', className)}
      content={t('layout.sunsetIndicator.tooltip', { date: CHAIN_SUNSET_DATE })}
    >
      <Icon name="sunset" className="size-5 text-caution" />
    </Tooltip>
  );
};
