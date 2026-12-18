const app = require('./app');
const { port } = require('./config/env');

app.listen(port, (error) => {
  if (error) throw error;
  console.log(`Server running on http://localhost:${port}`);
});