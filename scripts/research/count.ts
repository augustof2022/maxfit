import { ROWS } from './proposal.ts';
const c: Record<string, string[]> = {};
for (const r of ROWS) (c[r.change] ??= []).push(r.id);
for (const [k, v] of Object.entries(c)) console.log(k, v.length, k === 'new' ? '' : v.join(' '));
let loaded = 0; const walk = (x: any) => { if (x.loaded) loaded++; (x.rules ?? []).forEach(walk); };
ROWS.filter((r) => r.change === 'new').forEach((r) => walk(r.rule)); console.log('loaded edges on new rows', loaded);
let l2 = 0; ROWS.filter((r) => r.change === 'or').forEach((r) => walk(r.rule)); console.log('loaded incl or rows', loaded);
