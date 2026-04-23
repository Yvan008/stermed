// api/suppliers.js
import supabase from '../lib/db.js';

function uid() { return '_' + Math.random().toString(36).slice(2, 9); }

function toFront(s) {
  return {
    id: s.id, name: s.name, contact: s.contact, email: s.email,
    phone: s.phone, country: s.country, hub: s.hub,
    leadDays: s.lead_days, rating: parseFloat(s.rating),
  };
}

function toDB(b) {
  return {
    name: b.name, contact: b.contact || '', email: b.email || '',
    phone: b.phone || '', country: b.country || '',
    hub: b.hub || 'Kigali',
    lead_days: b.leadDays || 7,
    rating: b.rating || 0,
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method === 'GET') {
    const { data, error } = await supabase.from('suppliers').select('*').order('name');
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data.map(toFront));
  }

  if (req.method === 'POST') {
    const row = { id: uid(), ...toDB(req.body) };
    const { error } = await supabase.from('suppliers').insert(row);
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ ok: true, id: row.id });
  }

  if (req.method === 'PUT') {
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'id required' });
    const { error } = await supabase.from('suppliers').update(toDB(req.body)).eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ ok: true });
  }

  if (req.method === 'DELETE') {
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'id required' });
    const { error } = await supabase.from('suppliers').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ ok: true });
  }

  res.status(405).json({ error: 'Method not allowed' });
}