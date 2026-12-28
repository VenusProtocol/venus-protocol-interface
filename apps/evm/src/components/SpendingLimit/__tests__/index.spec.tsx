import { fireEvent, screen, waitFor } from '@testing-library/react';
import BigNumber from 'bignumber.js';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { xvs } from '__mocks__/models/tokens';
import { useSwitchChain } from 'libs/wallet';
import { renderComponent } from 'testUtils/render';
import { ChainId } from 'types';

import { SpendingLimit } from '..';

const switchChainMock = vi.fn();
const onRevokeMock = vi.fn();

const renderSpendingLimit = ({ accountChainId }: { accountChainId: ChainId }) =>
  renderComponent(
    <SpendingLimit
      token={xvs}
      onRevoke={onRevokeMock}
      isRevokeLoading={false}
      walletBalanceTokens={new BigNumber(100)}
      walletSpendingLimitTokens={new BigNumber(10)}
    />,
    { accountAddress: fakeAccountAddress, accountChainId, chainId: ChainId.BSC_TESTNET },
  );

describe('SpendingLimit', () => {
  beforeEach(() => {
    (useSwitchChain as Mock).mockReturnValue({ switchChain: switchChainMock });
  });

  it('revokes the spending limit when the wallet is on the chain of the page', async () => {
    renderSpendingLimit({ accountChainId: ChainId.BSC_TESTNET });

    fireEvent.click(screen.getByRole('button'));

    await waitFor(() => expect(onRevokeMock).toHaveBeenCalledTimes(1));
    expect(switchChainMock).not.toHaveBeenCalled();
  });

  it('asks to switch chain instead of revoking when the wallet is on another chain', () => {
    renderSpendingLimit({ accountChainId: ChainId.ETHEREUM });

    fireEvent.click(screen.getByRole('button'));

    expect(switchChainMock).toHaveBeenCalledWith({ chainId: ChainId.BSC_TESTNET });
    expect(onRevokeMock).not.toHaveBeenCalled();
  });
});
