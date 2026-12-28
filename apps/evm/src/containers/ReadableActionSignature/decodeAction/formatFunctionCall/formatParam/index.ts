export type Param = string | number | boolean | bigint | Param[];

export const formatParam = (param: Param): string => {
  if (Array.isArray(param)) {
    return `[${param.map(formatParam).join(', ')}]`;
  }

  return typeof param === 'string' ? JSON.stringify(param) : param.toString();
};
