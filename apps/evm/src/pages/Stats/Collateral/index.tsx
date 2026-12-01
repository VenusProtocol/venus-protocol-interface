import { CollateralDebtPairsTable } from '../CollateralDebtPairsTable';
import { DebtByAssetChart } from '../DebtByAssetChart';
import { StatsSections } from '../StatsSections';
import { CollateralDeepDive } from './CollateralDeepDive';
import { DebtSpotlight } from './DebtSpotlight';

export const Collateral: React.FC = () => (
  <StatsSections>
    <DebtByAssetChart side="borrowed" />
    <DebtByAssetChart side="collateral" />
    <CollateralDebtPairsTable />
    <DebtSpotlight />
    <CollateralDeepDive />
  </StatsSections>
);
