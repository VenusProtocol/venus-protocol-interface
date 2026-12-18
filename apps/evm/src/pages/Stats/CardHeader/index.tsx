import { cn } from '@venusprotocol/ui';

import type { ApiRiskDashboardAsOf } from 'clients/api';
import { UpdatedAtLabel } from '../UpdatedAtLabel';

export interface CardHeaderProps {
  title: string;
  asOf?: ApiRiskDashboardAsOf | null;
  children?: React.ReactNode;
  className?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({ title, asOf, children, className }) => (
  <div className={cn('mb-4 flex flex-wrap items-center justify-between gap-2', className)}>
    <div>
      <h2 className="text-lg">{title}</h2>
      <UpdatedAtLabel asOf={asOf} />
    </div>
    {children}
  </div>
);
