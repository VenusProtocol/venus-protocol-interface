export type Param = string | number | boolean | bigint | Param[];

// Invisible characters, some of which change the direction of the text that follows them
const INVISIBLE_CHARACTERS_REGEX = /[\p{Cf}\p{Zl}\p{Zp}]/gu;

const formatText = (text: string) =>
  JSON.stringify(text).replace(
    INVISIBLE_CHARACTERS_REGEX,
    character => `\\u{${character.codePointAt(0)?.toString(16)}}`,
  );

export const formatParam = (param: Param): string => {
  if (Array.isArray(param)) {
    return `[${param.map(formatParam).join(', ')}]`;
  }

  return typeof param === 'string' ? formatText(param) : param.toString();
};
