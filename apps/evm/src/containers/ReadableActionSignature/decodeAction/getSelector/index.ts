import { keccak256, slice, toBytes } from 'viem';

export const SELECTOR_SIZE = 4;

export const getSelector = (signature: string) =>
  slice(keccak256(toBytes(signature)), 0, SELECTOR_SIZE);
