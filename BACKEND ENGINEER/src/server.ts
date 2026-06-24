import http from 'http';
import app from './app';
import { connectDB, env } from './config';
import { initSocket } from './socket';

const server = http.createServer(app);

const start = async () => {
  await connectDB();

  initSocket(server);

  server.listen(env.PORT, () => {
    console.log(`Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
  });
};

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
