import { Server as HTTPServer } from 'http';
import { Server } from 'socket.io';
import { verifyAccessToken } from '../utils/generateToken';
import User from '../models/User';
import Conversation from '../models/Conversation';

let io: Server;

export const initSocket = (httpServer: HTTPServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN?.split(',') || 'http://localhost:3000',
      credentials: true,
    },
  });

  // Auth middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.userId);
      if (!user) {
        return next(new Error('User not found'));
      }

      (socket as any).userId = user._id.toString();
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = (socket as any).userId;
    console.log(`User connected: ${userId}`);

    // Update user status
    await User.findByIdAndUpdate(userId, { isOnline: true });

    // Join conversation rooms
    const conversations = await Conversation.find({ participants: userId });
    for (const conv of conversations) {
      socket.join(`conversation:${conv._id}`);
    }

    // Broadcast online status to conversations
    socket.broadcast.emit('user:online', { userId });

    // Typing events
    socket.on('typing:start', (data: { conversationId: string }) => {
      socket.to(`conversation:${data.conversationId}`).emit('typing:start', {
        conversationId: data.conversationId,
        userId,
      });
    });

    socket.on('typing:stop', (data: { conversationId: string }) => {
      socket.to(`conversation:${data.conversationId}`).emit('typing:stop', {
        conversationId: data.conversationId,
        userId,
      });
    });

    // Presence check
    socket.on('presence:get', async (data: { userIds: string[] }) => {
      const users = await User.find({ _id: { $in: data.userIds } }).select('isOnline lastSeen');
      const statuses = users.map((u) => ({
        userId: u._id.toString(),
        isOnline: u.isOnline,
        lastSeen: u.lastSeen,
      }));
      socket.emit('presence:status', statuses);
    });

    // Join a new conversation room
    socket.on('room:join', (data: { conversationId: string }) => {
      socket.join(`conversation:${data.conversationId}`);
    });

    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${userId}`);
      await User.findByIdAndUpdate(userId, { isOnline: false, lastSeen: new Date() });
      socket.broadcast.emit('user:offline', { userId, lastSeen: new Date() });
    });
  });

  return io;
};

export const getIO = (): Server => {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
};

export const emitToConversation = (conversationId: string, event: string, data: unknown) => {
  if (io) {
    io.to(`conversation:${conversationId}`).emit(event, data);
  }
};
