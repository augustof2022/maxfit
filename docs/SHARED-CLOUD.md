# Shared cloud migration

The Android client can use the original standalone server or a linked project with Google sign-in. The application ID, signing setup, and local database stay unchanged. No credentials or personal mappings belong in source control.

## Before switching

- Export a phone backup. Save progress photos separately from Body. Sync the old server and avoid editing data on other devices during the move.
- For a new shared installation only, review supabase/shared/install.sql. It creates a private schema and a small public API. Run once on a project with no conflicting MaxFit objects. Do not rerun this on an existing installation.
- Privately provision one account link per verified owner. The original user ID and the new user ID must refer to the same person. No client can create the mapping. Keep backup data and migration values outside the repository.
- Import the sync rows including deletion markers under the new account. Preserve the cursor and set the sequence above imported rows. Check all payloads before changing the client.
- Verify Google sign-in for the destination project and add the exact redirect app.maxfit.tracker://auth/callback to the allowed redirect URLs. Keep existing URLs. The browser version also needs its own exact return URL if used.
- Change the repository's VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY variables together to the shared project URL and its publishable client key. Never use a secret key. Rebuild on main. A branch build does not change the update release.

## Prove the switch

1. Install the signed APK as an update with the existing app still installed.
2. Look for Linked cloud in Settings. Choose Continue with Google and select the linked account. No password or sign-up is needed for a linked account.
3. Sync again. Check old records and plans, restart, and confirm the sign-in and records persist. Compare a recent change with the destination cloud.
4. Keep the old project available until all devices have moved. If anything fails, keep the device data, backups and both projects. Never erase data to resolve an account mismatch. Reconcile changes before any rollback.

The first verified link clears only the sync markers. It retains local workouts, plans and photos, then pulls the remote copy before pushing locally newer changes. Unlinked accounts cannot switch the local owner. The old login screen remains available to users of the standalone backend. Do not expose the private schema in the Data API. The public view and functions use invoker privileges and row-level security.
