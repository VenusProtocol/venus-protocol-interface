import type { Mock } from 'vitest';

import { spokePools } from '__mocks__/models/spokePools';
import { vUsdc, vXvs } from '__mocks__/models/vTokens';
import { useGetSpokePools } from 'clients/api';
import { useGetVTokens } from 'libs/tokens/hooks/useGetVTokens';
import { renderHook } from 'testUtils/render';
import { getAddress } from 'viem';
import { useGetMarketLabel } from '..';

vi.mock('libs/tokens/hooks/useGetVTokens', () => ({
  useGetVTokens: vi.fn(),
}));

vi.mock('../../useGetVaiMarketAddress', () => ({
  useGetVaiMarketAddress: () => VAI_CONTROLLER_ADDRESS,
}));

const VAI_CONTROLLER_ADDRESS = '0x004065D34C6b18cE4370ced1CeBDE94865DbFAFE';

const UNKNOWN_MARKET_ADDRESS = '0xd43e18D5568E544aA98b2EB1f3039f4a24267B7c';

describe('useGetMarketLabel', () => {
  beforeEach(() => {
    (useGetVTokens as Mock).mockReturnValue([vXvs, vUsdc]);
  });

  it('labels each market with its asset symbol, and adds the pool name for spoke markets', () => {
    (useGetSpokePools as Mock).mockReturnValue({ data: { spokePools } });
    const [pool] = spokePools;
    const [asset] = pool.assets;

    const { result } = renderHook(() => useGetMarketLabel());

    expect(result.current(getAddress(vXvs.address))).toBe(vXvs.underlyingToken.symbol);
    expect(result.current(getAddress(asset.vToken.address))).toBe(
      `${asset.vToken.underlyingToken.symbol} (${pool.name})`,
    );
  });

  it('uses the plain symbol when a spoke market is also a vToken', () => {
    const [pool] = spokePools;
    const [asset] = pool.assets;
    (useGetVTokens as Mock).mockReturnValue([asset.vToken]);
    (useGetSpokePools as Mock).mockReturnValue({ data: { spokePools } });

    const { result } = renderHook(() => useGetMarketLabel());

    expect(result.current(getAddress(asset.vToken.address))).toBe(
      asset.vToken.underlyingToken.symbol,
    );
  });

  it('labels the delisted UST and LUNA markets with their symbols', () => {
    (useGetSpokePools as Mock).mockReturnValue({ data: undefined });

    const { result } = renderHook(() => useGetMarketLabel());

    expect(result.current('0x78366446547d062f45b4c0f320cdaa6d710d87bb')).toBe('UST');
    expect(result.current('0xb91a659e88b51474767cd97ef3196a3e7cedd2c8')).toBe('LUNA');
  });

  it('labels the VAIController address as VAI', () => {
    (useGetSpokePools as Mock).mockReturnValue({ data: undefined });

    const { result } = renderHook(() => useGetMarketLabel());

    expect(result.current(VAI_CONTROLLER_ADDRESS)).toBe('VAI');
  });

  it('reads a lowercase address and returns a chart key that is not an address as it is', () => {
    (useGetSpokePools as Mock).mockReturnValue({ data: { spokePools } });
    const [pool] = spokePools;
    const [asset] = pool.assets;

    const { result } = renderHook(() => useGetMarketLabel());

    expect(result.current(asset.vToken.address.toLowerCase())).toBe(
      `${asset.vToken.underlyingToken.symbol} (${pool.name})`,
    );
    expect(result.current('others')).toBe('others');
  });

  it('shows a short address for an unknown market, for example while the spoke pools load', () => {
    (useGetSpokePools as Mock).mockReturnValue({ data: undefined });

    const { result } = renderHook(() => useGetMarketLabel());

    expect(result.current(UNKNOWN_MARKET_ADDRESS)).toBe('0xd4...7B7c');
  });
});
