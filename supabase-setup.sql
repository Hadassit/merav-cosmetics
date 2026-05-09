-- ============================================================
-- מירב עובדיה קוסמטיקה — M.A
-- הרצי את הסקריפט הזה ב-SQL Editor של Supabase
-- ============================================================

-- יצירת טבלאות
CREATE TABLE treatment_types (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  color text NOT NULL DEFAULT '#b5507a',
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE clients (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name text NOT NULL,
  phone text DEFAULT '',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE appointments (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id uuid REFERENCES clients(id) ON DELETE SET NULL,
  treatment_type_id uuid REFERENCES treatment_types(id) ON DELETE SET NULL,
  appointment_date date NOT NULL,
  appointment_time time NOT NULL,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- הפעלת Row Level Security
ALTER TABLE treatment_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- מדיניות: רק משתמשים מחוברים יכולים לגשת לנתונים
CREATE POLICY "authenticated_full_access" ON treatment_types
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "authenticated_full_access" ON clients
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "authenticated_full_access" ON appointments
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- נתוני ברירת מחדל — סוגי טיפולים
INSERT INTO treatment_types (name, color, sort_order) VALUES
  (E'לק ג\'ל',      '#d455a0', 1),
  ('שפם-גבות',      '#c9a800', 2),
  ('שעוות',         '#e8920a', 3),
  ('מניקור',        '#378add', 4),
  ('פדיקור',        '#3a9e55', 5),
  ('טיפול פנים',   '#9b59d4', 6);
