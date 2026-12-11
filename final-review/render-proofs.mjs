import { readFileSync, writeFileSync } from 'node:fs';
import { renderProof } from '../fitch-html/index.mjs';
import { proofs } from './proofs.mjs';

// Run after changing a worked proof. The static tables also work on file://.
const page = new URL('./index.html', import.meta.url);
const original = readFileSync(page, 'utf8');
const renderedKeys = new Set();
const rendered = original.replace(
  /^( +)(<div class="proof" data-proof="([\w-]+)">)(?:\s*<table\b[\s\S]*?<\/table>)?\s*<\/div>/gm,
  (markup, indent, open, key) => {
    const proof = proofs[key];
    if (!proof || renderedKeys.has(key)) throw new Error(`Missing or duplicate proof: ${key}`);
    renderedKeys.add(key);
    const table = renderProof(proof.lines, { label: proof.label });
    return `${indent}${open}\n${table.split('\n').map(line => indent + '  ' + line).join('\n')}\n${indent}</div>`;
  },
);

if (renderedKeys.size !== Object.keys(proofs).length) {
  throw new Error('The page needs one placeholder for every worked proof.');
}
if (rendered !== original) writeFileSync(page, rendered);
