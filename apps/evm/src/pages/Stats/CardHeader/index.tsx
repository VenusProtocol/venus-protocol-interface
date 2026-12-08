import { cn } from '@venusprotocol/ui';

export interface CardHeaderProps {
  title: string;
  children?: React.ReactNode;
  className?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({ title, children, className }) => (
  <div className={cn('mb-4 flex flex-wrap items-center justify-between gap-2', className)}>
    <h2 className="text-lg">{title}</h2>
    {children}
  </div>
);
