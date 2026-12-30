import type { Address, PublicClient, SimulateContractParameters } from 'viem';

import type { smartDcaAbi } from 'libs/contracts';
import { VError } from 'libs/errors';

export interface ThrowSmartDcaRevertInput {
  publicClient: PublicClient;
  accountAddress?: Address;
  call: Pick<
    SimulateContractParameters<typeof smartDcaAbi>,
    'abi' | 'address' | 'functionName' | 'args'
  >;
}

export const throwSmartDcaRevert = async ({
  publicClient,
  accountAddress,
  call,
}: ThrowSmartDcaRevertInput) => {
  await publicClient.simulateContract({ ...call, account: accountAddress });

  throw new VError({ type: 'unexpected', code: 'somethingWentWrong' });
};
