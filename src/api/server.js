import Fastify from 'fastify';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import youtubeRoutes from './routes/youtube.route.js';

const fastify = Fastify({ logger: false });

// Register plugins
fastify.register(cors, {
  origin: '*', // Allow all origins for development
  methods: ['GET', 'POST', 'PUT', 'DELETE']
});

fastify.register(websocket);

// Register routes
fastify.register(youtubeRoutes, { prefix: '/api/youtube' });

// Health check
fastify.get('/health', async (request, reply) => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

// WebSocket endpoint for real-time updates
fastify.register(async function (fastify) {
  fastify.get('/ws', { websocket: true }, (connection, req) => {
    // console.log('✅ WebSocket client connected');
    
    connection.socket.on('message', message => {
      const data = JSON.parse(message.toString());
      // console.log('📩 Received:', data);
      
      // Echo back or handle specific events
      connection.socket.send(JSON.stringify({
        type: 'ack',
        message: 'Server received your message',
        timestamp: Date.now()
      }));
    });

    connection.socket.on('close', () => {
      // console.log('❌ WebSocket client disconnected');
    });
  });
});

// Start server
export const start = async (port = 3001) => {
  try {
    await fastify.listen({ port, host: '0.0.0.0' });
    // console.log(`🚀 API Server running on http://localhost:${port}`);
    // console.log(`🔌 WebSocket available at ws://localhost:${port}/ws`);
  } catch (err) {
    // console.warn(`[API] Fastify server could not start on port ${port}: ${err.message}`);
  }
};

export { fastify };
