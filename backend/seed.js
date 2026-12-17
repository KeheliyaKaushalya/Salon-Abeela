require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Service = require('./models/Service');
const Inventory = require('./models/Inventory');

const services = [
  {
    name: 'Haircut & Styling',
    price: 45,
    duration: '60 min',
    category: 'Hair',
    icon: '✂',
    description: 'Precision cuts tailored to your face shape.',
  },
  {
    name: 'Hair Coloring',
    price: 120,
    duration: '120 min',
    category: 'Hair',
    icon: '🎨',
    description: 'Rich tones, vibrant hues, flawless color.',
  },
  {
    name: 'Highlights & Balayage',
    price: 180,
    duration: '150 min',
    category: 'Hair',
    icon: '✨',
    description: 'Natural sun-kissed looks by specialists.',
  },
  {
    name: 'Keratin Treatment',
    price: 250,
    duration: '180 min',
    category: 'Hair',
    icon: '💎',
    description: 'Smooth, frizz-free transformation.',
  },
  {
    name: 'Hair Extensions',
    price: 300,
    duration: '240 min',
    category: 'Hair',
    icon: '💇',
    description: 'Volume and length, seamlessly applied.',
  },
  {
    name: 'Bridal Hair',
    price: 200,
    duration: '120 min',
    category: 'Bridal',
    icon: '👰',
    description: 'Complete bridal beauty for your special day.',
  },
  {
    name: 'Facial & Skincare',
    price: 85,
    duration: '75 min',
    category: 'Skin',
    icon: '💆',
    description: 'Rejuvenating treatments for glowing skin.',
  },
  {
    name: 'Manicure',
    price: 35,
    duration: '45 min',
    category: 'Nails',
    icon: '💅',
    description: 'Immaculate nail care with premium products.',
  },
  {
    name: 'Pedicure',
    price: 45,
    duration: '60 min',
    category: 'Nails',
    icon: '🦶',
    description: 'Relaxing foot treatment and nail polish.',
  },
  {
    name: 'Waxing',
    price: 40,
    duration: '30 min',
    category: 'Body',
    icon: '🌿',
    description: 'Smooth skin with gentle wax technique.',
  },
  {
    name: 'Eyebrow Threading',
    price: 15,
    duration: '20 min',
    category: 'Face',
    icon: '✏',
    description: 'Precision threading for perfect brows.',
  },
  {
    name: 'Makeup Application',
    price: 95,
    duration: '90 min',
    category: 'Makeup',
    icon: '💄',
    description: 'Professional makeup for any occasion.',
  },
  {
    name: 'Full Spa Package',
    price: 380,
    duration: '300 min',
    category: 'Package',
    icon: '🌸',
    description: 'Complete head-to-toe luxury treatment.',
  },
];

const inventoryItems = [
  {
    name: 'Wella Color Cream',
    category: 'Hair Color',
    stock: 24,
    minStock: 10,
    price: 18.5,
    unit: 'box',
    supplier: 'Wella',
  },
  {
    name: 'Keratin Treatment Kit',
    category: 'Treatment',
    stock: 5,
    minStock: 8,
    price: 85.0,
    unit: 'kit',
    supplier: 'BrazilianBlowout',
  },
  {
    name: 'OPI Nail Polish Set',
    category: 'Nails',
    stock: 42,
    minStock: 15,
    price: 12.0,
    unit: 'bottle',
    supplier: 'OPI',
  },
  {
    name: 'Facial Serum',
    category: 'Skincare',
    stock: 3,
    minStock: 10,
    price: 45.0,
    unit: 'bottle',
    supplier: 'La Roche-Posay',
  },
  {
    name: 'Pro Hair Shampoo',
    category: 'Hair Care',
    stock: 18,
    minStock: 12,
    price: 22.0,
    unit: 'bottle',
    supplier: 'Kerastase',
  },
  {
    name: 'Wax Strips',
    category: 'Waxing',
    stock: 120,
    minStock: 50,
    price: 0.5,
    unit: 'strip',
    supplier: 'Veet',
  },
  {
    name: 'Threading Thread',
    category: 'Threading',
    stock: 30,
    minStock: 20,
    price: 2.0,
    unit: 'spool',
    supplier: 'Local',
  },
  {
    name: 'Makeup Foundation Set',
    category: 'Makeup',
    stock: 8,
    minStock: 5,
    price: 55.0,
    unit: 'set',
    supplier: 'MAC',
  },
];

async function seed() {
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (
    process.env.NODE_ENV === 'production' ||
    !password ||
    password.length < 12 ||
    Buffer.byteLength(password) > 72
  ) {
    throw new Error(
      'Use a local development database and set SEED_ADMIN_PASSWORD (12–72 bytes, at least 12 characters)',
    );
  }
  mongoose.set('autoCreate', false);
  mongoose.set('autoIndex', false);
  await connectDB();
  if (await mongoose.connection.db.listCollections().hasNext()) {
    throw new Error('Seed requires an empty database. Existing collections left untouched.');
  }
  await User.create({ name: 'Salon Admin', email: 'admin@example.com', password, role: 'admin' });
  await Service.insertMany(services);
  await Inventory.insertMany(inventoryItems);
  console.log('Demo catalog ready. Sign in as admin@example.com or register a customer.');
}

seed()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
