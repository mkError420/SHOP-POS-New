-- Create products table
CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    generic_name TEXT,
    company TEXT,
    buy_price REAL NOT NULL DEFAULT 0,
    sell_price REAL NOT NULL DEFAULT 0,
    stock INTEGER NOT NULL DEFAULT 0,
    expiry_date DATE,
    barcode TEXT UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create sales table
CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date DATETIME DEFAULT CURRENT_TIMESTAMP,
    total_amount REAL NOT NULL DEFAULT 0,
    discount REAL DEFAULT 0,
    net_amount REAL NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create sale_items table
CREATE TABLE IF NOT EXISTS sale_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sale_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    total REAL NOT NULL,
    FOREIGN KEY (sale_id) REFERENCES sales (id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
);

-- Create indexes for fast product search
CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
CREATE INDEX IF NOT EXISTS idx_products_generic_name ON products(generic_name);
CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);
CREATE INDEX IF NOT EXISTS idx_products_company ON products(company);
CREATE INDEX IF NOT EXISTS idx_products_expiry_date ON products(expiry_date);

-- Create indexes for sales
CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(date);
CREATE INDEX IF NOT EXISTS idx_sale_items_sale_id ON sale_items(sale_id);
CREATE INDEX IF NOT EXISTS idx_sale_items_product_id ON sale_items(product_id);

-- Insert sample data
INSERT OR IGNORE INTO products (name, generic_name, company, buy_price, sell_price, stock, expiry_date, barcode) VALUES
('Paracetamol 500mg', 'Paracetamol', 'Beximco', 2.50, 3.00, 100, '2025-12-31', '8901234567890'),
('Amoxicillin 500mg', 'Amoxicillin', 'Square', 15.00, 18.00, 50, '2024-06-30', '8901234567891'),
('Ibuprofen 400mg', 'Ibuprofen', 'Renata', 8.00, 10.00, 75, '2025-03-31', '8901234567892'),
('Omeprazole 20mg', 'Omeprazole', 'Eskayef', 12.00, 15.00, 30, '2024-09-30', '8901234567893'),
('Azithromycin 250mg', 'Azithromycin', 'Incepta', 25.00, 30.00, 25, '2024-08-31', '8901234567894');
