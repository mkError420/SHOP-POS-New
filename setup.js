const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🏥 Setting up Pharmacy POS...');

// Check Node.js version
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);

if (majorVersion < 16) {
    console.error('❌ Node.js v16 or higher is required. Current version:', nodeVersion);
    process.exit(1);
}

console.log('✅ Node.js version check passed:', nodeVersion);

// Install dependencies
console.log('📦 Installing dependencies...');
try {
    execSync('npm install --no-optional', { stdio: 'inherit' });
    console.log('✅ Dependencies installed successfully');
} catch (error) {
    console.error('❌ Failed to install dependencies:', error.message);
    
    // Try with alternative approach
    console.log('🔄 Trying alternative installation...');
    try {
        execSync('npm install --no-optional --no-audit --no-fund', { stdio: 'inherit' });
        console.log('✅ Dependencies installed with alternative method');
    } catch (altError) {
        console.error('❌ Alternative installation also failed:', altError.message);
        process.exit(1);
    }
}

// Create necessary directories
const dirs = ['database', 'assets', 'build'];
dirs.forEach(dir => {
    const dirPath = path.join(__dirname, dir);
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
        console.log(`📁 Created directory: ${dir}`);
    }
});

// Create .env file if it doesn't exist
const envPath = path.join(__dirname, '.env');
if (!fs.existsSync(envPath)) {
    const envContent = `# Pharmacy POS Environment Variables
NODE_ENV=development
ELECTRON_IS_DEV=true
`;
    fs.writeFileSync(envPath, envContent);
    console.log('📝 Created .env file');
}

console.log('🎉 Setup completed successfully!');
console.log('');
console.log('To start development:');
console.log('  npm run dev');
console.log('');
console.log('To build for production:');
console.log('  npm run dist:win');
console.log('');
