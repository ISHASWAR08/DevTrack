const dns = require('node:dns');
const mongoose = require('mongoose');
const { mongodbUri, dnsServers } = require('./env');

// Optional override for networks where Node's resolver fails SRV lookups
// (querySrv ECONNREFUSED) for mongodb+srv:// URIs. Leave DNS_SERVERS unset
// to use the host's default DNS resolver.
if (dnsServers.length > 0) {
  dns.setServers(dnsServers);
}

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