const SUFFIXES = ['th', 'st', 'nd', 'rd'];

export const formatOrdinalDay = (date: Date) => {
  const day = date.getDate();
  const remainder = day % 100;

  return `${day}${SUFFIXES[(remainder - 20) % 10] || SUFFIXES[remainder] || SUFFIXES[0]}`;
};
