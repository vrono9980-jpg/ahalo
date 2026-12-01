// api/status.js
const sessions = global._halo_sessions || (global._halo_sessions = {});

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method !== 'GET') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const { id } = req.query; // /api/status/:id → Vercel passes it as ?id=
  // Vercel dynamic route: /api/status/[id].js uses req.query.id
  // For /api/status.js?sessionId=... use req.query.sessionId
  const sessionId = req.query.sessionId || req.query.id;

  if (!sessionId || !sessions[sessionId]) {
    return res.status(404).json({ ok: false, error: 'session_not_found' });
  }

  const s = sessions[sessionId];
  return res.status(200).json({
    ok: true,
    status: s.status, // pending | declined | otp_sent
  });
};
