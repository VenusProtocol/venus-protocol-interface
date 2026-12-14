import BigNumber from 'bignumber.js';
import { jumpRateModelV2Abi, vBep20Abi } from 'libs/contracts';
import type { Address, PublicClient } from 'viem';

const twoKinksInterestRateModelAbi = [
  {
    type: 'function',
    name: 'KINK_1',
    inputs: [],
    outputs: [{ name: '', type: 'int256' }],
    stateMutability: 'view',
  },
] as const;

export interface GetSpokeInterestRateModelKinksInput {
  publicClient: PublicClient;
  vTokenAddresses: Address[];
}

export type GetSpokeInterestRateModelKinksOutput = {
  kinkPercentages: Record<string, number>;
};

export const getSpokeInterestRateModelKinks = async ({
  publicClient,
  vTokenAddresses,
}: GetSpokeInterestRateModelKinksInput): Promise<GetSpokeInterestRateModelKinksOutput> => {
  const interestRateModelResults = await publicClient.multicall({
    allowFailure: true,
    contracts: vTokenAddresses.map(address => ({
      address,
      abi: vBep20Abi,
      functionName: 'interestRateModel' as const,
    })),
  });

  const interestRateModelAddresses = interestRateModelResults.map(result =>
    result.status === 'success' ? result.result : undefined,
  );

  const uniqueInterestRateModelAddresses = [
    ...new Set(interestRateModelAddresses.filter((address): address is Address => !!address)),
  ];

  const [kinkResults, firstKinkResults] = await Promise.all([
    publicClient.multicall({
      allowFailure: true,
      contracts: uniqueInterestRateModelAddresses.map(address => ({
        address,
        abi: jumpRateModelV2Abi,
        functionName: 'kink' as const,
      })),
    }),
    publicClient.multicall({
      allowFailure: true,
      contracts: uniqueInterestRateModelAddresses.map(address => ({
        address,
        abi: twoKinksInterestRateModelAbi,
        functionName: 'KINK_1' as const,
      })),
    }),
  ]);

  const kinkMantissaByInterestRateModel = uniqueInterestRateModelAddresses.reduce<
    Record<string, bigint>
  >((acc, address, index) => {
    const kinkResult = kinkResults[index];
    const firstKinkResult = firstKinkResults[index];

    if (kinkResult.status === 'success') {
      acc[address] = kinkResult.result;
    } else if (firstKinkResult.status === 'success') {
      acc[address] = firstKinkResult.result;
    }

    return acc;
  }, {});

  const kinkPercentages = vTokenAddresses.reduce<Record<string, number>>(
    (acc, vTokenAddress, index) => {
      const interestRateModelAddress = interestRateModelAddresses[index];
      const kinkMantissa = interestRateModelAddress
        ? kinkMantissaByInterestRateModel[interestRateModelAddress]
        : undefined;

      if (kinkMantissa !== undefined) {
        acc[vTokenAddress.toLowerCase()] = new BigNumber(kinkMantissa.toString())
          .shiftedBy(-16)
          .toNumber();
      }

      return acc;
    },
    {},
  );

  return { kinkPercentages };
};
