-- Minimal seed: create an admin and some stores (replace password hashes with real bcrypt hashes)
-- You should generate bcrypt hashes using node or use the app to create users.

INSERT INTO users (name,email,password_hash,address,role)
VALUES
('System Administrator Example Name','admin@example.com','$2b$10$abcdefghijklmnopqrstuv', 'Admin Address', 'system_admin')
ON CONFLICT (email) DO NOTHING;

INSERT INTO users (name,email,password_hash,address,role)
VALUES
('Store Owner Example Long Name ABC','owner@example.com','$2b$10$abcdefghijklmnopqrstuv', 'Owner Address', 'store_owner')
ON CONFLICT (email) DO NOTHING;

INSERT INTO stores (name,email,address,owner_id)
VALUES
('Pune Electronics','pune@example.com','Pune, Maharashtra', (SELECT id FROM users WHERE email='owner@example.com'))
ON CONFLICT DO NOTHING;
