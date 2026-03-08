import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envExamplePath = path.join(__dirname, '.env.example');
const envPath = path.join(__dirname, '.env');

if (fs.existsSync(envPath)) {
  console.log('.env file already exists');
  console.log('Please make sure JWT_SECRET is set in your .env file');
  process.exit(0);
}

if (!fs.existsSync(envExamplePath)) {
  console.error('.env.example file not found');
  process.exit(1);
}

const envExample = fs.readFileSync(envExamplePath, 'utf8');

import crypto from 'crypto';
const jwtSecret = crypto.randomBytes(32).toString('hex');

const envContent = envExample
  .replace('your_mysql_password', '')
  .replace('your_super_secret_jwt_key_change_this_in_production', jwtSecret);

fs.writeFileSync(envPath, envContent, 'utf8');

console.log('.env file created successfully!');
console.log('');
console.log('Please update the following in backend/.env:');
console.log('   - DB_PASSWORD: Your MySQL password');
console.log('');
console.log(' JWT_SECRET has been auto-generated:');
console.log(`   ${jwtSecret}`);
console.log('');
console.log(' Important: Keep your .env file secure and never commit it to version control!');


