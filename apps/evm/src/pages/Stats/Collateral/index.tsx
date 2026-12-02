import { CollateralDebtPairsTable } from '../CollateralDebtPairsTable';
import { DebtByAssetChart } from '../DebtByAssetChart';
import { CollateralDeepDive } from './CollateralDeepDive';
import { DebtSpotlight } from './DebtSpotlight';

export const Collateral: React.FC = () => (
  <div className="flex flex-col gap-6 pb-12">
    <DebtByAssetChart side="borrowed" />
    <DebtByAssetChart side="collateral" />
    <CollateralDebtPairsTable />
    <DebtSpotlight />
    <CollateralDeepDive />
  </div>
);
