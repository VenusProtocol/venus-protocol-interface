import { cn } from '@venusprotocol/ui';

import { useTranslation } from 'libs/translations';

import { PeriodChip } from '../PeriodChip';

export interface PausedNoticeProps {
  className?: string;
}

export const PausedNotice: React.FC<PausedNoticeProps> = ({ className }) => {
  const { t } = useTranslation();

  return (
    <p
      role="status"
      className={cn('flex flex-wrap items-center gap-3 text-sm text-secondary', className)}
    >
      <PeriodChip variant="neutral">{t('smartDca.period.paused')}</PeriodChip>
      <span aria-hidden className="h-3.5 border-l border-default" />
      <span>{t('smartDca.period.allActionsPaused')}</span>
    </p>
  );
};
