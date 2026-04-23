// api/orders.js
import supabase from '../lib/db.js';

function uid() { return '_' + Math.random().toString(36).slice(2, 9); }

function toFront(o) {
  return {
    id: o.id, poNumber: o.po_number, supplierId: o.supplier_id,
    date: o.date, status: o.status,
    items: o.items || [],
    notes: o.notes || '',
    receivedDate: o.received_date,
  };
}

function toDB(b) {
  return {
    po_number: b.poNumber, supplier_id: b.supplierId,
    date: b.date, status: b.status || 'Pending',
    items: b.items || [],
    notes: b.notes || '',
    received_date: b.receivedDate || null,
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method === 'GET') {
    const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data.map(toFront));
  }

  if (req.method === 'POST') {
    const row = { id: uid(), ...toDB(req.body) };
    const { error } = await supabase.from('orders').insert(row);
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ ok: true, id: row.id });
  }

  // PUT — update status or full order  /api/orders?id=xxx
  if (req.method === 'PUT') {
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'id required' });
    const { error } = await supabase.from('orders').update(toDB(req.body)).eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ ok: true });
  }

  if (req.method === 'DELETE') {
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'id required' });
    const { error } = await supabase.from('orders').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ ok: true });
  }

  res.status(405).json({ error: 'Method not allowed' });
}