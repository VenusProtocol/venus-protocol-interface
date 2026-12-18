import type { Mock } from 'vitest';

import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { renderHook } from 'testUtils/render';
import { useGetVaiMarketAddress } from '..';

vi.mock('hooks/useGetContractAddress', () => ({
  useGetContractAddress: vi.fn(),
}));

describe('useGetVaiMarketAddress', () => {
  it('returns the checksummed VAIController address', () => {
    (useGetContractAddress as Mock).mockReturnValue({
      address: '0x004065d34c6b18ce4370ced1cebde94865dbfafe',
    });

    const { result } = renderHook(() => useGetVaiMarketAddress());

    expect(result.current).toBe('0x004065D34C6b18cE4370ced1CeBDE94865DbFAFE');
  });

  it.each([undefined, '0xfakeVaiControllerContractAddress'])(
    'returns undefined for the address %s',
    address => {
      (useGetContractAddress as Mock).mockReturnValue({ address });

      const { result } = renderHook(() => useGetVaiMarketAddress());

      expect(result.current).toBeUndefined();
    },
  );
});
