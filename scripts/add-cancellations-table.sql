-- Crear tabla para registrar cancelaciones
CREATE TABLE IF NOT EXISTS subscription_cancellations (
    id SERIAL PRIMARY KEY,
    subscription_id INTEGER REFERENCES subscriptions(id),
    user_id INTEGER REFERENCES users(id),
    reason VARCHAR(255) NOT NULL,
    comments TEXT,
    cancelled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
