import { renderComponent } from 'testUtils/render';
import { ChainId, type ProposalAction } from 'types';
import { encodeAbiParameters, parseAbiParameters } from 'viem';
import { ReadableActionSignature } from '..';

const fakeTarget = '0x2Ce1d0ffd7e869d9df33e28552b12DdDed326706';

const baseAction: ProposalAction = {
  actionIndex: 0,
  signature: '',
  callData: '0x',
  target: fakeTarget,
  value: '0',
};

const renderAction = (action: Partial<ProposalAction>, chainId = ChainId.BSC_TESTNET) =>
  renderComponent(
    <ReadableActionSignature action={{ ...baseAction, ...action }} chainId={chainId} />,
  ).container.textContent;

describe('ReadableActionSignature', () => {
  it('displays the amount and recipient of a native token transfer', () => {
    expect(renderAction({ value: '15847500000000000000000' })).toBe(
      `Transfer 15,847.5 BNB to ${fakeTarget}`,
    );
  });

  it('uses the native token of the chain the action is executed on', () => {
    expect(renderAction({ value: '1000000000000000000' }, ChainId.SEPOLIA)).toBe(
      `Transfer 1 ETH to ${fakeTarget}`,
    );
  });

  it('displays a verified function call', () => {
    expect(
      renderAction({
        signature: 'setName(string)',
        callData: encodeAbiParameters(parseAbiParameters('string'), ['Venus']),
      }),
    ).toBe(`${fakeTarget}.setName("Venus")`);
  });

  it('displays the native token amount sent with a function call', () => {
    expect(renderAction({ signature: 'deposit()', value: '35000000000000000000' })).toBe(
      `${fakeTarget}.deposit() (value: 35 BNB)`,
    );
  });

  it('displays a message with the raw data when an action is not recognized', () => {
    expect(renderAction({ callData: '0xffffffff01' })).toBe(
      `${fakeTarget} unverified call: 0xffffffff01`,
    );
  });
});
