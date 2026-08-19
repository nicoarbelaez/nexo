export type SoftDeleteStamp = {
  deletedAt: Date;
};

export type SoftRestoreStamp = {
  deletedAt: null;
};

export function isNotDeletedWhere() {
  return { deletedAt: null } as const;
}

export function softDeleteData(input: { at: Date }): SoftDeleteStamp {
  return {
    deletedAt: input.at,
  };
}

export function softRestoreData(): SoftRestoreStamp {
  return {
    deletedAt: null,
  };
}
