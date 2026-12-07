import type { Mock } from 'vitest';

import { spokePools } from '__mocks__/models/spokePools';
import { vXvs } from '__mocks__/models/vTokens';
import { useGetSpokePools } from 'clients/api';
import { useGetVTokens } from 'libs/tokens/hooks/useGetVTokens';
import { renderHook } from 'testUtils/render';
import { getAddress } from 'viem';
import { useGetMarketTokens } from '..';

vi.mock('libs/tokens/hooks/useGetVTokens', () => ({
  useGetVTokens: vi.fn(),
}));

describe('useGetMarketTokens', () => {
  it('maps core and spoke markets to their underlying token', () => {
    (useGetVTokens as Mock).mockReturnValue([vXvs]);
    (useGetSpokePools as Mock).mockReturnValue({ data: { spokePools } });
    const [spokeAsset] = spokePools[0].assets;

    const { result } = renderHook(() => useGetMarketTokens());

    expect(result.current.get(getAddress(vXvs.address))).toBe(vXvs.underlyingToken);
    expect(result.current.get(getAddress(spokeAsset.vToken.address))).toBe(
      spokeAsset.vToken.underlyingToken,
    );
  });

  it('uses the core token when a spoke market has the same address', () => {
    const [spokeAsset] = spokePools[0].assets;
    const coreVToken = { ...vXvs, address: spokeAsset.vToken.address };
    (useGetVTokens as Mock).mockReturnValue([coreVToken]);
    (useGetSpokePools as Mock).mockReturnValue({ data: { spokePools } });

    const { result } = renderHook(() => useGetMarketTokens());

    expect(result.current.get(getAddress(spokeAsset.vToken.address))).toBe(
      coreVToken.underlyingToken,
    );
  });
});
