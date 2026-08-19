import { NextResponse } from 'next/server';

type ErrorClass = new (...args: never[]) => Error;

type ErrorMapping = readonly [errorClass: ErrorClass, status: number];

/**
 * Builds a controller-level error mapper: the first mapping whose error
 * class matches wins and becomes `{ error: error.message }` with that
 * status; anything else is logged under `logTag` and mapped to a generic
 * 500. Shared by every module's parallel `NotFound`/`Conflict`/`Validation`
 * error hierarchy.
 */
export function createErrorMapper(
  mappings: readonly ErrorMapping[],
  logTag: string,
): (error: unknown) => Response {
  return function mapError(error: unknown): Response {
    for (const [errorClass, status] of mappings) {
      if (error instanceof errorClass) {
        return NextResponse.json({ error: error.message }, { status });
      }
    }
    console.error(`[${logTag}]`, error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  };
}
