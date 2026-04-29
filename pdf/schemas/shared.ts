import { z } from 'zod';
import { parse, isValid, format } from 'date-fns';

export const DateSchema = z.string().refine(
  (value) => {
    const parsed = parse(value, 'dd-MM-yyyy', new Date());

    return isValid(parsed) && value === format(parsed, 'dd-MM-yyyy');
  },
  {
    message: `Invalid date format. Expected ${format(new Date(), 'dd-MM-yyyy')}`,
  },
);

export const SignatureSchema = z.object({
  imageUrl: z.string().min(1),
  note: z.string().min(1),
});

export const DocumentMetaSchema = z.object({
  number: z.coerce.number().int().positive(),
  date: DateSchema,
  city: z.string().min(1),
  concept: z.string().min(1),
});
