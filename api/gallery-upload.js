const { createClient } = require('@supabase/supabase-js');
const { verifyAdmin } = require('./_utils/auth');
const formidable = require('formidable');
const fs = require('fs');

// Hardening: extension whitelist + size cap. The admin UI passes fileName, so
// validate it (Appoint's pattern names files by record id; ours passes names).
const ALLOWED_EXT = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Admin-only gallery image upload (portfolio bucket — gallery items live here,
 * see schema.sql). Mirrors Appoint's multipart upload pattern. The admin UI
 * (separate workstream) posts multipart with a `file` field and `fileName`.
 */
module.exports = async (req, res) => {
  const { error, status } = await verifyAdmin(req);
  if (error) return res.status(status).json({ error });

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

  const form = formidable({ maxFileSize: MAX_BYTES });

  try {
    const [files] = await form.parse(req);
    const file = files.file?.[0] || files.image?.[0];

    if (!file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const fileName = (files.fileName?.[0] || file.name || file.path || '').toLowerCase();
    const ext = fileName.slice(fileName.lastIndexOf('.'));
    const contentType = ALLOWED_EXT[ext];
    if (!contentType) {
      return res.status(400).json({ error: 'Unsupported file type. Allowed: jpg, jpeg, png, webp.' });
    }
    if (file.size > MAX_BYTES) {
      return res.status(413).json({ error: 'File too large. Max 5 MB.' });
    }

    const buffer = fs.readFileSync(file.filepath);

    // Portfolio bucket; upsert on same name = replace (gallery "fix image" flow).
    const { error: uploadError } = await supabase
      .storage
      .from('portfolio')
      .upload(fileName, buffer, { contentType, upsert: true });

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabase
      .storage
      .from('portfolio')
      .getPublicUrl(fileName);

    return res.status(200).json({ success: true, url: publicUrlData.publicUrl });
  } catch (error) {
    console.error('[GALLERY_UPLOAD] Error:', error.message);
    return res.status(500).json({ error: error.message });
  }
};
