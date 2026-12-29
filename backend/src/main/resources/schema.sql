CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    name_key VARCHAR(255) NOT NULL,
    category VARCHAR(32) NOT NULL,
    price_cents INT NOT NULL,
    active BOOLEAN NOT NULL
);

-- Mirrors the MongoDB index shapes recommended by the spec:
-- (active, nameKey, _id) for broad / prefix-only searches
CREATE INDEX IF NOT EXISTS idx_products_active_name_id
    ON products (active, name_key, id);

-- (active, category, nameKey, _id) for category + prefix searches
CREATE INDEX IF NOT EXISTS idx_products_active_category_name_id
    ON products (active, category, name_key, id);
