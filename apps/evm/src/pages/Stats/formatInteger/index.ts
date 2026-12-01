export const formatInteger = (value: string | number) =>
  Number.parseInt(`${value}`, 10).toLocaleString('en-US');
