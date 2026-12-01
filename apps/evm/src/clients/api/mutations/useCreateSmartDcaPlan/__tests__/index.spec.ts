import BigNumber from 'bignumber.js';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { queryClient } from 'clients/api/queryClient';
import FunctionKey from 'constants/functionKey';
import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { useSendTransaction } from 'hooks/useSendTransaction';
import { renderHook } from 'testUtils/render';

import { useCreateSmartDcaPlan } from '..';

vi.mock('libs/contracts');

const fakeSmartDcaAddress = '0x3066D1E43F56d908A292B5C4B9D0d38Eb7091515';

describe('useCreateSmartDcaPlan', () => {
  beforeEach(() => {
    (useGetContractAddress as Mock).mockImplementation(() => ({ address: fakeSmartDcaAddress }));
  });

  it('creates a plan for the connected account and refreshes Smart DCA data', async () => {
    renderHook(() => useCreateSmartDcaPlan(), { accountAddress: fakeAccountAddress });

    const { fn, onConfirmed, options } = (useSendTransaction as Mock).mock.calls[0][0];

    expect(options).toEqual({ waitForConfirmation: true });
    expect(
      await fn({ pairId: 3, amountMantissa: new BigNumber('120000000'), buys: 12 }),
    ).toMatchObject({
      address: fakeSmartDcaAddress,
      functionName: 'createPlan',
      args: [3, 120000000n, 12, fakeAccountAddress],
    });

    onConfirmed();

    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({
      queryKey: [FunctionKey.GET_SMART_DCA_PLANS],
    });
  });
});
