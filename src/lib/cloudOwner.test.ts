import 'fake-indexeddb/auto';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { db } from '../data/db';
import { prepareSyncOwner } from './cloudOwner';

const link = { original_id: 'previous', user_id: 'current' };
const cursors = ['pullSeq', 'pullTime', 'lastPush', 'lastPush:plans', 'syncBlocked:plans', 'lastSync'];

beforeEach(async () => {
  await db.open();
  await db.meta.put({ key: 'ownerId', value: 'previous' });
  await db.meta.bulkPut(cursors.map((key) => ({ key, value: 99 })));
  await db.meta.put({ key: 'untouched', value: true });
  await db.photos.put({ id: 'photo' } as any);
  await db.sessions.put({ id: 'workout', updatedAt: 44 } as any);
  await db.plans.put({ id: 'offline-plan', updatedAt: 55 } as any);
});
afterEach(async () => { await db.delete(); });

it('relinks once, resets the old pull and push marks and preserves device data', async () => {
  await prepareSyncOwner('current', link, true);
  expect((await db.meta.get('ownerId'))?.value).toBe('current');
  expect((await db.meta.get('untouched'))?.value).toBe(true);
  for (const key of cursors) expect(await db.meta.get(key)).toBeUndefined();
  expect(await db.sessions.count()).toBe(1);
  expect(await db.photos.count()).toBe(1);
  expect(await db.plans.count()).toBe(1);
  await db.meta.put({ key: 'pullSeq', value: 17 });
  await prepareSyncOwner('current', link, true);
  expect((await db.meta.get('pullSeq'))?.value).toBe(17);
});
it('fails closed on an absent mapping or the wrong cloud or phone account', async () => {
  await expect(prepareSyncOwner('current', null, true)).rejects.toThrow();
  await expect(prepareSyncOwner('other', link, true)).rejects.toThrow();
  await expect(prepareSyncOwner('current', { ...link, original_id: 'unrelated' }, true)).rejects.toThrow();
  expect((await db.meta.get('ownerId'))?.value).toBe('previous');
  expect((await db.meta.get('lastPush'))?.value).toBe(99);
});
it('retains standalone ownership checks and prevents switching back after linking', async () => {
  await prepareSyncOwner('previous', null, false);
  await expect(prepareSyncOwner('other', null, false)).rejects.toThrow();
  await prepareSyncOwner('current', link, true);
  await expect(prepareSyncOwner('previous', null, false)).rejects.toThrow();
  await expect(prepareSyncOwner('current', null, false)).rejects.toThrow();
});
it('can bind an empty phone with a verified link', async () => {
  await db.meta.clear();
  await prepareSyncOwner('current', link, true);
  expect((await db.meta.get('linkedOwnerV1'))?.value).toBe('current');
});
