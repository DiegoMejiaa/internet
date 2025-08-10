-- Crear base de datos y tablas para la compañía de internet

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    role VARCHAR(20) DEFAULT 'client',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de planes de internet
CREATE TABLE IF NOT EXISTS plans (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    speed VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    description TEXT,
    features TEXT[],
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de suscripciones/compras
CREATE TABLE IF NOT EXISTS subscriptions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    plan_id INTEGER REFERENCES plans(id),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    monthly_payment DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insertar usuario admin por defecto
INSERT INTO users (email, password, name, role) VALUES 
('admin@internetcompany.com', '$2b$10$rQZ9QmjytWIHq8fJvXrqHuQlzJ5K5K5K5K5K5K5K5K5K5K5K5K5K5K', 'Administrador', 'admin');

-- Insertar planes de ejemplo
INSERT INTO plans (name, speed, price, description, features) VALUES 
('Plan Básico', '10 Mbps', 299.00, 'Perfecto para uso básico de internet', ARRAY['10 Mbps de velocidad', 'Instalación gratuita', 'Soporte 24/7']),
('Plan Estándar', '25 Mbps', 499.00, 'Ideal para familias pequeñas', ARRAY['25 Mbps de velocidad', 'Instalación gratuita', 'Soporte 24/7', 'Router incluido']),
('Plan Premium', '50 Mbps', 799.00, 'Para usuarios que demandan alta velocidad', ARRAY['50 Mbps de velocidad', 'Instalación gratuita', 'Soporte 24/7', 'Router premium', 'IP estática']),
('Plan Empresarial', '100 Mbps', 1299.00, 'Solución completa para empresas', ARRAY['100 Mbps de velocidad', 'Instalación gratuita', 'Soporte 24/7', 'Router empresarial', 'IP estática', 'Soporte técnico prioritario']);
