import { db } from '../data/db';

export type Ownership = { user_id: string; original_id: string };
const cursorKeys = ['pullSeq', 'pullTime', 'lastPush', 'lastPush:plans', 'syncBlocked:plans', 'lastSync'];

// Only the authenticated, read-only server mapping can authorize a different user ID.
export async function prepareSyncOwner(uid: string, link: Ownership | null, shared: boolean) {
  if (!uid || (shared && (!link || !link.original_id || link.user_id !== uid))) {
    throw new Error('Account not linked. Sign out and choose your original Google account.');
  }
  await db.transaction('rw', db.meta, async () => {
    const owner = (await db.meta.get('ownerId'))?.value;
    const bound = (await db.meta.get('linkedOwnerV1'))?.value;
    const moving = shared && !!link && !!owner && owner === link.original_id && !bound;
    if ((bound && (!shared || bound !== uid)) || (owner && owner !== uid && !moving)) {
      throw new Error('Different MaxFit account. Sign out and choose your original account. Keep your phone data.');
    }
    if (shared && !bound) {
      // The new server has its own cursor. Retry a full merge after any interrupted first sync.
      await db.meta.bulkDelete(cursorKeys);
      await db.meta.put({ key: 'linkedOwnerV1', value: uid });
    }
    if (owner !== uid) await db.meta.put({ key: 'ownerId', value: uid });
  });
}
