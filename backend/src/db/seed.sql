INSERT INTO users (email, full_name, company)
VALUES
  ('admin@example.com', 'Admin User', 'DemoCorp')
ON CONFLICT (email) DO NOTHING;
