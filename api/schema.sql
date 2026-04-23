-- ═══════════════════════════════════════════════
-- STERMED · Supabase PostgreSQL Schema
-- Paste this entire file into Supabase → SQL Editor → Run
-- ═══════════════════════════════════════════════

-- USERS
create table if not exists users (
  id text primary key,
  username text unique not null,
  email text,
  password text not null,
  role text not null default 'Pharmacist',
  hub text not null default 'Kigali',
  created_at timestamptz default now()
);

-- MEDICINES
create table if not exists medicines (
  id text primary key,
  name text not null,
  generic text,
  category text,
  form text,
  strength text,
  unit text,
  storage text,
  controlled boolean default false,
  reorder_level integer default 0,
  cost_price numeric(10,4) default 0,
  sell_price numeric(10,4) default 0,
  created_at timestamptz default now()
);

-- SUPPLIERS
create table if not exists suppliers (
  id text primary key,
  name text not null,
  contact text,
  email text,
  phone text,
  country text,
  hub text,
  lead_days integer default 7,
  rating numeric(3,1) default 0,
  created_at timestamptz default now()
);

-- STOCK (inventory batches)
create table if not exists stock (
  id text primary key,
  medicine_id text references medicines(id) on delete cascade,
  batch_no text,
  lot_no text,
  qty integer default 0,
  expiry_date date,
  hub text,
  supplier_id text references suppliers(id) on delete set null,
  received_date date,
  unit_cost numeric(10,4) default 0,
  created_at timestamptz default now()
);

-- PURCHASE ORDERS
create table if not exists orders (
  id text primary key,
  po_number text unique not null,
  supplier_id text references suppliers(id) on delete set null,
  date date,
  status text default 'Pending',
  items jsonb default '[]',
  notes text,
  received_date date,
  created_at timestamptz default now()
);

-- DISPENSES
create table if not exists dispenses (
  id text primary key,
  medicine_id text references medicines(id) on delete set null,
  batch_id text references stock(id) on delete set null,
  qty integer not null,
  patient_ref text,
  prescription_no text,
  pharmacist text,
  date date,
  hub text,
  notes text,
  created_at timestamptz default now()
);

-- AUDIT LOG
create table if not exists audit (
  id text primary key,
  action text not null,
  details text,
  username text,
  created_at timestamptz default now()
);

-- ═══════════════════════════════════════════════
-- SEED DATA — runs only if tables are empty
-- ═══════════════════════════════════════════════

insert into users (id, username, email, password, role, hub) values
  ('u1', 'admin',      'admin@stermed.com',  'admin1234',  'Admin',      'Kigali'),
  ('u2', 'pharmacist', 'pharma@stermed.com', 'pharma1234', 'Pharmacist', 'London'),
  ('u3', 'auditor',    'audit@stermed.com',  'audit1234',  'Auditor',    'Dubai')
on conflict (id) do nothing;

insert into medicines (id, name, generic, category, form, strength, unit, storage, controlled, reorder_level, cost_price, sell_price) values
  ('m1','Paracetamol 500mg','Acetaminophen','Analgesic','Tablet','500mg','Tablets','Room Temperature',false,100,0.05,0.15),
  ('m2','Amoxicillin 250mg','Amoxicillin','Antibiotic','Capsule','250mg','Capsules','Room Temperature',false,80,0.12,0.35),
  ('m3','Metformin 500mg','Metformin HCl','Antidiabetic','Tablet','500mg','Tablets','Room Temperature',false,60,0.08,0.20),
  ('m4','Cromsol B-12','Cyanocobalamin','Vitamin','Injection','1000mcg','Vials','Refrigerated (2-8°C)',false,50,1.20,3.50),
  ('m5','Ibuprofen 400mg','Ibuprofen','NSAID','Tablet','400mg','Tablets','Room Temperature',false,75,0.06,0.18),
  ('m6','Morphine 10mg','Morphine Sulfate','Opioid Analgesic','Injection','10mg/ml','Ampoules','Room Temperature',true,20,2.50,8.00),
  ('m7','Artemether/Lumefantrine','Co-artemether','Antimalarial','Tablet','20/120mg','Tablets','Room Temperature',false,100,0.45,1.20),
  ('m8','ORS Sachets','Oral Rehydration Salts','Electrolyte','Sachet','WHO Standard','Sachets','Room Temperature',false,200,0.10,0.30)
