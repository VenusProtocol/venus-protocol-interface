import { screen } from '@testing-library/react';
import type { Mock } from 'vitest';

import { spokePools } from '__mocks__/models/spokePools';
import { xvs } from '__mocks__/models/tokens';
import { vXvs } from '__mocks__/models/vTokens';
import { useGetSpokePools } from 'clients/api';
import { useGetVTokens } from 'libs/tokens/hooks/useGetVTokens';
import { renderComponent } from 'testUtils/render';
import { truncateAddress } from 'utilities';
import { MarketToken, useRenderMarketToken } from '..';

vi.mock('libs/tokens/hooks/useGetVTokens', () => ({
  useGetVTokens: vi.fn(),
}));

const UNKNOWN_MARKET_ADDRESS = '0x1111111111111111111111111111111111111111';

const MarketTokenCell: React.FC<{ marketAddress: string }> = ({ marketAddress }) =>
  useRenderMarketToken()(marketAddress);

describe('MarketToken', () => {
  it('shows the label next to the token icon', () => {
    renderComponent(<MarketToken label="XVS (Pool)" token={xvs} />);

    expect(screen.getByText('XVS (Pool)')).toBeInTheDocument();
  });

  it('shows only the label when the token is unknown', () => {
    renderComponent(<MarketToken label="0x11...1111" />);

    expect(screen.getByText('0x11...1111')).toBeInTheDocument();
  });
});

describe('useRenderMarketToken', () => {
  beforeEach(() => {
    (useGetVTokens as Mock).mockReturnValue([vXvs]);
    (useGetSpokePools as Mock).mockReturnValue({ data: { spokePools } });
  });

  it('renders a core market with its symbol', () => {
    renderComponent(<MarketTokenCell marketAddress={vXvs.address} />);

    expect(screen.getByText(vXvs.underlyingToken.symbol)).toBeInTheDocument();
  });

  it('renders a spoke market with its pool name', () => {
    const [pool] = spokePools;
    const [asset] = pool.assets;

    renderComponent(<MarketTokenCell marketAddress={asset.vToken.address} />);

    expect(
      screen.getByText(`${asset.vToken.underlyingToken.symbol} (${pool.name})`),
    ).toBeInTheDocument();
  });

  it('renders an unknown market as a short address', () => {
    renderComponent(<MarketTokenCell marketAddress={UNKNOWN_MARKET_ADDRESS} />);

    expect(screen.getByText(truncateAddress(UNKNOWN_MARKET_ADDRESS))).toBeInTheDocument();
  });
});
