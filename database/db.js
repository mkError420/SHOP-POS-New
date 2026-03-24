const SQLDatabase = require('sql.js');
const path = require('path');
const fs = require('fs');

class Database {
    constructor() {
        this.dbPath = path.join(__dirname, 'pharmacy.db');
        this.db = null;
        this.dbFile = null;
    }

    async connect() {
        try {
            let databaseData = null;
            
            // Try to load existing database file
            if (fs.existsSync(this.dbPath)) {
                databaseData = fs.readFileSync(this.dbPath);
            }
            
            // Initialize SQL.js database - it returns a promise
            const SQL = await SQLDatabase();
            
            if (databaseData) {
                this.db = new SQL.Database(databaseData);
            } else {
                this.db = new SQL.Database();
            }
            
            console.log('Connected to SQLite database');
        } catch (err) {
            console.error('Error opening database:', err);
            throw err;
        }
    }

    async initialize() {
        try {
            await this.connect();
            await this.runSchema();
            console.log('Database initialized successfully');
        } catch (error) {
            console.error('Failed to initialize database:', error);
            throw error;
        }
    }

    async runSchema() {
        const schemaPath = path.join(__dirname, 'init.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        try {
            // Use exec method for multiple statements
            this.db.exec(schema);
            console.log('Database schema executed successfully');
        } catch (err) {
            console.error('Error executing schema:', err);
            throw err;
        }
    }

    async run(sql, params = []) {
        return new Promise((resolve, reject) => {
            try {
                const stmt = this.db.prepare(sql);
                const result = stmt.run(...params);
                resolve(result);
            } catch (err) {
                reject(err);
            }
        });
    }

    async get(sql, params = []) {
        return new Promise((resolve, reject) => {
            try {
                const stmt = this.db.prepare(sql);
                const result = stmt.get(...params);
                resolve(result);
            } catch (err) {
                reject(err);
            }
        });
    }

    async all(sql, params = []) {
        return new Promise((resolve, reject) => {
            try {
                const stmt = this.db.prepare(sql);
                const result = stmt.all(...params);
                resolve(result);
            } catch (err) {
                reject(err);
            }
        });
    }

    async save() {
        try {
            const data = this.db.export();
            fs.writeFileSync(this.dbPath, Buffer.from(data));
            console.log('Database saved successfully');
        } catch (err) {
            console.error('Error saving database:', err);
            throw err;
        }
    }

    async close() {
        try {
            if (this.db) {
                await this.save();
                this.db.close();
                console.log('Database connection closed');
            }
        } catch (err) {
            console.error('Error closing database:', err);
            throw err;
        }
    }
}

module.exports = new Database();
