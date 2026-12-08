import { cn } from '@venusprotocol/ui';

export interface ChartLegendItem {
  key: string;
  label: string;
  color: string;
}

export interface ChartLegendProps {
  items: ChartLegendItem[];
  className?: string;
}

export const ChartLegend: React.FC<ChartLegendProps> = ({ items, className }) => (
  <div className={cn('flex flex-wrap gap-x-4 gap-y-2', className)}>
    {items.map(item => {
      const bgColor = item.color;

      return (
        <div key={item.key} className="flex items-center gap-2">
          <span
            className="inline-block w-2 h-2 rounded-full"
            style={{ backgroundColor: `${bgColor}` }}
          />
          <span className="text-b2r text-secondary">{item.label}</span>
        </div>
      );
    })}
  </div>
);
