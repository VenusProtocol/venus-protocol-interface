import { CollateralAtRiskSection } from './CollateralAtRiskSection';
import { DrawdownCalculator } from './DrawdownCalculator';
import { PriceShockSimulator } from './PriceShockSimulator';
import { StablecoinDebtRisk } from './StablecoinDebtRisk';

export const Risk: React.FC = () => (
  <div className="flex flex-col gap-6 pb-12">
    <CollateralAtRiskSection />
    <StablecoinDebtRisk />
    <DrawdownCalculator />
    <PriceShockSimulator />
  </div>
);
