import { useAccountAddress, useChainId } from 'libs/wallet';
import { useStore } from 'store';
import type { Asset } from 'types';

export type HideDustSide = 'supply' | 'borrow';

export interface UseHideDustInput<TAsset extends Asset> {
  assets: TAsset[];
  side: HideDustSide;
}

export const useHideDust = <TAsset extends Asset>({ assets, side }: UseHideDustInput<TAsset>) => {
  const { chainId } = useChainId();
  const { accountAddress } = useAccountAddress();
  const accountKey = accountAddress?.toLowerCase();

  const hideDustByAccount = useStore(state => state.userSettings[chainId]?.hideDustByAccount);
  const setUserSettings = useStore(state => state.setUserSettings);

  const isDustHidden = !!accountKey && !!hideDustByAccount?.[accountKey]?.[side];

  const isDust = (asset: TAsset) =>
    (side === 'supply' ? asset.userSupplyBalanceCents : asset.userBorrowBalanceCents).isLessThan(1);

  const visibleAssets = isDustHidden ? assets.filter(asset => !isDust(asset)) : assets;

  const setIsDustHidden = (newIsDustHidden: boolean) => {
    if (!accountKey) {
      return;
    }

    setUserSettings({
      chainIds: [chainId],
      settings: {
        hideDustByAccount: {
          ...hideDustByAccount,
          [accountKey]: { ...hideDustByAccount?.[accountKey], [side]: newIsDustHidden },
        },
      },
    });
  };

  return {
    hasDust: assets.some(isDust),
    isDustHidden,
    setIsDustHidden,
    visibleAssets,
    areAllAssetsHidden: assets.length > 0 && visibleAssets.length === 0,
  };
};
