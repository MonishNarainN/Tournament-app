const mongoose = require('mongoose');
const User = require('./models/User');

// Test database connection and create admin user only
async function testSetup() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/tournamentDB");
    console.log("✅ Connected to MongoDB");

    // Check if admin user exists
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('admin123', 10);

      const admin = new User({
        name: 'Admin User',
        email: 'admin@tournament.com',
        password: hashedPassword,
        role: 'admin'
      });

      await admin.save();
      console.log("✅ Admin user created");
    } else {
      console.log("✅ Admin user already exists");
    }

    console.log("\n🎉 Setup completed successfully!");
    console.log("\nAdmin Credentials:");
    console.log("Email: admin@tournament.com");
    console.log("Password: admin123");
    console.log("\nYou can now start the servers and test the application.");
    console.log("Note: Mock tournament data has been removed - create tournaments through the admin dashboard.");

  } catch (error) {
    console.error("❌ Setup failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

testSetup();
