const { createClient } = require('@supabase/supabase-js');

// Simple per-IP rate limit (in-memory; per-instance on serverless — best-effort at
// this template level, but the 6-digit code space (~1M) is otherwise brute-forceable).
const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX = 30;
const hits = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const rec = hits.get(ip);
  if (!rec || now - rec.start > RATE_WINDOW_MS) {
    hits.set(ip, { start: now, count: 1 });
    return false;
  }
  rec.count += 1;
  return rec.count > RATE_MAX;
}

/**
 * Public returning-client lookup endpoint.
 * A client enters their 6-digit client_id; this returns their profile(s) and leads.
 * Security model mirrors Appoint/api/profiles.js: knowledge of the code = permission.
 * Uses SERVICE_ROLE_KEY to bypass RLS for the lookup.
 */
module.exports = async (req, res) => {
  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

  const { client_id } = req.query;
  if (!client_id || !/^\d{6}$/.test(client_id)) {
    return res.status(400).json({ error: 'Invalid or missing client_id (must be 6 digits).' });
  }

  // Basic rate limiting to prevent brute-force enumeration of client IDs.
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.connection.remoteAddress || 'unknown';
  if (isRateLimited(ip)) {
    return res.status(429).json({ error: 'Too many lookup requests. Please try again later.' });
  }

  try {
    // 1. Fetch the client record
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .select('*')
      .eq('client_id', client_id)
      .single();

    if (clientError) {
      return res.status(404).json({ error: 'Client not found.' });
    }

    // 2. Fetch associated profiles (client_profiles.client_id holds the 6-digit code)
    const { data: profiles, error: profilesError } = await supabase
      .from('client_profiles')
      .select('*')
      .eq('client_id', client_id);

    if (profilesError) throw profilesError;

    // 3. Fetch associated leads (leads.client_ref_id is the FK -> clients.id;
    //    the clients table has no client_ref_id column)
    const { data: leads, error: leadsError } = await supabase
      .from('leads')
      .select('*')
      .eq('client_ref_id', client.id)
      .order('created_at', { ascending: false })
      .limit(20);

    if (leadsError) throw leadsError;

    return res.status(200).json({ client, profiles, leads });
  } catch (error) {
    console.error('[PROFILE_LOOKUP] Error:', error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
};
