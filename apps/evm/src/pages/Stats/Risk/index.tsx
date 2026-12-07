import { StatsSections } from '../StatsSections';
import { CollateralAtRiskSection } from './CollateralAtRiskSection';
import { DrawdownCalculator } from './DrawdownCalculator';
import { PriceShockSimulator } from './PriceShockSimulator';
import { StablecoinDebtRisk } from './StablecoinDebtRisk';

export const Risk: React.FC = () => (
  <StatsSections>
    <CollateralAtRiskSection />
    <StablecoinDebtRisk />
    <DrawdownCalculator />
    <PriceShockSimulator />
  </StatsSections>
);
