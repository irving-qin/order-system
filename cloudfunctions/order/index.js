/**
 * order cloud function - Order management
 *
 * Handles: list, get, create, updateStatus, addNote, addReview, delete
 */

const cloud = require('wx-server-sdk')
cloud.init()

const db = cloud.database()
const _ = db.command
const common = require('../common')
const { formatDate, generateId, generateOrderNo } = common.util

exports.main = async (event, context) => {
  const { action, data } = event

  try {
    switch (action) {
      case 'list':
        return await handleList(data)
      case 'get':
        return await handleGet(data)
      case 'create':
        return await handleCreate(data)
      case 'updateStatus':
        return await handleUpdateStatus(data)
      case 'addNote':
        return await handleAddNote(data)
      case 'addReview':
        return await handleAddReview(data)
      case 'delete':
        return await handleDelete(data)
      default:
        return { success: false, error: 'Invalid action: ' + action }
    }
  } catch (err) {
    console.error('order function error:', action, err)
    return { success: false, error: err.message || 'Unknown error' }
  }
}

/**
 * Get orders for a user
 */
async function handleList(data) {
  const { userId, storeId, status, limit = 100, skip = 0 } = data

  if (!userId) {
    return { success: false, error: 'userId is required' }
  }

  let where = {
    userId: userId,
    deleted: _.neq(true)
  }

  // Optional store filter
  if (storeId) {
    where.storeId = storeId
  }

  // Optional status filter
  if (status) {
    where.status = status
  }

  const res = await db.collection('orders')
    .where(where)
    .orderBy('createTime', 'desc')
    .skip(skip)
    .limit(limit)
    .get()

  return { success: true, data: res.data || [] }
}

/**
 * Get a single order by ID
 */
async function handleGet(data) {
  const { orderId } = data

  if (!orderId) {
    return { success: false, error: 'orderId is required' }
  }

  const res = await db.collection('orders').doc(orderId).get()

  if (!res.data) {
    return { success: false, error: 'Order not found' }
  }

  return { success: true, data: res.data }
}

/**
 * Create a new order
 */
async function handleCreate(data) {
  const order = data

  // Generate ID and order number if not provided
  if (!order._id) {
    order._id = order.id || generateId()
  }
  if (!order.orderNo) {
    order.orderNo = generateOrderNo()
  }
  if (!order.createTime) {
    order.createTime = formatDate(new Date())
  }

  // Default values
  order.status = order.status || 'pending'
  order.payStatus = order.payStatus || 'unpaid'
  order.deleted = false

  const res = await db.collection('orders').add({ data: order })

  if (res.id) {
    order._id = res.id
    return { success: true, data: order }
  }

  return { success: false, error: 'Failed to create order' }
}

/**
 * Update order status
 */
async function handleUpdateStatus(data) {
  const { orderId, status } = data

  if (!orderId || !status) {
    return { success: false, error: 'orderId and status are required' }
  }

  const updateData = {
    status: status,
    updateTime: formatDate(new Date())
  }

  // If status is completed, set completion time
  if (status === 'completed') {
    updateData.completeTime = formatDate(new Date())
  }

  // If status is cancelled, set cancel info
  if (status === 'cancelled') {
    updateData.cancelTime = formatDate(new Date())
  }

  const res = await db.collection('orders').doc(orderId).update({
    data: updateData
  })

  return { success: true, data: { updated: res.stats.updated } }
}

/**
 * Add a note to an order
 */
async function handleAddNote(data) {
  const { orderId, note } = data

  if (!orderId || !note) {
    return { success: false, error: 'orderId and note are required' }
  }

  // First get the order to check if it exists and not completed
  const orderRes = await db.collection('orders').doc(orderId).get()
  const order = orderRes.data

  if (!order) {
    return { success: false, error: 'Order not found' }
  }

  if (order.status === 'completed' || order.status === 'cancelled') {
    return { success: false, error: 'Cannot add note to completed/cancelled order' }
  }

  const noteObj = {
    content: note,
    createTime: formatDate(new Date())
  }

  // Use array push via command
  const res = await db.collection('orders').doc(orderId).update({
    data: {
      notes: _.push(noteObj)
    }
  })

  return { success: true, data: { updated: res.stats.updated } }
}

/**
 * Add a review to an order
 */
async function handleAddReview(data) {
  const { orderId, review } = data

  if (!orderId || !review) {
    return { success: false, error: 'orderId and review are required' }
  }

  // Get the order
  const orderRes = await db.collection('orders').doc(orderId).get()
  const order = orderRes.data

  if (!order) {
    return { success: false, error: 'Order not found' }
  }

  // Only allow review for completed orders
  if (order.status !== 'completed') {
    return { success: false, error: 'Only completed orders can be reviewed' }
  }

  // Check if already reviewed
  if (order.review) {
    return { success: false, error: 'Order already has a review' }
  }

  // Prepare review data
  const reviewData = {
    ...review,
    orderId: orderId,
    dishId: review.dishId || '',
    createTime: review.createTime || formatDate(new Date())
  }

  // Update order with review
  await db.collection('orders').doc(orderId).update({
    data: {
      review: reviewData,
      hasReview: true
    }
  })

  // Also add to reviews collection for dish reviews
  if (reviewData.dishId) {
    reviewData._id = generateId()
    reviewData.visible = true // Default visible
    await db.collection('reviews').add({ data: reviewData })
  }

  return { success: true, data: { review: reviewData } }
}

/**
 * Delete an order (soft delete)
 */
async function handleDelete(data) {
  const { orderId } = data

  if (!orderId) {
    return { success: false, error: 'orderId is required' }
  }

  const res = await db.collection('orders').doc(orderId).update({
    data: {
      deleted: true,
      deleteTime: formatDate(new Date())
    }
  })

  return { success: true, data: { updated: res.stats.updated } }
}