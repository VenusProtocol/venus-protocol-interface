import { convertUsdMantissaToCents } from 'utilities';

export const convertOptionalUsdMantissaToCents = (value: string | null) =>
  value === null ? undefined : convertUsdMantissaToCents(value);
