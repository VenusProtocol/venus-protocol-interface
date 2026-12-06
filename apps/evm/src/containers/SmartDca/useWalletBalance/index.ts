import { useGetBalanceOf } from 'clients/api';
import { NULL_ADDRESS } from 'constants/address';
import { useAccountAddress } from 'libs/wallet';
import type { Token } from 'types';
import { convertMantissaToTokens } from 'utilities';
import { generatePseudoRandomRefetchInterval } from 'utilities/generatePseudoRandomRefetchInterval';

const refetchInterval = generatePseudoRandomRefetchInterval();

export const useWalletBalance = ({ token }: { token: Token }) => {
  const { accountAddress } = useAccountAddress();

  const { data } = useGetBalanceOf(
    {
      accountAddress: accountAddress || NULL_ADDRESS,
      token,
    },
    { enabled: !!accountAddress, refetchInterval },
  );

  return data?.balanceMantissa
    ? convertMantissaToTokens({ value: data.balanceMantissa, token })
    : undefined;
};
