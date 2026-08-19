export type RateLimitPolicyName =
  | 'clients-read'
  | 'clients-write'
  | 'clients-upload'
  | 'quotes-read'
  | 'quotes-write'
  | 'issuers-read'
  | 'issuers-write'
  | 'suppliers-read'
  | 'suppliers-write'
  | 'payments-read'
  | 'payments-write';

export type RateLimitPolicy = {
  name: RateLimitPolicyName;
  limit: number;
  windowSeconds: number;
};

export const RATE_LIMIT_POLICIES: Record<RateLimitPolicyName, RateLimitPolicy> = {
  'clients-read': {
    name: 'clients-read',
    limit: 120,
    windowSeconds: 60,
  },
  'clients-write': {
    name: 'clients-write',
    limit: 30,
    windowSeconds: 60,
  },
  'clients-upload': {
    name: 'clients-upload',
    limit: 10,
    windowSeconds: 60,
  },
  'quotes-read': {
    name: 'quotes-read',
    limit: 120,
    windowSeconds: 60,
  },
  'quotes-write': {
    name: 'quotes-write',
    limit: 30,
    windowSeconds: 60,
  },
  'issuers-read': {
    name: 'issuers-read',
    limit: 120,
    windowSeconds: 60,
  },
  'issuers-write': {
    name: 'issuers-write',
    limit: 30,
    windowSeconds: 60,
  },
  'suppliers-read': {
    name: 'suppliers-read',
    limit: 120,
    windowSeconds: 60,
  },
  'suppliers-write': {
    name: 'suppliers-write',
    limit: 30,
    windowSeconds: 60,
  },
  'payments-read': {
    name: 'payments-read',
    limit: 120,
    windowSeconds: 60,
  },
  'payments-write': {
    name: 'payments-write',
    limit: 30,
    windowSeconds: 60,
  },
};