on conflict (id) do nothing;

insert into suppliers (id, name, contact, email, phone, country, hub, lead_days, rating) values
  ('sup1','MedSupply Rwanda','Jean-Pierre Habimana','jp@medsupply.rw','+250 788 123 456','Rwanda','Kigali',3,4.8),
  ('sup2','PharmaLink UK','Sarah Thompson','sarah@pharmalink.co.uk','+44 20 7946 0958','United Kingdom','London',7,4.5),
  ('sup3','GulfMed Trading','Ahmed Al-Rashid','ahmed@gulfmed.ae','+971 4 123 4567','UAE','Dubai',5,4.6)
on conflict (id) do nothing;

insert into stock (id, medicine_id, batch_no, lot_no, qty, expiry_date, hub, supplier_id, received_date, unit_cost) values
  ('s1','m1','BT-2024-001','LOT-A1',450,'2026-08-15','Kigali','sup1','2024-01-10',0.05),
  ('s2','m1','BT-2024-045','LOT-A2',80,'2026-06-30','London','sup2','2024-03-15',0.05),
  ('s3','m2','BT-2024-012','LOT-B1',320,'2027-02-20','Kigali','sup1','2024-01-20',0.12),
  ('s4','m3','BT-2024-023','LOT-C1',55,'2026-12-01','Dubai','sup3','2024-02-05',0.08),
  ('s5','m4','BT-2024-034','LOT-D1',400,'2027-05-10','Kigali','sup1','2024-02-20',1.20),
  ('s6','m5','BT-2024-056','LOT-E1',180,'2026-07-20','London','sup2','2024-03-01',0.06),
  ('s7','m6','BT-2024-067','LOT-F1',15,'2027-03-15','Kigali','sup1','2024-03-10',2.50),
  ('s8','m7','BT-2024-078','LOT-G1',600,'2028-01-30','Dubai','sup3','2024-03-20',0.45),
  ('s9','m8','BT-2024-089','LOT-H1',1200,'2027-09-15','Kigali','sup1','2024-04-01',0.10),
  ('s10','m2','BT-2024-100','LOT-B2',45,'2026-09-30','Dubai','sup3','2024-04-10',0.12),
  ('s11','m6','BT-2024-111','LOT-F2',8,'2027-06-20','London','sup2','2024-04-15',2.50),
  ('s12','m3','BT-2024-122','LOT-C2',200,'2027-11-10','Kigali','sup1','2024-04-20',0.08)
on conflict (id) do nothing;

insert into orders (id, po_number, supplier_id, date, status, items, notes, received_date) values
  ('po1','PO-2024-001','sup1','2024-03-01','Received','[{"medicineId":"m1","qty":500,"unitCost":0.05},{"medicineId":"m4","qty":200,"unitCost":1.20}]','Urgent restock for Kigali.','2024-03-04'),
  ('po2','PO-2024-002','sup2','2024-04-18','Pending','[{"medicineId":"m2","qty":300,"unitCost":0.12},{"medicineId":"m5","qty":400,"unitCost":0.06}]','Quarterly restock London.',null)
on conflict (id) do nothing;

insert into dispenses (id, medicine_id, batch_id, qty, patient_ref, prescription_no, pharmacist, date, hub, notes) values
  ('d1','m1','s1',30,'PAT-001','RX-20240401-001','pharmacist','2024-04-01','Kigali',''),
  ('d2','m2','s3',20,'PAT-002','RX-20240402-001','pharmacist','2024-04-02','Kigali',''),
  ('d3','m7','s8',15,'PAT-003','RX-20240403-001','pharmacist','2024-04-03','Dubai','Malaria course'),
  ('d4','m6','s7',2,'PAT-004','RX-20240403-002','pharmacist','2024-04-03','Kigali','CONTROLLED — double verified'),
  ('d5','m8','s9',50,'PAT-005','RX-20240404-001','pharmacist','2024-04-04','Kigali','Cholera prevention'),
  ('d6','m3','s4',60,'PAT-006','RX-20240405-001','pharmacist','2024-04-05','Dubai','3 month supply'),
  ('d7','m1','s2',20,'PAT-007','RX-20240406-001','pharmacist','2024-04-06','London',''),
  ('d8','m5','s6',14,'PAT-007','RX-20240407-001','pharmacist','2024-04-07','London','')
on conflict (id) do nothing;