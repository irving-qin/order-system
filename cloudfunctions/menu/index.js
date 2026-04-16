/**
 * menu cloud function - Menu/dishes management
 *
 * Handles: getCategories, getDishes, getDish, getReviews,
 *          addDish, updateDish, deleteDish
 */

const cloud = require('wx-server-sdk')
cloud.init()

const db = cloud.database()
const _ = db.command
const common = require('../common')
const { formatDate, generateId } = common.util
const { checkPermission } = common.auth

exports.main = async (event, context) => {
  const { action, data } = event
  const wxContext = cloud.getWXContext()

  try {
    switch (action) {
      case 'getCategories':
        return await handleGetCategories()
      case 'getDishes':
        return await handleGetDishes(data)
      case 'getDish':
        return await handleGetDish(data)
      case 'getReviews':
        return await handleGetReviews(data)
      case 'addDish':
        return await handleAddDish(data, wxContext)
      case 'updateDish':
        return await handleUpdateDish(data, wxContext)
      case 'deleteDish':
        return await handleDeleteDish(data, wxContext)
      default:
        return { success: false, error: 'Invalid action: ' + action }
    }
  } catch (err) {
    console.error('menu function error:', action, err)
    return { success: false, error: err.message || 'Unknown error' }
  }
}

/**
 * Get all categories
 */
async function handleGetCategories() {
  const res = await db.collection('categories')
    .where({ deleted: _.neq(true) })
    .orderBy('sort', 'asc')
    .get()

  return { success: true, data: res.data || [] }
}

/**
 * Get dishes for a store
 */
async function handleGetDishes(data) {
  const { storeId, categoryId } = data

  if (!storeId) {
    return { success: false, error: 'storeId is required' }
  }

  let where = { deleted: _.neq(true) }

  // Category filter
  if (categoryId) {
    where.categoryId = categoryId
  }

  const res = await db.collection('dishes')
    .where(where)
    .orderBy('sort', 'asc')
    .get()

  // Filter by store availability and add store price
  const dishes = (res.data || []).filter(dish => {
    const storeMenu = dish.storeMenus && dish.storeMenus[storeId]
    return storeMenu && storeMenu.available
  }).map(dish => {
    const storeMenu = dish.storeMenus[storeId]
    dish.price = storeMenu.price
    dish.available = storeMenu.available
    return dish
  })

  return { success: true, data: dishes }
}

/**
 * Get a single dish
 */
async function handleGetDish(data) {
  const { dishId, storeId } = data

  if (!dishId) {
    return { success: false, error: 'dishId is required' }
  }

  const res = await db.collection('dishes').doc(dishId).get()

  if (!res.data) {
    return { success: false, error: 'Dish not found' }
  }

  const dish = res.data

  // Add store-specific price if storeId provided
  if (storeId && dish.storeMenus && dish.storeMenus[storeId]) {
    dish.price = dish.storeMenus[storeId].price
    dish.available = dish.storeMenus[storeId].available
  }

  return { success: true, data: dish }
}

/**
 * Get reviews for a dish
 */
async function handleGetReviews(data) {
  const { dishId, limit = 50 } = data

  if (!dishId) {
    return { success: false, error: 'dishId is required' }
  }

  const res = await db.collection('reviews')
    .where({
      dishId: dishId,
      visible: true
    })
    .orderBy('createTime', 'desc')
    .limit(limit)
    .get()

  return { success: true, data: res.data || [] }
}

/**
 * Add a new dish (admin)
 */
async function handleAddDish(data, wxContext) {
  // Check permission
  const authResult = await checkPermission(db, wxContext.OPENID, 'canManageMenu')
  if (!authResult.valid) {
    return { success: false, error: authResult.error }
  }

  const dish = data

  // Generate ID
  if (!dish._id) {
    dish._id = generateId()
  }

  dish.createTime = formatDate(new Date())
  dish.deleted = false

  const res = await db.collection('dishes').add({ data: dish })

  dish._id = res.id

  return { success: true, data: dish }
}

/**
 * Update a dish (admin)
 */
async function handleUpdateDish(data, wxContext) {
  // Check permission
  const authResult = await checkPermission(db, wxContext.OPENID, 'canManageMenu')
  if (!authResult.valid) {
    return { success: false, error: authResult.error }
  }

  const { dishId, updateData } = data

  if (!dishId || !updateData) {
    return { success: false, error: 'dishId and updateData are required' }
  }

  updateData.updateTime = formatDate(new Date())

  const res = await db.collection('dishes').doc(dishId).update({
    data: updateData
  })

  return { success: true, data: { updated: res.stats.updated } }
}

/**
 * Delete a dish (soft delete)
 */
async function handleDeleteDish(data, wxContext) {
  // Check permission
  const authResult = await checkPermission(db, wxContext.OPENID, 'canManageMenu')
  if (!authResult.valid) {
    return { success: false, error: authResult.error }
  }

  const { dishId } = data

  if (!dishId) {
    return { success: false, error: 'dishId is required' }
  }

  const res = await db.collection('dishes').doc(dishId).update({
    data: {
      deleted: true,
      deleteTime: formatDate(new Date())
    }
  })

  return { success: true, data: { updated: res.stats.updated } }
}