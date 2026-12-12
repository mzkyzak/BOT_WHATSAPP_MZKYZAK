import youtubeService from '../services/youtube.service.js';

class YouTubeController {
  /**
   * Search YouTube videos
   * GET /api/youtube/search?q=query&limit=10
   */
  async search(request, reply) {
    try {
      const { q, limit = 10 } = request.query;
      
      if (!q) {
        return reply.code(400).send({
          success: false,
          error: 'Query parameter "q" is required'
        });
      }

      const result = await youtubeService.search(q, parseInt(limit));
      return reply.send(result);
    } catch (error) {
      console.error('❌ Search controller error:', error);
      return reply.code(500).send({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get video info
   * GET /api/youtube/video/:id
   */
  async getVideo(request, reply) {
    try {
      const { id } = request.params;
      
      if (!id) {
        return reply.code(400).send({
          success: false,
          error: 'Video ID is required'
        });
      }

      const result = await youtubeService.getVideoInfo(id);
      return reply.send(result);
    } catch (error) {
      console.error('❌ Get video controller error:', error);
      return reply.code(500).send({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get download URL
   * GET /api/youtube/download/:id?quality=highest
   */
  async getDownload(request, reply) {
    try {
      const { id } = request.params;
      const { quality = 'highest' } = request.query;
      
      if (!id) {
        return reply.code(400).send({
          success: false,
          error: 'Video ID is required'
        });
      }

      const result = await youtubeService.getDownloadUrl(id, quality);
      return reply.send(result);
    } catch (error) {
      console.error('❌ Download controller error:', error);
      return reply.code(500).send({
        success: false,
        error: error.message
      });
    }
  }
}

export default new YouTubeController();
