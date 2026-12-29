import BigNumber from 'bignumber.js';

import type { xvsVaultAbi } from 'libs/contracts';
import type { Token } from 'types';
import type { Address, ContractFunctionArgs, ReadContractReturnType } from 'viem';
import type { XvsVestingVaultPendingRewardGroup } from '../../types';
import formatToVestingVaultPendingRewardGroup from '../formatToVestingVaultPendingRewardGroup';

export interface FormatToVestingVaultPendingRewardGroupsInput {
  isDisabled: boolean;
  poolInfos: (
    | ReadContractReturnType<
        typeof xvsVaultAbi,
        'poolInfos',
        ContractFunctionArgs<typeof xvsVaultAbi, 'pure' | 'view', 'poolInfos'>
      >
    | undefined
  )[];
  pendingRewards: (bigint | undefined)[];
  pendingWithdrawalsBeforeUpgrade: (bigint | undefined)[];
  userInfos: (
    | ReadContractReturnType<
        typeof xvsVaultAbi,
        'getUserInfo',
        ContractFunctionArgs<typeof xvsVaultAbi, 'pure' | 'view', 'getUserInfo'>
      >
    | undefined
  )[];
  tokenPriceMapping: Record<Address, BigNumber>;
  tokens: Token[];
  owedRewardMantissa?: bigint;
  storeBalanceMantissa?: bigint;
}

export const formatToVestingVaultPendingRewardGroups = ({
  isDisabled,
  poolInfos,
  pendingRewards,
  pendingWithdrawalsBeforeUpgrade,
  userInfos,
  tokenPriceMapping,
  tokens,
  owedRewardMantissa = 0n,
  storeBalanceMantissa,
}: FormatToVestingVaultPendingRewardGroupsInput): XvsVestingVaultPendingRewardGroup[] => {
  const isPoolClaimable = (poolIndex: number) =>
    !!poolInfos[poolIndex] && pendingWithdrawalsBeforeUpgrade[poolIndex] === 0n;

  const accruingPoolIndex = pendingRewards.findIndex(
    (pendingReward, poolIndex) => isPoolClaimable(poolIndex) && !!pendingReward,
  );

  const stakedPoolIndex = pendingRewards.findIndex((pendingReward, poolIndex) => {
    const [stakedAmountMantissa = 0n, , requestedWithdrawalsMantissa = 0n] =
      userInfos[poolIndex] ?? [];

    return (
      isPoolClaimable(poolIndex) &&
      pendingReward !== undefined &&
      stakedAmountMantissa > requestedWithdrawalsMantissa
    );
  });

  const owedRewardPoolIndex = accruingPoolIndex >= 0 ? accruingPoolIndex : stakedPoolIndex;

  const groups = pendingRewards.reduce<
    Omit<XvsVestingVaultPendingRewardGroup, 'isVaultBalanceInsufficient'>[]
  >((acc, pendingReward, poolIndex) => {
    const stakedTokenAddress = poolInfos[poolIndex]?.[0];
    const poolPendingWithdrawalsBeforeUpgrade = pendingWithdrawalsBeforeUpgrade[poolIndex];

    if (
      !stakedTokenAddress ||
      pendingReward === undefined ||
      poolPendingWithdrawalsBeforeUpgrade === undefined
    ) {
      return acc;
    }

    const rewardMantissa =
      poolIndex === owedRewardPoolIndex ? pendingReward + owedRewardMantissa : pendingReward;

    const group = formatToVestingVaultPendingRewardGroup({
      poolIndex,
      isDisabled,
      userPendingRewardsAmountMantissa: new BigNumber(rewardMantissa.toString()),
      userPendingWithdrawalsBeforeUpgradeAmountMantissa: new BigNumber(
        poolPendingWithdrawalsBeforeUpgrade.toString(),
      ),
      tokenPriceMapping,
      tokens,
      stakedTokenAddress,
    });

    return group ? [...acc, { ...group, hasOnlyOwedReward: pendingReward === 0n }] : acc;
  }, []);

  const totalRewardMantissa = groups.reduce(
    (acc, group) => acc.plus(group.rewardAmountMantissa),
    new BigNumber(0),
  );

  const isVaultBalanceInsufficient =
    storeBalanceMantissa !== undefined &&
    totalRewardMantissa.isGreaterThan(storeBalanceMantissa.toString());

  return groups.map(group => ({ ...group, isVaultBalanceInsufficient }));
};
