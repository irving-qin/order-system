/**
 * store cloud function - Store management
 *
 * Handles: list, get, getBanners, saveBanner, deleteBanner, getBirthdayUsers
 */

const cloud = require('wx-server-sdk')
cloud.init()

const db = cloud.database()
const _ = db.command
const common = require('../common')
const { formatDate, generateId } = common.util
const { checkStaff } = common.auth

exports.main = async (event, context) => {
  const { action, data } = event
  const wxContext = cloud.getWXContext()

  try {
    switch (action) {
      case 'list':
        return await handleList()
      case 'get':
        return await handleGet(data)
      case 'getBanners':
        return await handleGetBanners(data)
      case 'saveBanner':
        return await handleSaveBanner(data, wxContext)
      case 'deleteBanner':
        return await handleDeleteBanner(data, wxContext)
      case 'getBirthdayUsers':
        return await handleGetBirthdayUsers()
      default:
        return { success: false, error: 'Invalid action: ' + action }
    }
  } catch (err) {
    console.error('store function error:', action, err)
    return { success: false, error: err.message || 'Unknown error' }
  }
}

/**
 * Get all stores
 */
async function handleList() {
  const res = await db.collection('stores')
    .where({ deleted: _.neq(true) })
    .orderBy('sort', 'asc')
    .get()

  return { success: true, data: res.data || [] }
}

/**
 * Get a single store
 */
async function handleGet(data) {
  const { id } = data

  if (!id) {
    return { success: false, error: 'id is required' }
  }

  const res = await db.collection('stores').doc(id).get()

  if (!res.data) {
    return { success: false, error: 'Store not found' }
  }

  return { success: true, data: res.data }
}

/**
 * Get banners for a store
 */
async function handleGetBanners(data) {
  const { storeId } = data

  if (!storeId) {
    return { success: false, error: 'storeId is required' }
  }

  const res = await db.collection('banners')
    .where({
      storeId: storeId,
      enabled: true,
      deleted: _.neq(true)
    })
    .orderBy('sort', 'asc')
    .get()

  return { success: true, data: res.data || [] }
}

/**
 * Save a banner (staff/owner only)
 */
async function handleSaveBanner(data, wxContext) {
  const banner = data.banner

  if (!banner || !banner.storeId) {
    return { success: false, error: 'banner with storeId is required' }
  }

  // Check permission
  const authResult = await checkStaff(db, wxContext.OPENID)
  if (!authResult.valid) {
    return { success: false, error: authResult.error }
  }

  // Generate ID if new
  if (!banner._id && !banner.id) {
    banner._id = generateId()
  }

  banner.updateTime = formatDate(new Date())

  // Check if exists
  const existingRes = await db.collection('banners')
    .where({ _id: banner._id })
    .limit(1)
    .get()

  const existing = existingRes.data && existingRes.data[0]

  if (existing) {
    // Update
    await db.collection('banners').doc(banner._id).update({ data: banner })
  } else {
    // Create
    banner.createTime = formatDate(new Date())
    banner.enabled = banner.enabled !== false
    banner.deleted = false
    await db.collection('banners').add({ data: banner })
  }

  return { success: true, data: banner }
}

/**
 * Delete a banner (staff/owner only)
 */
async function handleDeleteBanner(data, wxContext) {
  const { bannerId } = data

  if (!bannerId) {
    return { success: false, error: 'bannerId is required' }
  }

  // Check permission
  const authResult = await checkStaff(db, wxContext.OPENID)
  if (!authResult.valid) {
    return { success: false, error: authResult.error }
  }

  const res = await db.collection('banners').doc(bannerId).update({
    data: {
      deleted: true,
      deleteTime: formatDate(new Date())
    }
  })

  return { success: true, data: { updated: res.stats.updated } }
}

/**
 * Get users with birthday today
 */
async function handleGetBirthdayUsers() {
  const now = new Date()
  const month = now.getMonth() + 1
  const day = now.getDate()

  // Format for birthday matching (MM-DD)
  const todayMd = String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0')

  const res = await db.collection('users')
    .where({
      birthday: db.command.regex(new RegExp('-' + todayMd + '$')),
      deleted: _.neq(true)
    })
    .get()

  return { success: true, data: res.data || [] }
}