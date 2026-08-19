import { z } from 'zod';

import {
  AUTH_USERNAME_MAX_LENGTH,
  AUTH_USERNAME_MIN_LENGTH,
  matchesUsernamePattern,
} from '@/modules/auth/lib/username/username';
import { isPasswordStrong } from '@/shared/forms/password/password-strength';

export const signUpSchema = z
  .object({
    name: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres'),
    username: z
      .string()
      .trim()
      .min(
        AUTH_USERNAME_MIN_LENGTH,
        `El usuario debe tener al menos ${AUTH_USERNAME_MIN_LENGTH} caracteres`,
      )
      .max(
        AUTH_USERNAME_MAX_LENGTH,
        `El usuario no puede superar ${AUTH_USERNAME_MAX_LENGTH} caracteres`,
      )
      .refine(matchesUsernamePattern, {
        message: 'Usuario inválido (solo letras, números, _ y .)',
      }),
    email: z.email('Email inválido'),
    password: z.string().refine(isPasswordStrong, {
      message: 'La contraseña no cumple todos los requisitos de seguridad',
    }),
    confirmPassword: z.string().min(1, 'Confirma tu contraseña'),
    terms: z.boolean().refine((value) => value === true, {
      message: 'Debes aceptar los términos y la política de privacidad',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

export type SignUpValues = z.infer<typeof signUpSchema>;
