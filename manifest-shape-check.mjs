import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const kind = value => value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;

export function check(exportsSnapshot, expectedType) {
  if (!record(exportsSnapshot)) throw new Error('Expected a JSON object keyed by export name');
  const candidates = [];
  for (const [name, entry] of Object.entries(exportsSnapshot)) {
    if (!record(entry) || !Object.hasOwn(entry, 'manifest')) continue;
    const manifest = entry.manifest;
    const issues = [];
    if (!record(manifest)) issues.push({ field:'manifest', reason:'not-object', actual:kind(manifest) });
    else {
      for (const field of ['name','type']) {
        if (!Object.hasOwn(manifest,field)) issues.push({field,reason:'missing'});
        else if (typeof manifest[field] !== 'string') {
          issues.push({field,reason:'not-string',actual:kind(manifest[field])});
        } else if (!manifest[field].trim()) issues.push({field,reason:'blank'});
      }
      if (expectedType && !issues.some(x=>x.field==='type') && manifest.type !== expectedType) {
        issues.push({field:'type',reason:'unexpected-value',expected:expectedType,actual:manifest.type});
      }
    }
    candidates.push({export:name, issues});
  }
  if (!candidates.length) return {state:'missing-manifest-export', candidates};
  const valid = candidates.filter(x => !x.issues.length).length;
  return {state: valid===1?'one-matching-shape':valid?'multiple-matching-shapes':'invalid-manifest', candidates};
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  try {
    const [file,type] = process.argv.slice(2);
    if (!file || process.argv.length > 4 || type === '') throw new Error('Usage: node manifest-shape-check.mjs snapshot.json [expected-type]');
    const data = JSON.parse(fs.readFileSync(file,'utf8'));
    const output = check(data,type);
    console.log(JSON.stringify(output,null,2));
    if(output.state!=='one-matching-shape') process.exitCode=1;
  } catch(err) {
    console.error(err.message);
    process.exitCode=2;
  }
}
