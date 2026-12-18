import type { Hex } from 'viem';

export const prefixHex = (value: string): Hex =>
  value.startsWith('0x') ? (value as Hex) : `0x${value}`;
