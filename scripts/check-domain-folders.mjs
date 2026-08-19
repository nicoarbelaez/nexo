/**
 * Fails when ≥2 implementation files share a kebab domain prefix at the same
 * directory level but are not already inside a folder named after that prefix.
 *
 * See AGENTS.md → "Carpetas por dominio". Applies recursively to every
 * directory under `src/`, not just known "bucket" dirs — a folder that is
 * itself a domain grouping (e.g. `entity-data-grid/`) can still contain
 * ungrouped sub-clusters and must be checked too.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.cwd(), 'src');

/**
 * Dual entrypoints of a module's services layer (server + client) may stay flat.
 * Key = path relative to src/; value = allowed shared prefixes.
 */
const ALLOW_FLAT_PREFIXES = new Map([
  ['modules/auth/services', new Set(['auth'])],
]);

const GENERIC_SEGMENTS = new Set([
  'use',
  'app',
  'create',
  'get',
  'is',
  'with',
  'to',
  'map',
  'has',
  'on',
]);

/**
 * Same-concern files that do not share a kebab prefix (or live under shadcn `ui/`).
 * Paths relative to `src/`, basenames without extension.
 */
const CONCERN_GROUPS = [
  {
    dir: 'shared/forms',
    folder: 'field',
    members: ['field-errors', 'form-field'],
  },
  {
    dir: 'shared/forms',
    folder: 'formatted-input',
    members: ['formatted-input', 'input-leading-icon'],
  },
  {
    dir: 'components/ui',
    folder: 'password',
    members: ['password-input', 'password-strength-meter'],
  },
];

function isImplFile(name) {
  if (!/\.(ts|tsx)$/.test(name)) return false;
  if (/\.(test|spec)\.(ts|tsx)$/.test(name)) return false;
  if (name === 'index.ts' || name === 'index.tsx') return false;
  return true;
}

function baseName(file) {
  return file.replace(/\.(ts|tsx)$/, '');
}

function matchesDomainPrefix(name, prefix) {
  const nameParts = name.split('-');
  const prefixParts = prefix.split('-');
  if (prefixParts.length === 0 || prefixParts.length > nameParts.length) {
    return false;
  }
  return prefixParts.every((part, index) => nameParts[index] === part);
}

function prefixesFor(name) {
  const parts = name.split('-');
  const out = [];
  for (let i = 1; i < parts.length; i += 1) {
    if (i === 1 && GENERIC_SEGMENTS.has(parts[0])) continue;
    out.push(parts.slice(0, i).join('-'));
  }
  return out;
}

/** Vendored dependency trees — not our code, not restructured. */
const VENDOR_DIRS = new Set(['components/ui', 'components/reui', 'components/examples']);

function walkDirs(dir, out = []) {
  const rel = relPosix(dir);
  if (VENDOR_DIRS.has(rel)) return out;
  out.push(dir);
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!ent.isDirectory()) continue;
    if (ent.name === 'node_modules' || ent.name === 'generated') continue;
    walkDirs(path.join(dir, ent.name), out);
  }
  return out;
}

function relPosix(abs) {
  return path.relative(ROOT, abs).split(path.sep).join('/');
}

function memberExists(dirAbs, member) {
  return (
    fs.existsSync(path.join(dirAbs, `${member}.ts`)) ||
    fs.existsSync(path.join(dirAbs, `${member}.tsx`))
  );
}

const violations = [];

for (const dir of walkDirs(ROOT)) {
  const relDirForAncestors = relPosix(dir);
  const ancestorSegments =
    relDirForAncestors === '' ? [] : relDirForAncestors.split('/');

  const files = fs
    .readdirSync(dir)
    .filter(isImplFile)
    .map(baseName)
    .sort();
  if (files.length < 2) continue;

  const prefixCounts = new Map();

  for (const file of files) {
    for (const prefix of prefixesFor(file)) {
      const members = files.filter((name) => matchesDomainPrefix(name, prefix));
      if (members.length >= 2) {
        prefixCounts.set(prefix, members);
      }
    }
  }

  const sortedPrefixes = [...prefixCounts.keys()].sort(
    (a, b) => b.split('-').length - a.split('-').length || b.length - a.length,
  );

  const claimed = new Set();
  for (const prefix of sortedPrefixes) {
    const members = prefixCounts.get(prefix);
    if (!members) continue;
    const uncovered = members.filter((m) => !claimed.has(m));
    if (uncovered.length < 2) continue;

    // Prefix no más específico que algún ancestro (padre, abuelo, …) ya
    // contenedor → nesting inútil (evita encadenamiento infinito: no crear
    // entity-data-grid/render/entity-data-grid/ solo porque "entity-data-grid"
    // ya nombra una carpeta más arriba en la cadena).
    const alreadyScopedByAncestor = ancestorSegments.some(
      (segment) => segment === prefix || segment.startsWith(`${prefix}-`),
    );
    if (alreadyScopedByAncestor) {
      for (const m of members) claimed.add(m);
      continue;
    }

    const relDir = relPosix(dir) || '.';
    const allowed = ALLOW_FLAT_PREFIXES.get(relDir);
    if (allowed?.has(prefix)) {
      for (const m of members) claimed.add(m);
      continue;
    }

    violations.push({
      dir: relDir,
      prefix,
      files: members,
      hint: `Move to ${relDir !== '.' ? `${relDir}/` : ''}${prefix}/`,
    });
    for (const m of members) claimed.add(m);
  }
}

for (const group of CONCERN_GROUPS) {
  const parentDir = path.join(ROOT, group.dir);
  const nestedDir = path.join(parentDir, group.folder);
  const flatMembers = group.members.filter((m) => memberExists(parentDir, m));
  if (flatMembers.length === 0) continue;
  const allNested = group.members.every((m) => memberExists(nestedDir, m));
  if (allNested && flatMembers.length === 0) continue;
  if (flatMembers.length > 0) {
    violations.push({
      dir: group.dir,
      prefix: group.folder,
      files: flatMembers,
      hint: `Concern group → move into ${group.dir}/${group.folder}/`,
    });
  }
}

if (violations.length > 0) {
  console.error(
    'Domain-folder violations (AGENTS.md → Carpetas por dominio):\n',
  );
  for (const v of violations) {
    console.error(`- ${v.dir}/  prefix "${v.prefix}"`);
    console.error(`  files: ${v.files.join(', ')}`);
    console.error(`  fix: ${v.hint}\n`);
  }
  process.exit(1);
}

console.warn('check-domain-folders: ok');
