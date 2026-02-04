// src/app.js (Restructured)
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path'); 

const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const projectRoutes = require('./routes/project.routes');
const notificationRoutes = require('./routes/notification.routes');
const errorMiddleware = require('./middlewares/error.middleware');
const webhookRoutes = require('./routes/webhook.routes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use('/api/webhooks', webhookRoutes);

// Core Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/projects', projectRoutes); 
app.use('/api/notifications', notificationRoutes);

app.use(errorMiddleware);

module.exports = app;
