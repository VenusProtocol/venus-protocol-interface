export const convertNullableCentsToNumber = (cents: string | null) =>
  cents === null ? null : Number(cents);
