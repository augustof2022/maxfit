import { EXERCISES } from '../../src/core/exercises.ts';
for (const e of EXERCISES) if (e.cue.length > 130) console.log(e.id, e.cue.length);
