import { cn } from '@venusprotocol/ui';

import type { ApiRiskDashboardAsOf } from 'clients/api';
import { useTranslation } from 'libs/translations';

export interface UpdatedAtLabelProps {
  asOf?: ApiRiskDashboardAsOf | null;
  className?: string;
  isLoading?: boolean;
}

export const UpdatedAtLabel: React.FC<UpdatedAtLabelProps> = ({
  asOf,
  className,
  isLoading = false,
}) => {
  const { t } = useTranslation();

  if (!asOf && isLoading) {
    return <div className={cn('h-4.5', className)} />;
  }

  if (!asOf) {
    return null;
  }

  return (
    <p className={cn('text-b2r text-secondary', className)}>
      {t('statsPage.updatedAt', { date: new Date(asOf.blockTimestamp) })}
    </p>
  );
};
