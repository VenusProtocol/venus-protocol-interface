import { StatsSections } from '../StatsSections';
import { CollateralAtRiskSection } from './CollateralAtRiskSection';
import { DrawdownCalculator } from './DrawdownCalculator';
import { StablecoinDebtRisk } from './StablecoinDebtRisk';

export const Risk: React.FC = () => (
  <StatsSections>
    <CollateralAtRiskSection />
    <StablecoinDebtRisk />
    <DrawdownCalculator />
  </StatsSections>
);
