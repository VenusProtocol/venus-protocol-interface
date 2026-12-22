import { screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { truncateAddress } from 'utilities';
import { WalletAddressLink } from '..';

const walletAddress = '0x7546966122E636A601a3eA4497d3509F160771d8';

describe('WalletAddressLink', () => {
  it('links the shortened address to its DeBank profile in a new tab', () => {
    renderComponent(<WalletAddressLink address={walletAddress} />);

    const link = screen.getByRole('link', { name: truncateAddress(walletAddress) });
    expect(link).toHaveAttribute('href', `https://debank.com/profile/${walletAddress}`);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
