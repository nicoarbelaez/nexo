type ZodIssueLike = {
  path: PropertyKey[];
  message: string;
};

export function zodPathToFormField(path: PropertyKey[]): string {
  return path.reduce<string>((acc, segment) => {
    if (typeof segment === 'number') {
      return `${acc}[${segment}]`;
    }
    const key = String(segment);
    return acc ? `${acc}.${key}` : key;
  }, '');
}

export function zodIssuesToFormFields(
  issues: readonly ZodIssueLike[],
): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of issues) {
    const path = zodPathToFormField(issue.path);
    if (path && !fields[path]) fields[path] = issue.message;
    const sectionItems = /^(sections\[\d+\]\.items)\[\d+\]/.exec(path);
    if (sectionItems?.[1] && !fields[sectionItems[1]]) {
      fields[sectionItems[1]] = issue.message;
    }
  }
  return fields;
}
