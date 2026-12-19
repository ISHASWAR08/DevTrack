const app = require('./app');
const { port, validateEnv } = require('./config/env');
const connectDB = require('./config/db');

const startServer = async () => {
  try {
    validateEnv();
    await connectDB();

    app.listen(port, (error) => {
      if (error) {
        console.error(`Failed to start server: ${error.message}`);
        process.exit(1);
      }
      console.log(`Server running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
};

startServer();