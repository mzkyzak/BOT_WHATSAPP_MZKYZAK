import yts from 'yt-search';
import ytdl from 'ytdl-core';

class YouTubeService {
  /**
   * Search YouTube videos
   * @param {string} query - Search query
   * @param {number} limit - Max results (default: 10)
   * @returns {Promise<Object>}
   */
  async search(query, limit = 10) {
    try {
      const results = await yts(query);
      const videos = results.videos.slice(0, limit).map(video => ({
        id: video.videoId,
        title: video.title,
        thumbnail: video.thumbnail,
        duration: video.timestamp,
        channel: video.author.name,
        url: video.url,
        views: video.views,
        ago: video.ago
      }));

      return {
        success: true,
        query,
        count: videos.length,
        results: videos
      };
    } catch (error) {
      console.error('❌ YouTube search error:', error.message);
      return {
        success: false,
        error: error.message,
        query
      };
    }
  }

  /**
   * Get video info
   * @param {string} videoId - YouTube video ID
   * @returns {Promise<Object>}
   */
  async getVideoInfo(videoId) {
    try {
      const url = `https://www.youtube.com/watch?v=${videoId}`;
      const info = await ytdl.getInfo(url);
      
      return {
        success: true,
        video: {
          id: info.videoDetails.videoId,
          title: info.videoDetails.title,
          duration: info.videoDetails.lengthSeconds,
          thumbnail: info.videoDetails.thumbnails[0].url,
          channel: info.videoDetails.author.name,
          views: info.videoDetails.viewCount,
          description: info.videoDetails.description
        }
      };
    } catch (error) {
      console.error('❌ Get video info error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get download URL
   * @param {string} videoId - YouTube video ID
   * @param {string} quality - 'highest' or 'lowest' (default: 'highest')
   * @returns {Promise<Object>}
   */
  async getDownloadUrl(videoId, quality = 'highest') {
    try {
      const url = `https://www.youtube.com/watch?v=${videoId}`;
      const info = await ytdl.getInfo(url);
      
      const format = ytdl.chooseFormat(info.formats, { 
        quality: quality === 'highest' ? 'highestaudio' : 'lowestaudio',
        filter: 'audioonly'
      });

      return {
        success: true,
        url: format.url,
        format: {
          container: format.container,
          quality: format.qualityLabel,
          bitrate: format.bitrate
        }
      };
    } catch (error) {
      console.error('❌ Get download URL error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export default new YouTubeService();
