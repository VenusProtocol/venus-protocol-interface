import { useCallback, useMemo } from 'react';

import { useGetSpokePools } from 'clients/api';
import { useChain } from 'hooks/useChain';
import { useTranslation } from 'libs/translations';
import { areAddressesEqual, truncateAddress } from 'utilities';
import { getAddress } from 'viem';
import { NO_EMODE_GROUP_ID, useGetEModeGroupLabels } from '../../useGetEModeGroupLabels';

export const useGetPoolLabel = () => {
  const { t } = useTranslation();
  const { corePoolComptrollerContractAddress } = useChain();
  const { data } = useGetSpokePools();
  const eModeGroupLabels = useGetEModeGroupLabels();

  const spokePoolNameByComptrollerAddress = useMemo(
    () => new Map(data?.spokePools.map(pool => [getAddress(pool.comptrollerAddress), pool.name])),
    [data],
  );

  return useCallback(
    (comptrollerAddress: string, emodePoolId = NO_EMODE_GROUP_ID) => {
      if (!areAddressesEqual(comptrollerAddress, corePoolComptrollerContractAddress)) {
        return (
          spokePoolNameByComptrollerAddress.get(getAddress(comptrollerAddress)) ||
          truncateAddress(comptrollerAddress)
        );
      }

      if (emodePoolId === NO_EMODE_GROUP_ID) {
        return t('statsPage.risk.pools.corePool');
      }

      return t('statsPage.risk.pools.coreEModeGroup', {
        eModeGroupName: eModeGroupLabels.get(emodePoolId) ?? emodePoolId,
      });
    },
    [t, corePoolComptrollerContractAddress, spokePoolNameByComptrollerAddress, eModeGroupLabels],
  );
};
