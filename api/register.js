// api/register.js
import supabase from '../lib/db.js';

function uid() { return '_' + Math.random().toString(36).slice(2, 9); }

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { username, email, password, hub } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });

  const newUser = { id: uid(), username, email: email || '', password, role: 'Admin', hub: hub || 'Kigali' };

  const { error } = await supabase.from('users').insert(newUser);
  if (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'Username already exists' });
    return res.status(500).json({ error: error.message });
  }

  const { password: _, ...safeUser } = newUser;
  res.json({ ok: true, user: safeUser });
}