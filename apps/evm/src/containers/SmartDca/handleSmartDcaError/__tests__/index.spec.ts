import type { ReactElement } from 'react';
import {
  ContractFunctionExecutionError,
  ContractFunctionRevertedError,
  type Hex,
  UserRejectedRequestError,
  concat,
  encodeAbiParameters,
  encodeErrorResult,
  zeroAddress,
} from 'viem';
import type { Mock } from 'vitest';

import { busd, xvs } from '__mocks__/models/tokens';
import { invalidateSmartDcaQueryKeys } from 'clients/api/mutations/invalidateSmartDcaQueries/invalidateSmartDcaQueryKeys';
import { isolatedPoolComptrollerAbi, liquidityHubAbi, smartDcaAbi } from 'libs/contracts';
import { displayNotification } from 'libs/notifications';
import type { SmartDcaPair } from 'types';

import { handleSmartDcaError } from '..';

vi.mock('libs/notifications');
vi.mock('libs/errors/logError', () => ({ logError: vi.fn() }));
vi.mock('clients/api/mutations/invalidateSmartDcaQueries/invalidateSmartDcaQueryKeys', () => ({
  invalidateSmartDcaQueryKeys: vi.fn(),
}));

const pair = { stableToken: busd, assetToken: xvs } as SmartDcaPair;

const buildRevert = (data: Hex) =>
  new ContractFunctionExecutionError(
    new ContractFunctionRevertedError({ abi: smartDcaAbi, data, functionName: 'createPlan' }),
    {
      abi: smartDcaAbi,
      functionName: 'createPlan',
      args: [1, 20000000n, 2, zeroAddress],
      contractAddress: zeroAddress,
    },
  );

const getFriendlyPhrase = () =>
  (
    (displayNotification as Mock).mock.calls[0][0].description as ReactElement<{
      friendlyPhrase: string;
    }>
  ).props.friendlyPhrase;

const pausedData = concat([
  '0x08c379a0',
  encodeAbiParameters([{ type: 'string' }], ['Pausable: paused']),
]);

const supplyCapData = encodeErrorResult({
  abi: isolatedPoolComptrollerAbi,
  errorName: 'SupplyCapExceeded',
  args: [zeroAddress, 1n],
});

const actionPausedData = encodeErrorResult({
  abi: isolatedPoolComptrollerAbi,
  errorName: 'ActionPaused',
  args: [zeroAddress, 1],
});

const hubLiquidityData = encodeErrorResult({
  abi: liquidityHubAbi,
  errorName: 'HubInsufficientLiquidity',
  args: [1n, 2n],
});

describe('handleSmartDcaError', () => {
  it('reports a paused contract and refreshes Smart DCA', () => {
    handleSmartDcaError({ error: buildRevert(pausedData), action: 'deposit', pair });

    expect(getFriendlyPhrase()).toBe('Smart DCA is paused');
    expect(invalidateSmartDcaQueryKeys).toHaveBeenCalledTimes(1);
  });

  it('reports a market that cannot take deposits', () => {
    handleSmartDcaError({ error: buildRevert(supplyCapData), action: 'deposit', pair });

    expect(getFriendlyPhrase()).toBe(`Deposits of ${busd.symbol} are temporarily unavailable.`);
  });

  it('reports a market that cannot pay out, naming the asset market', () => {
    handleSmartDcaError({ error: buildRevert(actionPausedData), action: 'withdraw', pair });

    expect(getFriendlyPhrase()).toBe(
      `Withdrawals from the ${xvs.symbol} market are temporarily unavailable. Try again later.`,
    );
  });

  it.each(['math error', 'action is paused'])(
    'reports a Core market revert "%s" as the asset market being unavailable',
    reason => {
      const data = concat(['0x08c379a0', encodeAbiParameters([{ type: 'string' }], [reason])]);

      handleSmartDcaError({ error: buildRevert(data), action: 'withdraw', pair });

      expect(getFriendlyPhrase()).toBe(
        `Withdrawals from the ${xvs.symbol} market are temporarily unavailable. Try again later.`,
      );
    },
  );

  it('names the stablecoin market when the Liquidity Hub cannot pay out', () => {
    handleSmartDcaError({ error: buildRevert(hubLiquidityData), action: 'withdraw', pair });

    expect(getFriendlyPhrase()).toBe(
      `Withdrawals from the ${busd.symbol} market are temporarily unavailable. Try again later.`,
    );
  });

  it('names the stablecoin market when the Liquidity Hub cannot redeem the amount in one go', () => {
    const data = concat([
      '0x08c379a0',
      encodeAbiParameters([{ type: 'string' }], ['ERC4626: redeem more than max']),
    ]);

    handleSmartDcaError({ error: buildRevert(data), action: 'withdraw', pair });

    expect(getFriendlyPhrase()).toBe(
      `Withdrawals from the ${busd.symbol} market are temporarily unavailable. Try again later.`,
    );
  });

  it('keeps the Smart DCA contract error messages', () => {
    handleSmartDcaError({ error: buildRevert('0xfeb7c323'), action: 'withdraw', pair });

    expect(getFriendlyPhrase()).toBe(
      'This plan is no longer active. Refresh to see its latest state.',
    );
  });

  it('reports any other refusal as a failed transaction', () => {
    handleSmartDcaError({ error: buildRevert('0xf1291e8d'), action: 'deposit', pair });

    expect(getFriendlyPhrase()).toBe('Transaction failed');
  });

  it('ignores a rejected signature', () => {
    handleSmartDcaError({
      error: new UserRejectedRequestError(new Error('User rejected')),
      action: 'deposit',
      pair,
    });

    expect(displayNotification).not.toHaveBeenCalled();
    expect(invalidateSmartDcaQueryKeys).not.toHaveBeenCalled();
  });
});
