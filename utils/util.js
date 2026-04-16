/**
 * util.js - General utility functions for the restaurant ordering mini program
 */

/**
 * Format a numeric price to a display string with currency symbol
 * @param {number} price - The price value
 * @returns {string} Formatted price string like '¥12.00'
 */
function formatPrice(price) {
  if (price === null || price === undefined || isNaN(Number(price))) {
    return '¥0.00'
  }
  return '¥' + Number(price).toFixed(2)
}

/**
 * Format a date string to 'YYYY-MM-DD HH:mm'
 * @param {string|number|Date} dateStr - The date input
 * @returns {string} Formatted time string
 */
function formatTime(dateStr) {
  var date = dateStr ? new Date(dateStr) : new Date()
  if (isNaN(date.getTime())) {
    return ''
  }

  var year = date.getFullYear()
  var month = padZero(date.getMonth() + 1)
  var day = padZero(date.getDate())
  var hour = padZero(date.getHours())
  var minute = padZero(date.getMinutes())

  return year + '-' + month + '-' + day + ' ' + hour + ':' + minute
}

/**
 * Format a date string to 'MM月DD日'
 * @param {string|number|Date} dateStr - The date input
 * @returns {string} Formatted date string
 */
function formatDate(dateStr) {
  var date = dateStr ? new Date(dateStr) : new Date()
  if (isNaN(date.getTime())) {
    return ''
  }

  var month = padZero(date.getMonth() + 1)
  var day = padZero(date.getDate())

  return month + '月' + day + '日'
}

/**
 * Format a date string to a relative time description
 * @param {string|number|Date} dateStr - The date input
 * @returns {string} Relative time string like '刚刚', 'N分钟前', 'N小时前', 'N天前'
 */
function formatRelativeTime(dateStr) {
  var date = dateStr ? new Date(dateStr) : new Date()
  if (isNaN(date.getTime())) {
    return ''
  }

  var now = Date.now()
  var diff = now - date.getTime()

  // Negative diff means future time, treat as just now
  if (diff < 0) {
    return '刚刚'
  }

  var seconds = Math.floor(diff / 1000)
  var minutes = Math.floor(seconds / 60)
  var hours = Math.floor(minutes / 60)
  var days = Math.floor(hours / 24)

  if (minutes < 1) {
    return '刚刚'
  } else if (minutes < 60) {
    return minutes + '分钟前'
  } else if (hours < 24) {
    return hours + '小时前'
  } else {
    return days + '天前'
  }
}

/**
 * Generate a timestamp-based order number
 * @returns {string} Order number like 'ORD20260305143025001'
 */
function generateOrderNo() {
  var now = new Date()
  var year = now.getFullYear()
  var month = padZero(now.getMonth() + 1)
  var day = padZero(now.getDate())
  var hour = padZero(now.getHours())
  var minute = padZero(now.getMinutes())
  var second = padZero(now.getSeconds())
  var random = padZero(Math.floor(Math.random() * 1000), 3)

  return 'ORD' + year + month + day + hour + minute + second + random
}

/**
 * Generate a random id string
 * @returns {string} Random id like 'id_a1b2c3d4e5'
 */
function generateId() {
  var chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  var id = 'id_'
  for (var i = 0; i < 10; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  id += '_' + Date.now().toString(36)
  return id
}

/**
 * Standard debounce function
 * @param {Function} fn - The function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(fn, delay) {
  var timer = null
  return function () {
    var context = this
    var args = arguments
    if (timer) {
      clearTimeout(timer)
    }
    timer = setTimeout(function () {
      fn.apply(context, args)
      timer = null
    }, delay || 300)
  }
}

/**
 * Pad a number with leading zeros
 * @param {number} num - The number to pad
 * @param {number} length - Desired string length (default 2)
 * @returns {string} Padded number string
 */
function padZero(num, length) {
  var len = length || 2
  var str = String(num)
  while (str.length < len) {
    str = '0' + str
  }
  return str
}

/**
 * Validate phone number format (Chinese mobile or landline)
 * Mobile: 1[3-9]xxxxxxxxx (11 digits)
 * Landline: 0xxx-xxxxxxxx or 0xxx-xxxxxxxx-xxxx (with optional extension)
 * @param {string} phone - The phone number to validate
 * @returns {boolean} True if valid
 */
function validatePhone(phone) {
  if (!phone) return false

  // Remove spaces and dashes for checking
  var cleanPhone = phone.replace(/[\s\-]/g, '')

  // Mobile: 1[3-9] followed by 9 digits (total 11)
  if (/^1[3-9]\d{9}$/.test(cleanPhone)) {
    return true
  }

  // Landline: area code (3-4 digits starting with 0) + number (7-8 digits)
  // With optional extension (1-4 digits)
  // Formats: 010-12345678, 0755-1234567, 01012345678, etc.
  if (/^0\d{2,3}\d{7,8}$/.test(cleanPhone)) {
    return true
  }

  // Landline with extension: area code + number + extension
  // Total 10-15 digits after removing dashes
  if (/^0\d{2,3}\d{7,8}\d{1,4}$/.test(cleanPhone)) {
    return true
  }

  return false
}

/**
 * Validate mobile phone number only (Chinese mobile)
 * @param {string} phone - The phone number to validate
 * @returns {boolean} True if valid mobile
 */
function validateMobile(phone) {
  if (!phone) return false
  return /^1[3-9]\d{9}$/.test(phone)
}

/**
 * Validate business hours format (e.g., "10:00-22:00")
 * @param {string} str - The business hours string
 * @returns {boolean} True if valid
 */
function validateBusinessHours(str) {
  if (!str) return false
  // Accept formats like "10:00-22:00" or "09:30-21:30"
  var pattern = /^([01]?\d|2[0-3]):([0-5]\d)-([01]?\d|2[0-3]):([0-5]\d)$/
  if (!pattern.test(str)) return false

  // Parse and check start < end
  var parts = str.split('-')
  var start = parts[0].split(':')
  var end = parts[1].split(':')
  var startMin = parseInt(start[0], 10) * 60 + parseInt(start[1], 10)
  var endMin = parseInt(end[0], 10) * 60 + parseInt(end[1], 10)

  return startMin < endMin
}

/**
 * Validate password strength
 * @param {string} pwd - The password to validate
 * @returns {Object} { valid: boolean, message: string }
 */
function validatePassword(pwd) {
  if (!pwd) {
    return { valid: false, message: '密码不能为空' }
  }
  if (pwd.length < 4) {
    return { valid: false, message: '密码至少4位' }
  }
  if (pwd.length > 20) {
    return { valid: false, message: '密码最多20位' }
  }
  return { valid: true, message: '' }
}

module.exports = {
  formatPrice: formatPrice,
  formatTime: formatTime,
  formatDate: formatDate,
  formatRelativeTime: formatRelativeTime,
  generateOrderNo: generateOrderNo,
  generateId: generateId,
  debounce: debounce,
  padZero: padZero,
  validatePhone: validatePhone,
  validateMobile: validateMobile,
  validateBusinessHours: validateBusinessHours,
  validatePassword: validatePassword
}
