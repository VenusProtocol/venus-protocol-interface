import { CollateralDebtPairsTable } from '../CollateralDebtPairsTable';
import { DebtByBorrowedAssetChart } from '../DebtByBorrowedAssetChart';
import { EModeTable } from '../EModeTable';
import { MarketsTable } from '../MarketsTable';
import { RiskParametersTable } from '../RiskParametersTable';
import { TransactionsVolume } from '../TransactionsVolume';

export const Markets: React.FC = () => (
  <div className="flex flex-col gap-6 pb-12">
    <MarketsTable />
    <RiskParametersTable />
    <EModeTable />
    <TransactionsVolume />
    <DebtByBorrowedAssetChart />
    <CollateralDebtPairsTable />
  </div>
);
