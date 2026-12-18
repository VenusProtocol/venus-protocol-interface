export const serializeAddresses = (addresses?: string[]) =>
  addresses && addresses.length > 0 ? addresses.join(',') : undefined;
