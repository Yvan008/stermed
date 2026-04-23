// api/login.js
import supabase from '../lib/db.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });

  const { data: users, error } = await supabase
    .from('users')
    .select('id, username, email, role, hub')
    .eq('username', username)
    .eq('password', password)
    .limit(1);

  if (error) return res.status(500).json({ error: error.message });
  if (!users || users.length === 0) return res.status(401).json({ error: 'Invalid credentials' });

  res.json({ ok: true, user: users[0] });
}