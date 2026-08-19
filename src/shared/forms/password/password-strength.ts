export type PasswordRequirementId = 'length' | 'number' | 'lowercase' | 'uppercase' | 'special';

export type PasswordRequirement = {
  id: PasswordRequirementId;
  regex: RegExp;
  text: string;
};

export type PasswordRequirementResult = {
  id: PasswordRequirementId;
  text: string;
  met: boolean;
};

export const PASSWORD_REQUIREMENTS: readonly PasswordRequirement[] = [
  {
    id: 'length',
    regex: /.{8,}/,
    text: 'Al menos 8 caracteres',
  },
  {
    id: 'number',
    regex: /[0-9]/,
    text: 'Al menos 1 número',
  },
  {
    id: 'lowercase',
    regex: /[a-z]/,
    text: 'Al menos 1 letra minúscula',
  },
  {
    id: 'uppercase',
    regex: /[A-Z]/,
    text: 'Al menos 1 letra mayúscula',
  },
  {
    id: 'special',
    regex: /[!@#$%^&*(),.?":{}|<>]/,
    text: 'Al menos 1 carácter especial',
  },
] as const;

export const PASSWORD_REQUIREMENT_COUNT = PASSWORD_REQUIREMENTS.length;

export function checkPasswordStrength(password: string): PasswordRequirementResult[] {
  return PASSWORD_REQUIREMENTS.map((requirement) => ({
    id: requirement.id,
    text: requirement.text,
    met: requirement.regex.test(password),
  }));
}

export function getPasswordStrengthScore(password: string): number {
  return checkPasswordStrength(password).filter((item) => item.met).length;
}

export function isPasswordStrong(password: string): boolean {
  return getPasswordStrengthScore(password) === PASSWORD_REQUIREMENT_COUNT;
}

/** Token-based bar color — never hardcode palette hex in UI. */
export function getPasswordStrengthBarClass(score: number): string {
  if (score === 0) return 'bg-border';
  if (score <= 1) return 'bg-destructive';
  if (score <= 2) return 'bg-chart-4';
  if (score <= 3) return 'bg-chart-3';
  if (score <= 4) return 'bg-tertiary';
  return 'bg-primary';
}

export function getPasswordStrengthLabel(score: number): string {
  if (score === 0) return 'Escribe una contraseña';
  if (score <= 2) return 'Seguridad débil';
  if (score <= 4) return 'Seguridad media';
  return 'Seguridad fuerte';
}
