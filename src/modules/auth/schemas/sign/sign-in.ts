import { z } from 'zod';

import { isEmailIdentifier, isValidUsernameFormat } from '@/modules/auth/lib/username/username';

export const signInSchema = z
  .object({
    identifier: z.string().trim().min(1, 'Correo o usuario obligatorio'),
    password: z.string().min(1, 'La contraseña es obligatoria'),
  })
  .superRefine((data, ctx) => {
    const identifier = data.identifier;

    if (isEmailIdentifier(identifier)) {
      if (!z.email().safeParse(identifier).success) {
        ctx.addIssue({
          code: 'custom',
          path: ['identifier'],
          message: 'Email inválido',
        });
      }
      return;
    }

    if (!isValidUsernameFormat(identifier)) {
      ctx.addIssue({
        code: 'custom',
        path: ['identifier'],
        message: 'Usuario inválido (3–30 caracteres: letras, números, _ y .)',
      });
    }
  });

export type SignInValues = z.infer<typeof signInSchema>;
