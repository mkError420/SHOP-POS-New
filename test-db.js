const db = require('./database/db');

async function testDatabase() {
    try {
        console.log('Initializing database...');
        await db.initialize();
        
        console.log('Testing database operations...');
        
        // Test getting all products
        const products = await db.all('SELECT * FROM products');
        console.log(`Found ${products.length} products`);
        
        // Test getting all sales
        const sales = await db.all('SELECT * FROM sales');
        console.log(`Found ${sales.length} sales`);
        
        console.log('Database test completed successfully!');
        
        // Close database
        await db.close();
    } catch (error) {
        console.error('Database test failed:', error);
    }
}

testDatabase();
