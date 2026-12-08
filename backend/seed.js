require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not configured');
  }

  await mongoose.connect(process.env.MONGO_URI);

  const hubs = [
    { name: 'Mumbai Central Hub', city: 'Mumbai', pincode: '400001', isOperational: true },
    { name: 'Delhi NCR Hub', city: 'Delhi', pincode: '110001', isOperational: true },
    { name: 'Pune Maintenance Hub', city: 'Pune', pincode: '411001', isOperational: false }
  ];

  await Hub.deleteMany({});

  for (const hub of hubs) {
    await Hub.updateOne(
      { name: hub.name },
      { $set: hub },
      { upsert: true }
    );
  }

  const agentEmail = 'agent@swiftparcel.com';
  const existingAgent = await Customer.findOne({ email: agentEmail });
  if (!existingAgent) {
    await Customer.create({
      name: 'Swift Parcel Agent',
      email: agentEmail,
      password: await bcrypt.hash('Agent@123', 10),
      phone: '9999999999',
      role: 'agent'
    });
  } else if (existingAgent.role !== 'agent') {
    existingAgent.role = 'agent';
    await existingAgent.save();
  }

  console.log('Database seeded successfully');
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error('Seed failed:', error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
