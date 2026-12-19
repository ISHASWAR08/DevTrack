const dns = require('node:dns');
const mongoose = require('mongoose');
const { dnsServers } = require('../../src/config/env');

// Applies the same optional DNS_SERVERS override as src/config/db.js.
if (dnsServers.length > 0) {
  dns.setServers(dnsServers);
}

const REQUIRED_SUFFIX = '_test';

const getDbName = (uri) =>
  uri.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]*)/)?.[1] || '';

const assertTestDatabase = () => {
  const name = mongoose.connection.name;
  if (!name || !name.endsWith(REQUIRED_SUFFIX)) {
    throw new Error(`Refusing to touch database "${name}": name must end with "${REQUIRED_SUFFIX}"`);
  }
};

const connectTestDB = async () => {
  const testUri = process.env.MONGODB_URI_TEST?.trim();
  if (!testUri) throw new Error('MONGODB_URI_TEST is not set in server/.env');
  if (testUri === process.env.MONGODB_URI?.trim()) {
    throw new Error('MONGODB_URI_TEST must not be the same as MONGODB_URI');
  }

  const dbName = getDbName(testUri);
  if (!dbName.endsWith(REQUIRED_SUFFIX)) {
    throw new Error(`MONGODB_URI_TEST database name "${dbName}" must end with "${REQUIRED_SUFFIX}"`);
  }

  await mongoose.connect(testUri, { serverSelectionTimeoutMS: 10000 });
  assertTestDatabase();
};

const clearTestDB = async () => {
  assertTestDatabase();
  for (const collection of Object.values(mongoose.connection.collections)) {
    await collection.deleteMany({});
  }
};

const disconnectTestDB = () => mongoose.disconnect();

module.exports = { connectTestDB, clearTestDB, disconnectTestDB };