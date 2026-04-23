// api/medicines.js
import supabase from '../lib/db.js';

function uid() { return '_' + Math.random().toString(36).slice(2, 9); }

// Map DB snake_case → frontend camelCase
function toFront(m) {
  return {
    id: m.id, name: m.name, generic: m.generic, category: m.category,
    form: m.form, strength: m.strength, unit: m.unit, storage: m.storage,
    controlled: m.controlled, reorderLevel: m.reorder_level,
    costPrice: parseFloat(m.cost_price), sellPrice: parseFloat(m.sell_price),
  };
}

// Map frontend camelCase → DB snake_case
function toDB(b) {
  return {
    name: b.name, generic: b.generic, category: b.category,
    form: b.form, strength: b.strength, unit: b.unit, storage: b.storage,
    controlled: b.controlled || false,
    reorder_level: b.reorderLevel || 0,
    cost_price: b.costPrice || 0,
    sell_price: b.sellPrice || 0,
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  // GET all
  if (req.method === 'GET') {
    const { data, error } = await supabase.from('medicines').select('*').order('name');
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data.map(toFront));
  }

  // POST — create
  if (req.method === 'POST') {
    const row = { id: uid(), ...toDB(req.body) };
    const { error } = await supabase.from('medicines').insert(row);
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ ok: true, id: row.id });
  }

  // PUT — update  /api/medicines?id=xxx
  if (req.method === 'PUT') {
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'id required' });
    const { error } = await supabase.from('medicines').update(toDB(req.body)).eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ ok: true });
  }

  // DELETE  /api/medicines?id=xxx
  if (req.method === 'DELETE') {
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'id required' });
    const { error } = await supabase.from('medicines').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ ok: true });
  }

  res.status(405).json({ error: 'Method not allowed' });
}