/**
 * util.js - Utility functions for cloud functions
 */

/**
 * Generate a random ID string
 * @param {number} length - Length of ID (default 16)
 * @returns {string}
 */
function generateId(length = 16) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

/**
 * Generate an order number
 * Format: YYYYMMDDHHMMSS + 6-digit random
 * @returns {string}
 */
function generateOrderNo() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hour = String(now.getHours()).padStart(2, '0')
  const minute = String(now.getMinutes()).padStart(2, '0')
  const second = String(now.getSeconds()).padStart(2, '0')
  const random = String(Math.floor(Math.random() * 1000000)).padStart(6, '0')
  return `${year}${month}${day}${hour}${minute}${second}${random}`
}

/**
 * Format date to string
 * @param {Date|string|number} date - Date to format
 * @param {string} format - Format pattern (default 'YYYY-MM-DD HH:mm:ss')
 * @returns {string}
 */
function formatDate(date, format = 'YYYY-MM-DD HH:mm:ss') {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hour = String(d.getHours()).padStart(2, '0')
  const minute = String(d.getMinutes()).padStart(2, '0')
  const second = String(d.getSeconds()).padStart(2, '0')

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hour)
    .replace('mm', minute)
    .replace('ss', second)
}

/**
 * Generate a staff number
 * Format: S + Year + 4-digit sequence, e.g. S20260001
 * @param {object} db - Database instance
 * @returns {Promise<string>}
 */
async function generateStaffNo(db) {
  const year = new Date().getFullYear()
  const prefix = 'S' + year

  // Query existing staffNos with this prefix
  const res = await db.collection('users')
    .where({
      staffNo: db.command.regex(new RegExp('^' + prefix))
    })
    .field({ staffNo: true })
    .get()

  let maxSeq = 0
  for (const user of (res.data || [])) {
    if (user.staffNo && user.staffNo.startsWith(prefix)) {
      const seq = parseInt(user.staffNo.slice(5), 10)
      if (seq > maxSeq) maxSeq = seq
    }
  }

  const newSeq = maxSeq + 1
  const seqStr = String(newSeq).padStart(4, '0')
  return prefix + seqStr
}

/**
 * Clamp balance value
 * @param {number} val - Value to clamp
 * @param {number} min - Minimum (default 0)
 * @param {number} max - Maximum (default 50000000)
 * @returns {number}
 */
function clampBalance(val, min = 0, max = 50000000) {
  if (typeof val !== 'number' || isNaN(val)) val = 0
  if (val < min) val = min
  if (val >= max) val = max - 1
  return Math.round(val * 100) / 100
}

module.exports = {
  generateId,
  generateOrderNo,
  formatDate,
  generateStaffNo,
  clampBalance
}