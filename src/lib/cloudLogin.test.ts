import 'fake-indexeddb/auto';
import { afterEach, expect, it, vi } from 'vitest';

const bridge = vi.hoisted(() => ({ openGoogleLogin: vi.fn() }));
vi.mock('./native', () => ({ isNativeApp: true, MaxFitNative: bridge }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it('opens the exact Android callback in the system browser with PKCE and no session token', async () => {
  // No network connection or real user session required.
  vi.stubEnv('VITE_SUPABASE_URL', 'https://sample.supabase.co');
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'test-only');
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    if (!String(url).endsWith('/rest/v1/rpc/maxfit_cloud_mode')) throw new Error('unexpected request');
    return new Response(JSON.stringify('linked-v1'), { headers: { 'Content-Type': 'application/json' } });
  }));
  const { googleLogin, supabase } = await import('./sync');
  try {
    await googleLogin();
    expect(bridge.openGoogleLogin).toHaveBeenCalledTimes(1);
    const auth = new URL(bridge.openGoogleLogin.mock.calls[0][0].url);
    expect(auth.origin).toBe('https://sample.supabase.co');
    expect(auth.pathname).toBe('/auth/v1/authorize');
    expect(auth.searchParams.get('provider')).toBe('google');
    expect(auth.searchParams.get('redirect_to')).toBe('app.maxfit.tracker://auth/callback');
    expect(auth.searchParams.get('code_challenge')).toBeTruthy();
    expect(auth.searchParams.get('code_challenge_method')?.toLowerCase()).toBe('s256');
    expect(auth.searchParams.has('access_token')).toBe(false);
    expect(auth.searchParams.has('code_verifier')).toBe(false);
  } finally {
    supabase?.auth.stopAutoRefresh();
  }
});
