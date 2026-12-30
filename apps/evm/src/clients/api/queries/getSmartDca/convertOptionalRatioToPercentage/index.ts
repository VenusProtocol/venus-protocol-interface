import { convertRatioToPercentage } from 'utilities/convertRatioToPercentage';

export const convertOptionalRatioToPercentage = (value: string | null) =>
  value === null ? undefined : convertRatioToPercentage(value);
