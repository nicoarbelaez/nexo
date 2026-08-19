import { describe, expect, it } from 'vitest';

import {
  DEFAULT_SELECT_OPERATOR,
  DEFAULT_TEXT_OPERATOR,
  SELECT_FILTER_OPERATORS,
  TEXT_FILTER_OPERATORS,
  isSelectFilterOperator,
  isTextFilterOperator,
} from '@/shared/table/entity-data-grid/query/filter-operator';

describe('TEXT_FILTER_OPERATORS', () => {
  it('only exposes the operators actually implemented end to end', () => {
    expect(TEXT_FILTER_OPERATORS).toEqual(['contains', 'notContains']);
  });

  it('defaults to contains', () => {
    expect(DEFAULT_TEXT_OPERATOR).toBe('contains');
  });
});

describe('SELECT_FILTER_OPERATORS', () => {
  it('only exposes the operators actually implemented end to end', () => {
    expect(SELECT_FILTER_OPERATORS).toEqual(['is', 'isNot']);
  });

  it('defaults to is', () => {
    expect(DEFAULT_SELECT_OPERATOR).toBe('is');
  });
});

describe('isTextFilterOperator', () => {
  it('accepts known text operators', () => {
    expect(isTextFilterOperator('contains')).toBe(true);
    expect(isTextFilterOperator('notContains')).toBe(true);
  });

  it('rejects operators that are not implemented', () => {
    expect(isTextFilterOperator('startsWith')).toBe(false);
    expect(isTextFilterOperator('empty')).toBe(false);
    expect(isTextFilterOperator('')).toBe(false);
  });
});

describe('isSelectFilterOperator', () => {
  it('accepts known select operators', () => {
    expect(isSelectFilterOperator('is')).toBe(true);
    expect(isSelectFilterOperator('isNot')).toBe(true);
  });

  it('rejects operators that are not implemented', () => {
    expect(isSelectFilterOperator('isAnyOf')).toBe(false);
    expect(isSelectFilterOperator('')).toBe(false);
  });
});
