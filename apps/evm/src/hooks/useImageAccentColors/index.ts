import { useQueries } from '@tanstack/react-query';
import FunctionKey from 'constants/functionKey';
import { fetchVibrantColor } from './fetchVibrantColor';

export const useImageAccentColors = (imagePaths: string[]) => {
  const uniquePaths = Array.from(new Set(imagePaths.filter(Boolean)));

  const results = useQueries({
    queries: uniquePaths.map(imagePath => ({
      queryKey: [FunctionKey.GET_IMAGE_ACCENT_COLOR, imagePath],
      queryFn: () => fetchVibrantColor(imagePath),
      staleTime: Number.POSITIVE_INFINITY,
    })),
  });

  const colors: Record<string, string> = {};
  uniquePaths.forEach((path, index) => {
    const color = results[index].data;
    if (color) {
      colors[path] = color;
    }
  });
  return colors;
};
