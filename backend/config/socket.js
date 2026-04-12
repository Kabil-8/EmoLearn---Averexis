/**
 * Socket.io Configuration for Real-Time Emotion Updates
 */

const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const logger = require('./logger');

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // JWT Authentication middleware for sockets
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication error: No token'));

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch (err) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    logger.info(`🔌 Socket connected: ${socket.id} (user: ${socket.userId})`);

    // Join user-specific room
    socket.join(`user:${socket.userId}`);

    // Join admin room if admin
    if (socket.userRole === 'admin') {
      socket.join('admin:room');
    }

    socket.on('disconnect', () => {
      logger.info(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  logger.info('✅ Socket.io initialized');
  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

/**
 * Emit emotion update to a specific user and admin room
 */
const emitEmotionUpdate = (userId, emotionData) => {
  const ioInstance = getIO();
  ioInstance.to(`user:${userId}`).emit('emotion:update', emotionData);
  ioInstance.to('admin:room').emit('emotion:live', { userId, ...emotionData });
};

/**
 * Emit content adaptation event
 */
const emitContentAdaptation = (userId, adaptationData) => {
  const ioInstance = getIO();
  ioInstance.to(`user:${userId}`).emit('content:adapt', adaptationData);
};

module.exports = { initSocket, getIO, emitEmotionUpdate, emitContentAdaptation };
