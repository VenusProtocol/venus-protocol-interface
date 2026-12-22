import { SectionErrorBoundary } from 'components';
import { Children } from 'react';

import { MarketLabelAxisWidthProvider } from '../MarketLabelAxisWidthProvider';

export interface StatsSectionsProps {
  children: React.ReactNode;
}

// If a section fails, it shows its error and the other sections remain
export const StatsSections: React.FC<StatsSectionsProps> = ({ children }) => (
  <MarketLabelAxisWidthProvider>
    <div className="flex flex-col gap-6 pb-12">
      {Children.map(children, child => (
        <SectionErrorBoundary>{child}</SectionErrorBoundary>
      ))}
    </div>
  </MarketLabelAxisWidthProvider>
);
