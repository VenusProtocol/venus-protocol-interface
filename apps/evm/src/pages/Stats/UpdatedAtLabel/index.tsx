import { cn } from '@venusprotocol/ui';

import type { ApiRiskDashboardAsOf } from 'clients/api';
import { useTranslation } from 'libs/translations';

export interface UpdatedAtLabelProps {
  asOf?: ApiRiskDashboardAsOf | null;
  className?: string;
}

export const UpdatedAtLabel: React.FC<UpdatedAtLabelProps> = ({ asOf, className }) => {
  const { t } = useTranslation();

  if (!asOf) {
    return null;
  }

  return (
    <p className={cn('text-b2r text-secondary', className)}>
      {t('statsPage.updatedAt', { date: new Date(asOf.blockTimestamp) })}
    </p>
  );
};
