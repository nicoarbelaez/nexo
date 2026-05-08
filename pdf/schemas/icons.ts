import { z } from 'zod';

export const IconSchema = z.string().min(1);
export type Icon = z.infer<typeof IconSchema>;
