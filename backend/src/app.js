const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const authRoutes = require('./auth/auth.routes');
const protectedRoutes = require('./routes/protected.routes');
const projectRoutes = require('./routes/project.routes');
const projectMemberRoutes = require('./routes/projectMember.routes');
const taskRoutes = require('./routes/task.routes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/auth', authRoutes);
app.use('/api/protected', protectedRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/projects', projectMemberRoutes);
app.use('/api/projects', taskRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

module.exports = app;
