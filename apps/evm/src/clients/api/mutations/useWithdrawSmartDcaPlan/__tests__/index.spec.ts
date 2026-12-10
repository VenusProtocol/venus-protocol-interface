import { maxUint256 } from 'viem';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { useSendTransaction } from 'hooks/useSendTransaction';
import { renderHook } from 'testUtils/render';

import { useWithdrawSmartDcaPlan } from '..';

vi.mock('libs/contracts');

const fakeSmartDcaAddress = '0x3066D1E43F56d908A292B5C4B9D0d38Eb7091515';

describe('useWithdrawSmartDcaPlan', () => {
  beforeEach(() => {
    (useGetContractAddress as Mock).mockImplementation(() => ({ address: fakeSmartDcaAddress }));
  });

  it('withdraws everything bought to the chosen destination', async () => {
    renderHook(() => useWithdrawSmartDcaPlan(), { accountAddress: fakeAccountAddress });

    const { fn } = (useSendTransaction as Mock).mock.calls[0][0];

    expect(await fn({ planId: '9', destination: 'core' })).toMatchObject({
      functionName: 'withdrawBought',
      args: [9n, maxUint256, true, fakeAccountAddress],
    });
    expect(await fn({ planId: '9', destination: 'wallet' })).toMatchObject({
      args: [9n, maxUint256, false, fakeAccountAddress],
    });
  });
});
