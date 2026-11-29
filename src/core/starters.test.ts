import { describe, expect, it } from 'vitest';
import { STARTER_IDS } from './exercises';
import { withStarters } from './starters';

describe('withStarters (starter moves for existing users)', () => {
  it('adds missing starters after the old ids', () => {
    expect(withStarters(['push_up', 'run'], ['push_up', 'run', 'squat', 'plank'])).toEqual(['push_up', 'run', 'squat', 'plank']);
  });
  it('keeps old and unknown ids (unlocks never re-lock)', () => {
    const out = withStarters(['retired_move', 'push_up'], ['run']);
    expect(out).toEqual(['retired_move', 'push_up', 'run']);
  });
  it('no duplicates, even if the starter list repeats an id', () => {
    const out = withStarters(['run'], ['run', 'squat', 'squat']);
    expect(out).toEqual(['run', 'squat']);
    expect(new Set(out).size).toBe(out.length);
  });
  it('returns the same array (no write) when nothing is missing', () => {
    const u = ['push_up', 'run', 'squat', 'extra'];
    expect(withStarters(u, ['run', 'push_up'])).toBe(u);
    expect(withStarters(u, [])).toBe(u);
  });
  it('does not change the input array', () => {
    const u = ['push_up'];
    withStarters(u, ['run']);
    expect(u).toEqual(['push_up']);
  });
  it('a broken profile without an unlocked list gets the starters', () => {
    expect(withStarters(undefined, ['run'])).toEqual(['run']);
    expect(withStarters(null, [])).toEqual([]);
  });
  it('works with the real STARTER_IDS: a profile from the old ladder gets every starter', () => {
    const out = withStarters(['push_up'], STARTER_IDS);
    for (const id of STARTER_IDS) expect(out).toContain(id);
    expect(out[0]).toBe('push_up');
    expect(withStarters(out, STARTER_IDS)).toBe(out);
  });
});
