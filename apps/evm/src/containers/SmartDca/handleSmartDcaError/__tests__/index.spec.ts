import type { ReactElement } from 'react';
import {
  type ContractErrorName,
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
import { VError } from 'libs/errors';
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

  it.each<[ContractErrorName<typeof smartDcaAbi>, string]>([
    ['PlanNotMatured', 'The last buy is still settling. Claim again once it settles.'],
    [
      'NotPlanOwner',
      'This plan no longer belongs to this wallet. Refresh to see your latest plans.',
    ],
  ])('explains a %s refusal', (errorName, expectedPhrase) => {
    handleSmartDcaError({
      error: buildRevert(encodeErrorResult({ abi: smartDcaAbi, errorName })),
      action: 'withdraw',
      pair,
    });

    expect(getFriendlyPhrase()).toBe(expectedPhrase);
  });

  it('reports any other refusal as a failed transaction', () => {
    handleSmartDcaError({ error: buildRevert('0xf1291e8d'), action: 'deposit', pair });

    expect(getFriendlyPhrase()).toBe('Transaction failed');
  });

  it('asks to check the transaction when it could not be confirmed in time', () => {
    handleSmartDcaError({
      error: new VError({ type: 'unexpected', code: 'transactionUnconfirmed' }),
      action: 'deposit',
      pair,
    });

    expect(displayNotification).toHaveBeenCalledTimes(1);
    expect(displayNotification).toHaveBeenCalledWith({
      variant: 'error',
      description: 'Something went wrong. Check whether your transaction was sent before retrying.',
    });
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

  describe('blocked reasons', () => {
    const errorReasonData = (reason: string) =>
      concat(['0x08c379a0', encodeAbiParameters([{ type: 'string' }], [reason])]);

    it.each<[string, Hex, 'deposit' | 'withdraw', string]>([
      ['a paused contract', pausedData, 'deposit', 'paused'],
      [
        'a paused pair',
        encodeErrorResult({ abi: smartDcaAbi, errorName: 'PairPaused' }),
        'deposit',
        'paused',
      ],
      [
        'a buy already running',
        encodeErrorResult({ abi: smartDcaAbi, errorName: 'PlanInRunningRound' }),
        'deposit',
        'buy_started',
      ],
      ['a market refusing deposits', supplyCapData, 'deposit', 'market_deposit_unavailable'],
      ['a paused market action', actionPausedData, 'withdraw', 'market_withdraw_unavailable'],
      [
        'a Core market revert',
        errorReasonData('math error'),
        'withdraw',
        'market_withdraw_unavailable',
      ],
      ['a Liquidity Hub refusal', hubLiquidityData, 'withdraw', 'market_withdraw_unavailable'],
      [
        'a Liquidity Hub redeem limit',
        errorReasonData('ERC4626: redeem more than max'),
        'withdraw',
        'market_withdraw_unavailable',
      ],
    ])('reports %s', (_label, data, action, expectedReason) => {
      const onBlocked = vi.fn();

      handleSmartDcaError({ error: buildRevert(data), action, pair, onBlocked });

      expect(onBlocked).toHaveBeenCalledTimes(1);
      expect(onBlocked).toHaveBeenCalledWith(expectedReason);
    });

    it.each<[string, Hex, 'deposit' | 'withdraw']>([
      ['other Smart DCA errors', '0xfeb7c323', 'withdraw'],
      ['unknown reverts', '0xf1291e8d', 'deposit'],
      ['a Core market revert on deposit', errorReasonData('math error'), 'deposit'],
    ])('does not report %s', (_label, data, action) => {
      const onBlocked = vi.fn();

      handleSmartDcaError({ error: buildRevert(data), action, pair, onBlocked });

      expect(onBlocked).not.toHaveBeenCalled();
    });

    it('does not report a rejected signature', () => {
      const onBlocked = vi.fn();

      handleSmartDcaError({
        error: new UserRejectedRequestError(new Error('User rejected')),
        action: 'deposit',
        pair,
        onBlocked,
      });

      expect(onBlocked).not.toHaveBeenCalled();
    });
  });
});
