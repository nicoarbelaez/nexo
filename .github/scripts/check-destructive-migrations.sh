#!/usr/bin/env bash
# Fails CI when a new/changed Prisma migration contains destructive DDL
# without an explicit `-- destructive: approved` marker in the same file.
set -euo pipefail

MIGRATIONS_GLOB='prisma/migrations/**/migration.sql'

resolve_base_ref() {
  if [[ -n "${GITHUB_BASE_REF:-}" ]]; then
    git fetch --no-tags --depth=1 origin "${GITHUB_BASE_REF}" >/dev/null 2>&1 || true
    echo "origin/${GITHUB_BASE_REF}"
    return
  fi

  if [[ -n "${GITHUB_EVENT_BEFORE:-}" ]] && git cat-file -e "${GITHUB_EVENT_BEFORE}^{commit}" 2>/dev/null; then
    echo "${GITHUB_EVENT_BEFORE}"
    return
  fi

  echo "HEAD~1"
}

BASE_REF="$(resolve_base_ref)"
echo "Diffing migration SQL against: ${BASE_REF}"

CHANGED_FILES="$(git diff --name-only --diff-filter=ACMR "${BASE_REF}"...HEAD -- ${MIGRATIONS_GLOB} || true)"

if [[ -z "${CHANGED_FILES}" ]]; then
  echo "No new/changed migration files in this diff."
  exit 0
fi

FAILED=0

while IFS= read -r file; do
  [[ -z "${file}" ]] && continue
  [[ -f "${file}" ]] || continue

  if grep -qiE '\b(DROP\s+TABLE|DROP\s+COLUMN|DROP\s+CONSTRAINT|DROP\s+INDEX|TRUNCATE(\s+TABLE)?|RENAME\s+(COLUMN|TO)|ALTER\s+COLUMN\s+"?[A-Za-z0-9_]+"?\s+(SET\s+NOT\s+NULL|TYPE\b))\b' "${file}"; then
    if grep -qF -- '-- destructive: approved' "${file}"; then
      echo "OK (acknowledged): ${file}"
    else
      echo "::error file=${file}::Potentially destructive statement found without a '-- destructive: approved' marker comment."
      FAILED=1
    fi
  fi
done <<< "${CHANGED_FILES}"

if [[ "${FAILED}" -eq 1 ]]; then
  echo "Acknowledge intentional destructive migrations with: -- destructive: approved"
  exit 1
fi

echo "No unacknowledged destructive migrations found."
