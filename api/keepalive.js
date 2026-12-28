const { createClient } = require('@supabase/supabase-js');

/**
 * Keep-alive endpoint — prevents Supabase free-tier projects from pausing.
 * Invoked by cron, performs a simple read to count as activity.
 */
module.exports = async (req, res) => {
  const auth = req.headers.authorization;
  if (!auth || auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ ok: false, error: 'unauthorized' });
  }

  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

  try {
    const { error } = await supabase
      .from('leads')
      .select('id')
      .limit(1);

    if (error) throw error;
    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
};
