import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const envPath = path.join(__dirname, '.env');

console.log('Checking environment variables...\n');

// Check if .env exists
if (!fs.existsSync(envPath)) {
  console.error(' .env file not found!');
  console.log(' Run: npm run setup:env');
  process.exit(1);
}

// Check JWT_SECRET
if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'your_super_secret_jwt_key_change_this_in_production') {
  console.log(' JWT_SECRET is not set or is using default value');
  
  // Generate a new JWT_SECRET
  const newJwtSecret = crypto.randomBytes(32).toString('hex');
  
  // Read current .env file
  let envContent = fs.readFileSync(envPath, 'utf8');
  
  // Update JWT_SECRET
  if (envContent.includes('JWT_SECRET=')) {
    // Replace existing JWT_SECRET
    envContent = envContent.replace(
      /JWT_SECRET=.*/,
      `JWT_SECRET=${newJwtSecret}`
    );
  } else {
    // Add JWT_SECRET if it doesn't exist
    envContent += `\nJWT_SECRET=${newJwtSecret}`;
  }
  
  // Write updated .env file
  fs.writeFileSync(envPath, envContent, 'utf8');
  
  console.log('JWT_SECRET has been set in .env file');
  console.log(` Generated JWT_SECRET: ${newJwtSecret.substring(0, 20)}...`);
  console.log('\n  Please restart your server for changes to take effect!');
} else {
  console.log(' JWT_SECRET is set');
  console.log(` JWT_SECRET: ${process.env.JWT_SECRET.substring(0, 20)}...`);
}

// Check other required variables
console.log('\n Environment variables status:');
console.log(`   PORT: ${process.env.PORT || ' Not set (default: 5000)'}`);
console.log(`   DB_HOST: ${process.env.DB_HOST || ' Not set'}`);
console.log(`   DB_USER: ${process.env.DB_USER || ' Not set'}`);
console.log(`   DB_PASSWORD: ${process.env.DB_PASSWORD ? ' Set' : ' Not set'}`);
console.log(`   DB_NAME: ${process.env.DB_NAME || ' Not set'}`);
console.log(`   NODE_ENV: ${process.env.NODE_ENV || ' Not set'}`);

console.log('\n Environment check complete!');


