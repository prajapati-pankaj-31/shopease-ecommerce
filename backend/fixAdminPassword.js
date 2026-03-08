import pool from './config/db.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const fixAdminPassword = async () => {
  try {
    const email = 'admin@shopease.com';
    const password = 'admin123';
    

    const hashedPassword = await bcrypt.hash(password, 10);
    console.log('Generated hash:', hashedPassword);
    
  
    const [users] = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    
    if (users.length === 0) {
      await pool.execute(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        ['Admin User', email, hashedPassword, 'admin']
      );
      console.log('Admin user created successfully!');
    } else {
    
      await pool.execute(
        'UPDATE users SET password = ?, role = ? WHERE email = ?',
        [hashedPassword, 'admin', email]
      );
      console.log('Admin password updated successfully!');
    }
    

    const [updatedUsers] = await pool.execute(
      'SELECT id, name, email, role FROM users WHERE email = ?',
      [email]
    );
    console.log('Admin user:', updatedUsers[0]);
    
    console.log('\nAdmin login credentials:');
    console.log('Email: admin@shopease.com');
    console.log('Password: admin123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error fixing admin password:', error);
    process.exit(1);
  }
};

fixAdminPassword();


