import { type RiskDashboardTopWalletsKind, useGetRiskDashboardTopWallets } from 'clients/api';
import { Card } from 'components';
import { useState } from 'react';
import { CardHeader } from '../../CardHeader';
import { TopCountButtonGroup } from '../../TopCountButtonGroup';
import { DEFAULT_TOP_COUNT } from '../../TopCountButtonGroup/constants';
import { TopAccountsTable } from '../TopAccountsTable';
import { TopWalletsTable } from '../TopWalletsTable';

export interface TopWalletsCardProps {
  kind: RiskDashboardTopWalletsKind;
  title: string;
}

export const TopWalletsCard: React.FC<TopWalletsCardProps> = ({ kind, title }) => {
  const [limit, setLimit] = useState(DEFAULT_TOP_COUNT);
  const { data } = useGetRiskDashboardTopWallets({ kind, limit });

  return (
    <Card className="p-4 sm:p-6">
      <CardHeader title={title} asOf={data?.asOf}>
        <TopCountButtonGroup count={limit} onCountChange={setLimit} />
      </CardHeader>

      <TopWalletsTable kind={kind} limit={limit} />
      <TopAccountsTable kind={kind} limit={limit} />
    </Card>
  );
};
