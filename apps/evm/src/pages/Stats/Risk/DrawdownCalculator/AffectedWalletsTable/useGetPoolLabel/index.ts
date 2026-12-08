import { useCallback, useMemo } from 'react';

import { useGetSpokePools } from 'clients/api';
import { useChain } from 'hooks/useChain';
import { useTranslation } from 'libs/translations';
import { areAddressesEqual, truncateAddress } from 'utilities';
import { getAddress } from 'viem';

export const useGetPoolLabel = () => {
  const { t } = useTranslation();
  const { corePoolComptrollerContractAddress } = useChain();
  const { data } = useGetSpokePools();

  const spokePoolNameByComptrollerAddress = useMemo(
    () => new Map(data?.spokePools.map(pool => [getAddress(pool.comptrollerAddress), pool.name])),
    [data],
  );

  return useCallback(
    (comptrollerAddress: string) => {
      if (areAddressesEqual(comptrollerAddress, corePoolComptrollerContractAddress)) {
        return t('statsPage.risk.affectedWallets.corePool');
      }

      return (
        spokePoolNameByComptrollerAddress.get(getAddress(comptrollerAddress)) ||
        truncateAddress(comptrollerAddress)
      );
    },
    [t, corePoolComptrollerContractAddress, spokePoolNameByComptrollerAddress],
  );
};
