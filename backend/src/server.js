const path = require('path');
require('dotenv').config({
  path: path.resolve(__dirname, '../.env'),
});

const app = require('./app');
const sequelize = require('./config/database');

require('./models/User');
require('./models/Role');

const PORT = 5000;

sequelize.sync({ alter: true }).then(() => {
  console.log('Database synced');
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch(err => {
  console.error('DB connection failed:', err.message);
});
