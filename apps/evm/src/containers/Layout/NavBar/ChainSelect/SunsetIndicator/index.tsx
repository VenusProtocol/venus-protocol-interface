import { cn } from '@venusprotocol/ui';
import { Icon, Tooltip } from 'components';
import { CHAIN_SUNSET_DATE } from 'constants/sunsetChains';
import { useHasHoverPointer } from 'hooks/responsive';
import { useTranslation } from 'libs/translations';
import { useSunsetModalStore } from '../sunsetModalStore';

export { SunsetModal } from './SunsetModal';

export interface SunsetIndicatorProps {
  interactive?: boolean;
  className?: string;
}

export const SunsetIndicator: React.FC<SunsetIndicatorProps> = ({
  interactive = true,
  className,
}) => {
  const { t } = useTranslation();
  const hasHoverPointer = useHasHoverPointer();
  const open = useSunsetModalStore(state => state.open);

  const handleClick = (e: React.MouseEvent) => {
    if (hasHoverPointer || !interactive) {
      return;
    }

    e.preventDefault();
    e.stopPropagation();
    open();
  };

  return (
    <Tooltip
      isHoverOnly
      disableHoverableContent
      contentClassName="pointer-events-none"
      className={cn('flex flex-none items-center justify-center', className)}
      content={t('layout.sunsetIndicator.tooltip', { date: CHAIN_SUNSET_DATE })}
    >
      <span onClick={handleClick} className="flex">
        <Icon name="sunset" className="size-5 text-caution" />
      </span>
    </Tooltip>
  );
};
