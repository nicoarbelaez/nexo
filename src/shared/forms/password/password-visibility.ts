export function shouldShowPasswordToggle(
  type: string | undefined,
  passwordToggle: boolean,
): boolean {
  return type === 'password' && passwordToggle;
}

export function passwordInputType(visible: boolean): 'text' | 'password' {
  return visible ? 'text' : 'password';
}

export function passwordToggleLabel(visible: boolean): string {
  return visible ? 'Ocultar contraseña' : 'Mostrar contraseña';
}
