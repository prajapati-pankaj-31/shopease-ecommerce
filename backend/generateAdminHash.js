import bcrypt from 'bcryptjs';

const password = 'admin123';
bcrypt.hash(password, 10).then(hash => {
  console.log('Admin password hash:', hash);
  console.log('Use this hash in database.sql for the admin user');
});


