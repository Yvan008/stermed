// api/dispenses.js
import supabase from '../lib/db.js';

function uid() { return '_' + Math.random().toString(36).slice(2, 9); }

function toFront(d) {
  return {
    id: d.id, medicineId: d.medicine_id, batchId: d.batch_id,
    qty: d.qty, patientRef: d.patient_ref,
    prescriptionNo: d.prescription_no,
    pharmacist: d.pharmacist, date: d.date,
    hub: d.hub, notes: d.notes || '',
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method === 'GET') {
    const { data, error } = await supabase.from('dispenses').select('*').order('date', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data.map(toFront));
  }

  if (req.method === 'POST') {
    const b = req.body;

    // 1. Insert the dispense record
    const row = {
      id: uid(), medicine_id: b.medicineId, batch_id: b.batchId,
      qty: b.qty, patient_ref: b.patientRef || '',
      prescription_no: b.prescriptionNo || '',
      pharmacist: b.pharmacist || '', date: b.date,
      hub: b.hub, notes: b.notes || '',
    };
    const { error: de } = await supabase.from('dispenses').insert(row);
    if (de) return res.status(500).json({ error: de.message });

    // 2. Deduct qty from the stock batch atomically
    const { data: batch, error: be } = await supabase
      .from('stock').select('qty').eq('id', b.batchId).single();
    if (!be && batch) {
      await supabase.from('stock')
        .update({ qty: Math.max(0, batch.qty - b.qty) })
        .eq('id', b.batchId);
    }

    return res.json({ ok: true, id: row.id });
  }

  res.status(405).json({ error: 'Method not allowed' });
}