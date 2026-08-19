import { z } from 'zod';

export const DocumentSectionKindSchema = z.enum(
  ['icon_list', 'feature_group', 'rich_text', 'notes'],
  { error: 'Selecciona el tipo de sección' },
);

export const DocumentSectionItemInputSchema = z.object({
  icon: z
    .string()
    .max(64, 'Máximo 64 caracteres')
    .optional()
    .or(z.literal(''))
    .transform((value) => (value === '' ? undefined : value)),
  text: z
    .string()
    .trim()
    .min(1, 'El texto es obligatorio')
    .max(2000, 'Máximo 2000 caracteres'),
});

export const SECTION_TITLE_REQUIRED = 'El título es obligatorio';
export const NOTES_TITLE_REQUIRED = 'El título es obligatorio si hay notas';

export const DocumentSectionInputSchema = z
  .object({
    kind: DocumentSectionKindSchema,
    title: z.string().trim().max(200, 'Máximo 200 caracteres'),
    items: z
      .array(DocumentSectionItemInputSchema)
      .min(1, 'Agrega al menos un ítem en la sección'),
  })
  .superRefine((section, ctx) => {
    if (section.items.length === 0 || section.title.length > 0) return;
    ctx.addIssue({
      code: 'custom',
      path: ['title'],
      message:
        section.kind === 'notes' ? NOTES_TITLE_REQUIRED : SECTION_TITLE_REQUIRED,
    });
  });

export type DocumentSectionInput = z.infer<typeof DocumentSectionInputSchema>;
