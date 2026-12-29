import { encodeAbiParameters, encodeFunctionData, parseAbi, parseAbiParameters } from 'viem';
import { decodeAction } from '..';
import { knownFunctionSignatures } from '../knownFunctionSignatures';

const fakeTokenAddress = '0x55d398326f99059fF775485246999027B3197955';
const fakeRecipientAddress = '0x2Ce1d0ffD7E869D9DF33e28552b12DdDed326706';

const withdrawSignature = 'withdrawTreasuryBEP20(address,uint256,address)';
const withdrawParams = encodeAbiParameters(parseAbiParameters('address, uint256, address'), [
  fakeTokenAddress,
  1000n,
  fakeRecipientAddress,
]);
const withdrawFunctionCall =
  'withdrawTreasuryBEP20("0x55d398326f99059fF775485246999027B3197955", 1000, "0x2Ce1d0ffD7E869D9DF33e28552b12DdDed326706")';
const withdrawCallData = encodeFunctionData({
  abi: parseAbi([`function ${withdrawSignature}`]),
  args: [fakeTokenAddress, 1000n, fakeRecipientAddress],
});

describe('decodeAction', () => {
  it('decodes a known function', () => {
    expect(decodeAction({ signature: withdrawSignature, callData: withdrawParams })).toEqual({
      isNativeTokenTransfer: false,
      functionCall: withdrawFunctionCall,
      unverifiedCallData: undefined,
    });
  });

  it('decodes the function executed on-chain when the signature text names another one', () => {
    expect(
      decodeAction({
        signature: 'syncAccounting (address bagfjjggj)',
        callData: withdrawParams,
      }),
    ).toEqual({
      isNativeTokenTransfer: false,
      functionCall: withdrawFunctionCall,
      unverifiedCallData: undefined,
    });
  });

  it('decodes the function executed on-chain when the signature is empty', () => {
    expect(decodeAction({ signature: '', callData: withdrawCallData })).toEqual({
      isNativeTokenTransfer: false,
      functionCall: withdrawFunctionCall,
      unverifiedCallData: undefined,
    });
  });

  it('recognizes a native token transfer', () => {
    expect(decodeAction({ signature: '', callData: '0x' })).toEqual({
      isNativeTokenTransfer: true,
    });
  });

  it('returns the raw data along with the function call when the function is unknown', () => {
    const { functionCall, unverifiedCallData } = decodeAction({
      signature: 'fakeUnknownFunction(uint256)',
      callData: encodeAbiParameters(parseAbiParameters('uint256'), [1n]),
    });

    expect(functionCall).toBe('fakeUnknownFunction(1)');
    expect(unverifiedCallData).toMatch(/^0x[0-9a-f]{8}0{63}1$/);
  });

  it.each([
    {
      label: 'a non-canonical signature of an unknown function',
      signature: 'fakeUnknownFunction(uint256 amount)',
      callData: encodeAbiParameters(parseAbiParameters('uint256'), [1n]),
    },
    {
      label: 'an unparseable signature',
      signature: '()',
      callData: '0x' as const,
    },
    {
      label: 'data that is not covered by the params',
      signature: withdrawSignature,
      callData: `${withdrawParams}00` as const,
    },
    {
      label: 'data that is too short for the params',
      signature: withdrawSignature,
      callData: '0x0102' as const,
    },
    {
      label: 'an empty signature and an unknown selector',
      signature: '',
      callData: '0xffffffff' as const,
    },
    {
      label: 'an empty signature and incomplete data',
      signature: '',
      callData: '0x0102' as const,
    },
  ])('only returns the raw data given $label', ({ signature, callData }) => {
    const { isNativeTokenTransfer, functionCall, unverifiedCallData } = decodeAction({
      signature,
      callData,
    });

    expect(isNativeTokenTransfer).toBe(false);
    expect(functionCall).toBeUndefined();
    expect(unverifiedCallData?.endsWith(callData.slice(2))).toBe(true);
  });

  it('escapes quotes in string params', () => {
    expect(
      decodeAction({
        signature: 'setSymbol(string)',
        callData: encodeAbiParameters(parseAbiParameters('string'), ['A", "B']),
      }).functionCall,
    ).toBe('setSymbol("A\\", \\"B")');
  });

  it.each([
    { label: 'right-to-left override', value: 'gun\u202e', expected: 'gun\\u{202e}' },
    { label: 'right-to-left isolate', value: '\u2067gun', expected: '\\u{2067}gun' },
    { label: 'zero width space', value: 'Ven\u200bus', expected: 'Ven\\u{200b}us' },
    { label: 'line separator', value: 'Ven\u2028us', expected: 'Ven\\u{2028}us' },
  ])('displays the code of a $label in string params', ({ value, expected }) => {
    expect(
      decodeAction({
        signature: 'setName(string)',
        callData: encodeAbiParameters(parseAbiParameters('string'), [value]),
      }).functionCall,
    ).toBe(`setName("${expected}")`);
  });

  it('keeps visible characters of any language in string params', () => {
    expect(
      decodeAction({
        signature: 'setName(string)',
        callData: encodeAbiParameters(parseAbiParameters('string'), ['Vénus 金星 🚀']),
      }).functionCall,
    ).toBe('setName("Vénus 金星 🚀")');
  });

  it('only lists unique signatures', () => {
    expect(new Set(knownFunctionSignatures).size).toBe(knownFunctionSignatures.length);
  });
});
