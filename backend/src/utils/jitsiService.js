const crypto = require('crypto');
const config = require('../config/environment');
const logger = require('./logger');

/**
 * Jitsi Meet integration service
 * Generates secure meeting links and room names
 */
class JitsiService {
  constructor() {
    this.jitsiDomain = config.jitsi?.domain || 'meet.jit.si';
    this.jitsiSecret = config.jitsi?.secret || null;
  }

  /**
   * Generate a unique room name for a session
   * @param {string} sessionId - The session UUID
   * @param {string} tutorName - Tutor's name
   * @param {string} studentName - Student's name
   * @returns {string} Room name
   */
  generateRoomName(sessionId, tutorName, studentName) {
    // Create a clean, URL-safe room name
    const cleanTutor = tutorName.replace(/[^a-zA-Z0-9]/g, '');
    const cleanStudent = studentName.replace(/[^a-zA-Z0-9]/g, '');
    const sessionPrefix = sessionId.split('-')[0]; // First part of UUID
    
    return `Schooling-${cleanTutor}-${cleanStudent}-${sessionPrefix}`;
  }

  /**
   * Generate a complete Jitsi meeting URL
   * @param {string} sessionId - The session UUID
   * @param {string} tutorName - Tutor's name
   * @param {string} studentName - Student's name
   * @param {Object} options - Additional options
   * @returns {string} Full Jitsi meeting URL
   */
  generateMeetingUrl(sessionId, tutorName, studentName, options = {}) {
    try {
      const roomName = this.generateRoomName(sessionId, tutorName, studentName);
      
      // Build query parameters
      const params = new URLSearchParams();
      
      // Add custom config overrides
      if (options.displayName) {
        params.append('displayName', options.displayName);
      }
      
      // Enable features
      params.append('config.startWithAudioMuted', 'false');
      params.append('config.startWithVideoMuted', 'false');
      params.append('config.enableWelcomePage', 'false');
      params.append('config.prejoinPageEnabled', 'true');
      params.append('config.enableClosePage', 'false');
      
      // Interface config
      params.append('interfaceConfig.SHOW_JITSI_WATERMARK', 'false');
      params.append('interfaceConfig.SHOW_WATERMARK_FOR_GUESTS', 'false');
      params.append('interfaceConfig.SHOW_BRAND_WATERMARK', 'false');
      params.append('interfaceConfig.BRAND_WATERMARK_LINK', '');
      params.append('interfaceConfig.DEFAULT_BACKGROUND', '#1a1a1a');
      params.append('interfaceConfig.MOBILE_APP_PROMO', 'false');
      
      const queryString = params.toString();
      const url = `https://${this.jitsiDomain}/${roomName}${queryString ? '?' + queryString : ''}`;
      
      logger.info('Jitsi meeting URL generated', { sessionId, roomName });
      return url;
    } catch (error) {
      logger.error('Error generating Jitsi meeting URL', { error: error.message, sessionId });
      throw new Error('Failed to generate meeting URL');
    }
  }

  /**
   * Generate JWT token for secure Jitsi rooms (if configured)
   * @param {Object} user - User information
   * @param {string} roomName - Room name
   * @returns {string|null} JWT token or null if not configured
   */
  generateJWT(user, roomName) {
    if (!this.jitsiSecret) {
      logger.debug('Jitsi JWT not configured, using open rooms');
      return null;
    }

    try {
      const jwt = require('jsonwebtoken');
      
      const payload = {
        context: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            avatar: user.avatar || ''
          }
        },
        aud: 'jitsi',
        iss: 'schooling-app',
        sub: this.jitsiDomain,
        room: roomName,
        exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24), // 24 hours
        moderator: user.isModerator || false
      };

      const token = jwt.sign(payload, this.jitsiSecret, { algorithm: 'HS256' });
      logger.info('Jitsi JWT generated', { userId: user.id, roomName });
      return token;
    } catch (error) {
      logger.error('Error generating Jitsi JWT', { error: error.message });
      return null;
    }
  }

  /**
   * Generate a secure meeting link with optional JWT
   * @param {Object} session - Session object with tutor and student info
   * @param {Object} user - Current user requesting the link
   * @returns {Object} Meeting information
   */
  generateSecureMeetingLink(session, user) {
    const tutorName = session.tutor?.firstName + ' ' + session.tutor?.lastName || 'Tutor';
    const studentName = session.student?.firstName + ' ' + session.student?.lastName || 'Student';
    
    const roomName = this.generateRoomName(session.id, tutorName, studentName);
    const meetingUrl = this.generateMeetingUrl(session.id, tutorName, studentName);
    
    const jwt = this.generateJWT(
      {
        id: user.userId,
        name: user.fullName,
        email: user.email,
        isModerator: user.role === 'tutor'
      },
      roomName
    );

    return {
      meetingUrl,
      roomName,
      jwt,
      domain: this.jitsiDomain,
      embedUrl: jwt ? `${meetingUrl}?jwt=${jwt}` : meetingUrl
    };
  }

  /**
   * Validate if a meeting URL belongs to this session
   * @param {string} url - Meeting URL to validate
   * @param {string} sessionId - Session ID
   * @returns {boolean} True if valid
   */
  validateMeetingUrl(url, sessionId) {
    try {
      const sessionPrefix = sessionId.split('-')[0];
      return url.includes(sessionPrefix) && url.includes(this.jitsiDomain);
    } catch (error) {
      logger.error('Error validating meeting URL', { error: error.message });
      return false;
    }
  }
}

module.exports = new JitsiService();
