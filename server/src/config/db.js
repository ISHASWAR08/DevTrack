// Workaround: on some Windows networks Node's resolver fails SRV lookups
// (querySrv ECONNREFUSED) for mongodb+srv:// URIs. Using public DNS fixes it.
// Not needed when MONGODB_URI is a standard mongodb:// string.
const dns = require('node:dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const mongoose = require('mongoose');
const { mongodbUri } = require('./env');

mongoose.connection.on('error', (err) => {
  console.error(`MongoDB runtime error: ${err.message}`);
});
mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected');
});

const connectDB = async () => {
  try {
    const { connection } = await mongoose.connect(mongodbUri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB connected: ${connection.host}/${connection.name}`);
  } catch (error) {
    throw new Error(`MongoDB connection failed: ${error.message}`, { cause: error });
  }
};

module.exports = connectDB;