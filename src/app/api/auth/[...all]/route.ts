import { toNextJsHandler } from 'better-auth/next-js';

import { auth } from '@/modules/auth/services/auth';

export const { GET, POST } = toNextJsHandler(auth);
