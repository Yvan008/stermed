// api/stock.js
import supabase from '../lib/db.js';

function uid() { return '_' + Math.random().toString(36).slice(2, 9); }

function toFront(s) {
  return {
    id: s.id, medicineId: s.medicine_id, batchNo: s.batch_no,
    lotNo: s.lot_no, qty: s.qty, expiryDate: s.expiry_date,
    hub: s.hub, supplierId: s.supplier_id,
    receivedDate: s.received_date, unitCost: parseFloat(s.unit_cost),
  };
}

function toDB(b) {
  return {
    medicine_id: b.medicineId, batch_no: b.batchNo,
    lot_no: b.lotNo, qty: b.qty || 0,
    expiry_date: b.expiryDate, hub: b.hub,
    supplier_id: b.supplierId || null,
    received_date: b.receivedDate || null,
    unit_cost: b.unitCost || 0,
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method === 'GET') {
    const { data, error } = await supabase.from('stock').select('*').order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data.map(toFront));
  }

  if (req.method === 'POST') {
    const row = { id: uid(), ...toDB(req.body) };
    const { error } = await supabase.from('stock').insert(row);
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ ok: true, id: row.id });
  }

  if (req.method === 'PUT') {
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'id required' });
    const { error } = await supabase.from('stock').update(toDB(req.body)).eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ ok: true });
  }

  if (req.method === 'DELETE') {
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'id required' });
    const { error } = await supabase.from('stock').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ ok: true });
  }

  res.status(405).json({ error: 'Method not allowed' });
}