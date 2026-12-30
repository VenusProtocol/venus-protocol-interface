export const parseHexColor = (hex: string) => {
  const stripped = hex.startsWith('#') ? hex.slice(1) : hex;
  if (stripped.length !== 6) {
    return null;
  }

  const red = Number.parseInt(stripped.slice(0, 2), 16);
  const green = Number.parseInt(stripped.slice(2, 4), 16);
  const blue = Number.parseInt(stripped.slice(4, 6), 16);

  if (Number.isNaN(red) || Number.isNaN(green) || Number.isNaN(blue)) {
    return null;
  }

  return { red, green, blue };
};
