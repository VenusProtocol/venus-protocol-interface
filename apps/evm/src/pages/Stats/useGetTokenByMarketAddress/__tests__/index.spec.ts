import type { Mock } from 'vitest';

import { vai } from '__mocks__/models/tokens';
import { vUsdc, vXvs } from '__mocks__/models/vTokens';
import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { useGetVTokens } from 'libs/tokens/hooks/useGetVTokens';
import { renderHook } from 'testUtils/render';
import { useGetTokenByMarketAddress } from '..';

vi.mock('libs/tokens/hooks/useGetVTokens', () => ({
  useGetVTokens: vi.fn(),
}));

const VAI_CONTROLLER_ADDRESS = '0x004065D34C6b18cE4370ced1CeBDE94865DbFAFE';

describe('useGetTokenByMarketAddress', () => {
  beforeEach(() => {
    (useGetVTokens as Mock).mockReturnValue([vXvs, vUsdc]);
    (useGetContractAddress as Mock).mockReturnValue({ address: VAI_CONTROLLER_ADDRESS });
  });

  it('maps each vToken address to its underlying token', () => {
    const { result } = renderHook(() => useGetTokenByMarketAddress());

    expect(result.current(vXvs.address)).toBe(vXvs.underlyingToken);
    expect(result.current(vUsdc.address)).toBe(vUsdc.underlyingToken);
  });

  it('accepts addresses that are not checksummed', () => {
    const { result } = renderHook(() => useGetTokenByMarketAddress());

    expect(result.current(vXvs.address.toLowerCase())).toBe(vXvs.underlyingToken);
  });

  it('maps the VAIController address to VAI', () => {
    const { result } = renderHook(() => useGetTokenByMarketAddress());

    expect(result.current(VAI_CONTROLLER_ADDRESS)).toEqual(vai);
  });

  it('skips VAI when the VAIController address is unknown', () => {
    (useGetContractAddress as Mock).mockReturnValue({ address: undefined });

    const { result } = renderHook(() => useGetTokenByMarketAddress());

    expect(result.current(VAI_CONTROLLER_ADDRESS)).toBeUndefined();
  });
});
