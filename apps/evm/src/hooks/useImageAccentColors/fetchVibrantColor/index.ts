import { getPalette } from '@lauriys/react-palette';

export const fetchVibrantColor = async (imagePath: string) => {
  const palette = await getPalette(imagePath);
  if (!palette.vibrant) {
    throw new Error(`No vibrant color extracted from ${imagePath}`);
  }
  return palette.vibrant;
};
