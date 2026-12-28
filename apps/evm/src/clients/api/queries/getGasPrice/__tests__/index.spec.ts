import type { PublicClient } from 'viem';
import { getGasPrice } from '..';

describe('getGasPrice', () => {
  it('returns the current gas price on success', async () => {
    const fakePublicClient = {
      getGasPrice: vi.fn(async () => 50000000n),
    } as unknown as PublicClient;

    const { gasPriceMantissa } = await getGasPrice({ publicClient: fakePublicClient });

    expect(gasPriceMantissa.toFixed()).toBe('50000000');
  });
});
