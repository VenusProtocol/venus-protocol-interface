import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { getAddress } from 'viem';

// The API uses the VAIController address as the market address of VAI debt
export const useGetVaiMarketAddress = () => {
  const { address: vaiControllerAddress } = useGetContractAddress({ name: 'VaiController' });

  return vaiControllerAddress && getAddress(vaiControllerAddress);
};
