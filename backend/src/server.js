const http = require('http'); 
const { Server } = require('socket.io'); 
const app = require('./app');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { sequelize } = require('./models');

const PORT = 5000;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", 
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"]
  }
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // 1. Join Project Room (Existing)
  socket.on('join_project', (projectId) => {
    socket.join(`project_${projectId}`);
  });

  // 2. NEW: Join User's Private Room
  socket.on('join_user', (userId) => {
    socket.join(`user_${userId}`);
    console.log(`Socket ${socket.id} joined user_${userId}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

app.set('io', io); 


sequelize.sync().then(() => {
  console.log('Database synced');
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch(err => {
  console.error('DB connection failed:', err);
});