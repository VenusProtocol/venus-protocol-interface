import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { getAddress, isAddress } from 'viem';

// The API uses the VAIController address as the market address of VAI debt
export const useGetVaiMarketAddress = () => {
  const { address: vaiControllerAddress } = useGetContractAddress({ name: 'VaiController' });

  // An address that is not valid gives no VAI market, and the page continues to work
  return vaiControllerAddress && isAddress(vaiControllerAddress, { strict: false })
    ? getAddress(vaiControllerAddress)
    : undefined;
};
