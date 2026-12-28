const { createClient } = require('@supabase/supabase-js');
const { verifyAdmin } = require('../../_utils/auth');
const formidable = require('formidable');
const fs = require('fs');

const ALLOWED_EXT = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Admin-only profile picture upload.
 * client-photos is a PRIVATE bucket (authenticated read only — see schema.sql),
 * so we store the STORAGE PATH in client_profiles.profile_image_url. The admin
 * UI renders a signed URL on demand; getPublicUrl() would 404 on a private bucket.
 */
module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { error, status } = await verifyAdmin(req);
  if (error) return res.status(status).json({ error });

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({ error: 'Server misconfiguration' });
  }

  const form = formidable({ maxFileSize: MAX_BYTES });

  try {
    const [fields, files] = await form.parse(req);
    const get = (v) => (Array.isArray(v) ? v[0] : v);
    const profile_id = get(fields.profile_id);
    const file = files.file?.[0] || files.image?.[0];

    if (!profile_id || !file) {
      return res.status(400).json({ error: 'Missing profile_id or file' });
    }

    const fileName = String(get(fields.fileName) || file.name || '').toLowerCase();
    const ext = fileName.includes('.') ? fileName.slice(fileName.lastIndexOf('.')) : '';
    const contentType = ALLOWED_EXT[ext];
    if (!contentType) {
      return res.status(400).json({ error: 'Unsupported file type. Allowed: jpg, jpeg, png, webp.' });
    }
    if (file.size > MAX_BYTES) {
      return res.status(413).json({ error: 'File too large. Max 5 MB.' });
    }

    const buffer = fs.readFileSync(file.filepath);
    const storagePath = `${profile_id}-${Date.now()}${ext}`;

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { error: uploadError } = await supabase.storage
      .from('client-photos')
      .upload(storagePath, buffer, { contentType, upsert: true });
    if (uploadError) throw uploadError;

    // Store the storage PATH (private bucket — no public URL).
    const { data: updatedProfile, error: updateError } = await supabase
      .from('client_profiles')
      .update({ profile_image_url: storagePath })
      .eq('id', profile_id)
      .select()
      .single();
    if (updateError) throw updateError;

    return res.status(200).json({ success: true, profile: updatedProfile, path: storagePath });
  } catch (err) {
    console.error('[UPLOAD-PICTURE] Error:', err);
    return res.status(500).json({ error: err.message });
  }
};
