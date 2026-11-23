import { convertPercentageFromSmartContract } from 'utilities';

export const sortByMantissa = (a: string, b: string, direction: 'asc' | 'desc') => {
  const aValue = convertPercentageFromSmartContract(a);
  const bValue = convertPercentageFromSmartContract(b);
  return direction === 'asc' ? aValue - bValue : bValue - aValue;
};
