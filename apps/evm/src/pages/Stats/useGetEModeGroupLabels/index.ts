import { useMemo } from 'react';

import { useGetRiskDashboardEModePools } from 'clients/api';

export const NO_EMODE_GROUP_ID = '0';

export const useGetEModeGroupLabels = () => {
  const { data } = useGetRiskDashboardEModePools();

  return useMemo(
    () => new Map(data?.settings.map(setting => [setting.poolId, setting.label])),
    [data],
  );
};
