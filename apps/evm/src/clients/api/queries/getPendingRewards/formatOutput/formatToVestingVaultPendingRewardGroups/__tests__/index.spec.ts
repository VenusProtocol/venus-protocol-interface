import BigNumber from 'bignumber.js';
import type { Address } from 'viem';

import tokens, { xvs } from '__mocks__/models/tokens';
import {
  type FormatToVestingVaultPendingRewardGroupsInput,
  formatToVestingVaultPendingRewardGroups,
} from '..';

const poolInfo = [xvs.address, 100n, 0n, 0n, 300n] as const;
const stakedUserInfo = [1000n, 0n, 0n] as const;
const unstakedUserInfo = [1000n, 0n, 1000n] as const;

const baseInput: FormatToVestingVaultPendingRewardGroupsInput = {
  isDisabled: false,
  poolInfos: [poolInfo],
  pendingRewards: [46n],
  pendingWithdrawalsBeforeUpgrade: [0n],
  userInfos: [stakedUserInfo],
  tokenPriceMapping: { [xvs.address.toLowerCase() as Address]: new BigNumber(3) },
  tokens,
  owedRewardMantissa: 774n,
  storeBalanceMantissa: 820n,
};

const format = (input: Partial<FormatToVestingVaultPendingRewardGroupsInput> = {}) =>
  formatToVestingVaultPendingRewardGroups({ ...baseInput, ...input }).map(group => ({
    poolIndex: group.poolIndex,
    amount: group.rewardAmountMantissa.toFixed(),
    isVaultBalanceInsufficient: group.isVaultBalanceInsufficient,
    hasOnlyOwedReward: group.hasOnlyOwedReward,
  }));

describe('formatToVestingVaultPendingRewardGroups', () => {
  it('adds the owed reward to the pending reward', () => {
    expect(format()).toEqual([
      { poolIndex: 0, amount: '820', isVaultBalanceInsufficient: false, hasOnlyOwedReward: false },
    ]);
  });

  it('flags the vault balance as insufficient when it is lower than the reward shown', () => {
    expect(format({ storeBalanceMantissa: 819n })).toEqual([
      { poolIndex: 0, amount: '820', isVaultBalanceInsufficient: true, hasOnlyOwedReward: false },
    ]);
  });

  it('counts the owed reward once and compares the balance with the total of all pools', () => {
    expect(
      format({
        poolInfos: [poolInfo, poolInfo, poolInfo],
        pendingRewards: [0n, 46n, 10n],
        pendingWithdrawalsBeforeUpgrade: [0n, 0n, 0n],
        userInfos: [unstakedUserInfo, stakedUserInfo, stakedUserInfo],
        storeBalanceMantissa: 829n,
      }),
    ).toEqual([
      { poolIndex: 1, amount: '820', isVaultBalanceInsufficient: true, hasOnlyOwedReward: false },
      { poolIndex: 2, amount: '10', isVaultBalanceInsufficient: true, hasOnlyOwedReward: false },
    ]);
  });

  it('keeps showing the owed reward right after a claim reset the pending reward to 0', () => {
    expect(format({ pendingRewards: [0n], storeBalanceMantissa: 0n })).toEqual([
      { poolIndex: 0, amount: '774', isVaultBalanceInsufficient: true, hasOnlyOwedReward: true },
    ]);
  });

  it('adds the owed reward to a pool with a pending reward over a staked pool without one', () => {
    expect(
      format({
        poolInfos: [poolInfo, poolInfo],
        pendingRewards: [0n, 46n],
        pendingWithdrawalsBeforeUpgrade: [0n, 0n],
        userInfos: [stakedUserInfo, stakedUserInfo],
      }),
    ).toEqual([
      { poolIndex: 1, amount: '820', isVaultBalanceInsufficient: false, hasOnlyOwedReward: false },
    ]);
  });

  it('does not show the owed reward when the user has fully unstaked', () => {
    expect(format({ pendingRewards: [0n], userInfos: [unstakedUserInfo] })).toEqual([]);
  });

  it('shows the pending reward alone when the owed reward could not be fetched', () => {
    expect(format({ owedRewardMantissa: undefined })).toEqual([
      { poolIndex: 0, amount: '46', isVaultBalanceInsufficient: false, hasOnlyOwedReward: false },
    ]);
  });

  it('does not flag the vault balance as insufficient when it could not be fetched', () => {
    expect(format({ storeBalanceMantissa: undefined })).toEqual([
      { poolIndex: 0, amount: '820', isVaultBalanceInsufficient: false, hasOnlyOwedReward: false },
    ]);
  });
});
