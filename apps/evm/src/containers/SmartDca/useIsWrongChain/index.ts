import { useAccountAddress, useAccountChainId, useChainId } from 'libs/wallet';

export const useIsWrongChain = () => {
  const { accountAddress } = useAccountAddress();
  const { chainId } = useChainId();
  const { chainId: accountChainId } = useAccountChainId();

  return !!accountAddress && accountChainId !== chainId;
};
