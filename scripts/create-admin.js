require('dotenv').config();
const { Admin } = require('../models');
const { sequelize } = require('../config/database');
const crypto = require('crypto');

async function createAdmin() {
  try {
    // Parse command line arguments
    const args = process.argv.slice(2);
    let username, email, name, role = 'admin';
    
    // Parse arguments
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '--username' && args[i + 1]) {
        username = args[i + 1];
        i++;
      } else if (args[i] === '--email' && args[i + 1]) {
        email = args[i + 1];
        i++;
      } else if (args[i] === '--name' && args[i + 1]) {
        name = args[i + 1];
        i++;
      } else if (args[i] === '--role' && args[i + 1]) {
        role = args[i + 1];
        i++;
      }
    }

    // Validate required fields
    if (!username || !email || !name) {
      console.log('Usage: node scripts/create-admin.js --username <username> --email <email> --name <name> [--role <role>]');
      console.log('Roles: super_admin, admin, moderator (default: admin)');
      process.exit(1);
    }

    // Generate random password
    const password = crypto.randomBytes(8).toString('hex');

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({
      where: { username }
    });

    if (existingAdmin) {
      console.error('Admin with this username already exists');
      process.exit(1);
    }

    // Create admin
    const admin = await Admin.create({
      username,
      email,
      password,
      name,
      role
    });

    console.log('\n✅ Admin user created successfully!\n');
    console.log('=================================');
    console.log(`Username: ${admin.username}`);
    console.log(`Email: ${admin.email}`);
    console.log(`Name: ${admin.name}`);
    console.log(`Role: ${admin.role}`);
    console.log(`Password: ${password}`);
    console.log('=================================');
    console.log('\n⚠️  Please save this password securely. It cannot be retrieved later.\n');

    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error);
    process.exit(1);
  }
}

createAdmin();