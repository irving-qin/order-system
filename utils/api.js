/**
 * api.js - API router layer
 *
 * Routes API calls to either Mock implementation or Cloud implementation
 * based on the useCloud configuration setting.
 */

var config = require('./config')

if (config.useCloud) {
  module.exports = require('./api.cloud')
} else {
  module.exports = require('./api.mock')
}