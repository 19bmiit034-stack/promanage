const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const authRoutes = require('./auth/auth.routes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/auth', authRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

module.exports = app;
