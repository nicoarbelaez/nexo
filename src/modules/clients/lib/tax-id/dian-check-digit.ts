/** DIAN NIT verification digit (módulo 11, pesos primos). */
const DIAN_WEIGHTS = [
  3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71,
] as const;

export function computeDianCheckDigit(baseDigits: string): number {
  if (!/^\d+$/.test(baseDigits)) {
    throw new Error('NIT base must contain only digits');
  }

  let sum = 0;
  const reversed = baseDigits.split('').reverse();
  for (let i = 0; i < reversed.length; i += 1) {
    const weight = DIAN_WEIGHTS[i];
    if (weight === undefined) {
      throw new Error('NIT base exceeds supported length');
    }
    sum += Number(reversed[i]) * weight;
  }

  const remainder = sum % 11;
  return remainder < 2 ? remainder : 11 - remainder;
}
