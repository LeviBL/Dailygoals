import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.120.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function respond(status: number, body: { deleted: true } | { error: string }) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  if (req.method !== 'POST') return respond(405, { error: 'Method not allowed.' });

  const token = req.headers.get('Authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];
  if (!token) return respond(401, { error: 'Sign in to delete your account.' });

  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const options = { auth: { persistSession: false, autoRefreshToken: false } };
    const client = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, options);
    const { data: { user }, error: authError } = await client.auth.getUser(token);
    if (authError || !user) {
      console.warn('[delete-account] Request rejected during session verification', { status: authError?.status });
      return respond(401, { error: 'Sign in again to delete your account.' });
    }

    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, options);
    const { error } = await admin.auth.admin.deleteUser(user.id);
    if (error) {
      console.error('[delete-account] Supabase could not delete the verified account', { status: error.status, code: error.code });
      return respond(500, { error: 'We couldn’t delete your account. Try again.' });
    }

    console.info('[delete-account] Verified account deleted');
    return respond(200, { deleted: true });
  } catch {
    console.error('[delete-account] Unexpected failure');
    return respond(500, { error: 'We couldn’t delete your account. Try again.' });
  }
});
