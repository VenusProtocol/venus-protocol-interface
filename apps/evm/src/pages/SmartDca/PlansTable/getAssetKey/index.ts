import type { SmartDcaAssetGroup } from 'utilities';

export const getAssetKey = (group: SmartDcaAssetGroup) => group.assetToken.address.toLowerCase();
