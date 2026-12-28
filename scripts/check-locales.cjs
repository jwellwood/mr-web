#!/usr/bin/env node
const fs = require('fs').promises;
const path = require('path');

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'src');
const KEY_PATTERN = /^[A-Z][A-Z0-9_]*$/;
const LEGACY_GROUP_NAMES = new Set(['PAGES', 'FORM']);

async function findLocalesDirs(dir) {
  const results = [];
  async function walk(d) {
    let entries;
    try {
      entries = await fs.readdir(d, { withFileTypes: true });
    } catch (e) {
      return;
    }
    for (const ent of entries) {
      const p = path.join(d, ent.name);
      if (ent.isDirectory()) {
        if (ent.name === 'locales') results.push(p);
        await walk(p);
      }
    }
  }
  await walk(dir);
  return results;
}

function flattenKeys(obj, prefix = '') {
  const keys = [];
  for (const k of Object.keys(obj || {})) {
    const val = obj[k];
    const key = prefix ? `${prefix}.${k}` : k;
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      keys.push(...flattenKeys(val, key));
    } else {
      keys.push(key);
    }
  }
  return keys;
}

function validateLocale(value, file, prefix = '') {
  const problems = [];

  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return [`${file}: locale root must be an object`];
  }

  for (const [key, child] of Object.entries(value)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (!KEY_PATTERN.test(key)) {
      problems.push(`${file}: ${fullKey} must use uppercase snake case`);
    }
    if (LEGACY_GROUP_NAMES.has(key)) {
      problems.push(`${file}: use ${key === 'PAGES' ? 'PAGE' : 'FORMS'} instead of ${fullKey}`);
    }

    if (child && typeof child === 'object' && !Array.isArray(child)) {
      if (Object.keys(child).length === 0) {
        problems.push(`${file}: ${fullKey} must not be empty`);
      } else {
        problems.push(...validateLocale(child, file, fullKey));
      }
    } else if (typeof child !== 'string') {
      problems.push(`${file}: ${fullKey} must contain a string or group`);
    } else if (!prefix) {
      problems.push(`${file}: ${fullKey} must be a group, not a root-level string`);
    }
  }

  return problems;
}

async function readJson(file) {
  const txt = await fs.readFile(file, 'utf8');
  return JSON.parse(txt);
}

async function checkDir(dir) {
  const files = await fs.readdir(dir);
  const jsonFiles = files.filter(f => f.endsWith('.json'));
  if (jsonFiles.length === 0) return { ok: true };

  const map = {};
  for (const jf of jsonFiles) {
    try {
      const file = path.join(dir, jf);
      map[jf] = await readJson(file);
      const invalid = validateLocale(map[jf], file);
      if (invalid.length) {
        return { ok: false, invalid };
      }
    } catch (err) {
      return { ok: false, error: `Failed to parse ${path.join(dir, jf)}: ${err.message}` };
    }
  }

  if (!map['en.json']) return { ok: true }; // no canonical english file — skip

  const enKeys = new Set(flattenKeys(map['en.json']));
  const problems = [];

  for (const [fname, content] of Object.entries(map)) {
    if (fname === 'en.json') continue;
    const otherKeys = new Set(flattenKeys(content));
    const missing = [...enKeys].filter(k => !otherKeys.has(k));
    const extra = [...otherKeys].filter(k => !enKeys.has(k));
    if (missing.length || extra.length) {
      problems.push({ file: path.join(dir, fname), missing, extra });
    }
  }

  return { ok: problems.length === 0, problems };
}

async function main() {
  const dirs = await findLocalesDirs(SRC);
  if (!dirs.length) {
    console.log('No locales directories found under src/.');
    return process.exit(0);
  }

  let hasError = false;
  for (const d of dirs) {
    // check each 'locales' dir
    const res = await checkDir(d);
    if (!res.ok) {
      hasError = true;
      if (res.error) {
        console.error(res.error);
      }
      if (res.invalid) {
        for (const problem of res.invalid) console.error(problem);
      }
      if (res.problems) {
        for (const p of res.problems) {
          console.error(`\nLocale key mismatch in ${p.file}:`);
          for (const k of p.missing) console.error(`  - ${k}`);
          for (const k of p.extra) console.error(`  + ${k}`);
        }
      }
    }
  }

  if (hasError) {
    console.error('\nLocale parity check failed.');
    process.exit(1);
  }

  console.log('Locale parity check passed.');
  process.exit(0);
}

main().catch(err => {
  console.error('Unexpected error running locales check:', err);
  process.exit(2);
});
