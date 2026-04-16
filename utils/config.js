/**
 * config.js - Cloud development configuration
 *
 * Toggle between Mock data mode and cloud development mode.
 */

module.exports = {
  // Cloud development environment ID
  // Replace with your actual cloud environment ID from WeChat Cloud Console
  cloudEnvId: 'your-env-id',

  // Whether to use cloud development (true = cloud, false = Mock)
  // Set to false for local development/testing without cloud
  useCloud: false,

  // Enable realtime data sync via database watch API
  // Only works when useCloud is true
  enableRealtimeSync: true
}