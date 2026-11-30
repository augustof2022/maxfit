import { EXERCISE_BY_ID } from '../../src/core/exercises.ts';
import { ROWS, GROUPS, ladderOf, exOf, tierOf, starters, GEAR_RULE, CUE_EDITS, reach, KITS } from './proposal.ts';
const NAME: Record<string, string> = { chest: 'Chest', back: 'Back', shoulders: 'Shoulders', biceps: 'Biceps', triceps: 'Triceps', forearms_grip: 'Forearms & grip', core: 'Abs & core', legs: 'Legs (quads & hamstrings)', glutes: 'Glutes', calves: 'Calves', cardio: 'Cardio', mobility: 'Stretching & mobility' };
const nm = (id: string) => exOf(id).name;
const unit = (id: string, m?: string) => { const mm = m ?? exOf(id).measures[0]; return mm === 'time' ? 's' : mm === 'distance' ? ' km' : mm === 'weight' ? ' kg' : mm === 'speed' ? ' s (faster)' : ' reps'; };
function txt(r: any): string {
  switch (r.type) {
    case 'start': return '**Starter** (day 1)';
    case 'secret': return 'Secret (chest only)';
    case 'streak': return `${r.days}-day streak`;
    case 'sessions': return `${r.count} sessions`;
    case 'level': return `level ${r.level}`;
    case 'record': return `${nm(r.exerciseId)} ${r.value}${unit(r.exerciseId, r.measure)}${r.loaded ? ' (loaded set)' : ''}`;
    case 'all': return r.rules.map((x: any) => (x.type === 'any' ? `(${txt(x)})` : txt(x))).join(' + ');
    case 'any': return r.rules.map((x: any) => (x.type === 'all' ? `[${txt(x)}]` : txt(x))).join(' OR ');
  }
  return '?';
}
const CH: Record<string, string> = { keep: 'same as main', start: '**promoted to starter**', or: '**main rule OR new path**', loaded: '**N4: loaded set**', new: '**NEW**' };
let out = '';
// per group ladders
for (const g of GROUPS) {
  out += `\n### ${NAME[g]} (\`${g}\`)\n\n`;
  for (const l of ['bw', 'eq']) {
    const rows = ROWS.filter((r) => r.group === g && ladderOf(r.id) === l).sort((a, b) => a.rank - b.rank);
    out += `**${l === 'bw' ? 'Bodyweight' : 'Equipment'} ladder** (${rows.length})\n\n| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |\n|---|---|---|---|---|---|---|---|\n`;
    for (const r of rows) {
      const e = exOf(r.id);
      out += `| ${r.rank} | \`${r.id}\` | ${e.name}${e.base ? ` (variation of \`${e.base}\`)` : ''} | ${tierOf(r.id)}${r.tier !== undefined && r.change !== 'new' && EXERCISE_BY_ID[r.id].tier !== r.tier ? ` (was ${EXERCISE_BY_ID[r.id].tier})` : ''} | ${e.equipment.join(', ') || '—'} | ${txt(r.rule)} | ${CH[r.change]} | ${r.src} |\n`;
    }
    out += '\n';
  }
}
require('fs').writeFileSync(__dirname + '/ladders.md', out);
// new moves full spec
let nw = '| id | name | group / ladder / rank | measures | beat | equipment | muscles | focus | goals | base | tier | cue | unlock | source |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|\n';
for (const r of ROWS.filter((x) => x.change === 'new')) {
  const e = r.ex!;
  nw += `| \`${e.id}\` | ${e.name} | ${r.group} / ${ladderOf(e.id)} / ${r.rank} | ${e.measures.join(', ')} | ${e.beat ? `same ${(e.beat as any).fixed}, beat ${(e.beat as any).beat}` : 'default'} | ${e.equipment.join(', ') || '—'} | ${e.muscles.join(', ')} | ${e.focus.join(', ')} | ${e.goals.join(', ') || '— (none fits)'} | ${e.base ? `\`${e.base}\`` : '—'} | ${e.tier} | ${e.cue} (${e.cue.length}) | ${txt(r.rule)} | ${r.src} |\n`;
}
require('fs').writeFileSync(__dirname + '/new.md', nw);
// JSON of every changed/new rule
let js = '';
for (const r of ROWS.filter((x) => x.change !== 'keep')) js += `${r.id}: ${JSON.stringify(r.rule)}\n`;
require('fs').writeFileSync(__dirname + '/rules.json.txt', js);
// starters
let st = '| group | bodyweight starters | equipment starters |\n|---|---|---|\n';
for (const g of GROUPS) st += `| ${NAME[g]} | ${starters(g, 'bw').map((i) => `\`${i}\``).join(', ')} | ${starters(g, 'eq').map((i) => `\`${i}\` (${exOf(i).equipment.join(', ')})`).join(', ')} |\n`;
require('fs').writeFileSync(__dirname + '/starters.md', st);
let gr = ''; for (const [id, r] of Object.entries(GEAR_RULE)) gr += `| \`${id}\` | ${txt(r)} |\n`;
require('fs').writeFileSync(__dirname + '/gear.md', gr);
let kits = ''; for (const [k, kit] of Object.entries(KITS)) { const x = reach(kit); kits += `| ${k} | ${kit.length > 10 ? 'all 37 items' : kit.join(', ') || '—'} | ${ROWS.filter((r) => (r.rule as any).type === 'start' && exOf(r.id).equipment.every((q) => kit.includes(q))).length} | ${x.doable.length} | ${x.have.size} |\n`; }
require('fs').writeFileSync(__dirname + '/kits.md', kits);
console.log('ok');
