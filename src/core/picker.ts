// The exercise picker for plans (Renz, 2026-11-18, round 5; body parts 2026-11-30): a searchable list of the
// exercises he has unlocked AND can do at the place, browsed by the 12 body-part groups.
// Pure, unit-tested in picker.test.ts.

import { EQUIPMENT_BY_ID } from './equipment';
import { BODY_PART_NAME, EXERCISE_BY_ID, EXERCISES } from './exercises';
import type { BodyPart, EquipmentId, Exercise, PlanItem } from './types';

/** All groups, or one body-part group. */
export type PickerGroup = 'all' | BodyPart;
/** Any kit, bodyweight only (no equipment), or equipment only. */
export type PickerKit = 'any' | 'bodyweight' | 'equipment';

const equipmentName = (id: EquipmentId): string => EQUIPMENT_BY_ID[id]?.name ?? id;

/** "Bodyweight", or the equipment names: "Resistance band", "Barbell + plates, Flat bench". */
export function kitLine(ex: Exercise): string {
  return ex.equipment.length ? ex.equipment.map(equipmentName).join(', ') : 'Bodyweight';
}

/** "Abs & core · Bodyweight" / "Abs & core · Resistance band". */
export function groupLine(ex: Exercise): string {
  return `${BODY_PART_NAME[ex.group]} · ${kitLine(ex)}`;
}

/** Lower case, no accents or punctuation, so "push up" finds "Push-up". */
function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Does the exercise fit the kit filter? */
export function fitsKit(ex: Exercise, kit: PickerKit = 'any'): boolean {
  return kit === 'any' || (kit === 'bodyweight') === (ex.equipment.length === 0);
}

/** Filter the doable list by search text (name, group name, muscle), group and kit. Keeps the input order. */
export function filterExercises(list: Exercise[], f: { query?: string; group?: PickerGroup; kit?: PickerKit }): Exercise[] {
  const words = norm(f.query ?? '').split(' ').filter(Boolean);
  return list.filter((e) => {
    if (f.group && f.group !== 'all' && e.group !== f.group) return false;
    if (!fitsKit(e, f.kit)) return false;
    if (!words.length) return true;
    const hay = norm([e.name, BODY_PART_NAME[e.group], ...e.muscles].join(' '));
    return words.every((w) => hay.includes(w));
  });
}

/**
 * For a group's equipment ladder that has nothing open here: the equipment this place lacks for its
 * lowest-rank (non-secret) moves, in rank order, at most `max` ids.
 */
export function ladderNeeds(group: BodyPart, equipment: EquipmentId[], max = 2): EquipmentId[] {
  const moves = EXERCISES.filter((e) => e.group === group && e.equipment.length > 0 && e.unlock.type !== 'secret').sort((a, b) => a.rank - b.rank);
  const out: EquipmentId[] = [];
  for (const e of moves) {
    for (const id of e.equipment) if (!equipment.includes(id) && !out.includes(id)) out.push(id);
    if (out.length >= max) break;
  }
  return out.slice(0, max);
}

/**
 * "a pull-up bar", "a resistance band or dumbbells". Plural names (ending in "s") get no article;
 * names that start with two capitals keep their case; "an" before a vowel sound letter.
 */
export function needsText(ids: EquipmentId[]): string {
  return ids
    .map((id) => {
      const name = equipmentName(id);
      const word = /^[A-Z]{2}/.test(name) ? name : name[0].toLowerCase() + name.slice(1);
      if (/s$/.test(name)) return word;
      return `${/^[aeiou]/i.test(word) ? 'an' : 'a'} ${word}`;
    })
    .join(' or ');
}

/** "Chest, Abs & core +1": the plan's groups in plan order, at most `max` names, then how many more. */
export function groupsSummary(items: PlanItem[], max = 2): string {
  const names: string[] = [];
  for (const it of items) {
    const ex = EXERCISE_BY_ID[it.exerciseId];
    if (!ex) continue;
    const n = BODY_PART_NAME[ex.group];
    if (!names.includes(n)) names.push(n);
  }
  const more = names.length - max;
  return names.slice(0, max).join(', ') + (more > 0 ? ` +${more}` : '');
}
