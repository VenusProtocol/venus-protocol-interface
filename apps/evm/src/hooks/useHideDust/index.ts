import { useAccountAddress } from 'libs/wallet';
import type { Asset } from 'types';

import { type HideDustSide, useStore } from './store';

export type { HideDustSide } from './store';

export interface UseHideDustInput<TAsset extends Asset> {
  assets: TAsset[];
  side: HideDustSide;
}

export const useHideDust = <TAsset extends Asset>({ assets, side }: UseHideDustInput<TAsset>) => {
  const { accountAddress } = useAccountAddress();

  const isDustHidden = useStore(
    state => !!accountAddress && !!state.settings[accountAddress.toLowerCase()]?.[side],
  );
  const storeIsDustHidden = useStore(state => state.setIsDustHidden);

  const isDust = (asset: TAsset) =>
    (side === 'supply' ? asset.userSupplyBalanceCents : asset.userBorrowBalanceCents).isLessThan(1);

  const visibleAssets = isDustHidden ? assets.filter(asset => !isDust(asset)) : assets;

  const setIsDustHidden = (newIsDustHidden: boolean) => {
    if (accountAddress) {
      storeIsDustHidden({ accountAddress, side, isDustHidden: newIsDustHidden });
    }
  };

  return {
    hasDust: assets.some(isDust),
    isDustHidden,
    setIsDustHidden,
    visibleAssets,
    areAllAssetsHidden: assets.length > 0 && visibleAssets.length === 0,
  };
};
