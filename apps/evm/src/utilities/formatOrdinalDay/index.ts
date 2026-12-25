const SUFFIXES = ['th', 'st', 'nd', 'rd'];

export const formatOrdinalDay = (date: Date, locale = 'en') => {
  const day = date.getDate();

  if (locale.startsWith('zh') || locale === 'ja') {
    return `${day}日`;
  }

  if (locale === 'tr') {
    return `${day}.`;
  }

  if (!locale.startsWith('en')) {
    return `${day}`;
  }

  const remainder = day % 100;

  return `${day}${SUFFIXES[(remainder - 20) % 10] || SUFFIXES[remainder] || SUFFIXES[0]}`;
};
