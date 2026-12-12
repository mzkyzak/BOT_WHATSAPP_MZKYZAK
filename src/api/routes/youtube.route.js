import youtubeController from '../controllers/youtube.controller.js';

export default async function routes(fastify, options) {
  // Search videos
  fastify.get('/search', youtubeController.search.bind(youtubeController));
  
  // Get video info
  fastify.get('/video/:id', youtubeController.getVideo.bind(youtubeController));
  
  // Get download URL
  fastify.get('/download/:id', youtubeController.getDownload.bind(youtubeController));
}
