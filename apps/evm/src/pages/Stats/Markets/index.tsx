import { CollateralDebtPairsTable } from '../CollateralDebtPairsTable';
import { DebtByBorrowedAssetChart } from '../DebtByBorrowedAssetChart';
import { EModeTable } from '../EModeTable';
import { MarketsTable } from '../MarketsTable';
import { RiskParametersTable } from '../RiskParametersTable';
import { StatsSections } from '../StatsSections';
import { TransactionsVolume } from '../TransactionsVolume';

export const Markets: React.FC = () => (
  <StatsSections>
    <MarketsTable />
    <RiskParametersTable />
    <EModeTable />
    <TransactionsVolume />
    <DebtByBorrowedAssetChart />
    <CollateralDebtPairsTable />
  </StatsSections>
);
