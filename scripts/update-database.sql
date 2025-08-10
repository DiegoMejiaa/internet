-- Agregar más campos a la tabla de usuarios para información más completa
ALTER TABLE users ADD COLUMN IF NOT EXISTS cedula VARCHAR(20);
ALTER TABLE users ADD COLUMN IF NOT EXISTS city VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS references TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS installation_type VARCHAR(50);
ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_date DATE;

-- Agregar campos adicionales a suscripciones
ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS installation_address TEXT;
ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS installation_notes TEXT;
ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS installation_date DATE;
