/**
 * feedback cloud function - Feedback management
 *
 * Handles: list, create, updateStatus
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
        return await handleList(data, wxContext)
      case 'create':
        return await handleCreate(data)
      case 'updateStatus':
        return await handleUpdateStatus(data, wxContext)
      default:
        return { success: false, error: 'Invalid action: ' + action }
    }
  } catch (err) {
    console.error('feedback function error:', action, err)
    return { success: false, error: err.message || 'Unknown error' }
  }
}

/**
 * Get feedbacks (staff/owner only)
 */
async function handleList(data, wxContext) {
  const { target, limit = 100 } = data

  // Check permission
  const authResult = await checkStaff(db, wxContext.OPENID)
  if (!authResult.valid) {
    return { success: false, error: authResult.error }
  }

  let where = { deleted: _.neq(true) }

  // Filter by target
  if (target) {
    where.target = target
  }

  // Owner can see all, staff can only see 'staff' target feedbacks
  const user = authResult.user
  if (user.role === 'staff') {
    where.target = 'staff'
  }

  const res = await db.collection('feedbacks')
    .where(where)
    .orderBy('createTime', 'desc')
    .limit(limit)
    .get()

  return { success: true, data: res.data || [] }
}

/**
 * Create a feedback
 */
async function handleCreate(data) {
  const feedback = data

  if (!feedback.userId || !feedback.content) {
    return { success: false, error: 'userId and content are required' }
  }

  // Generate ID
  if (!feedback._id) {
    feedback._id = generateId()
  }

  feedback.createTime = formatDate(new Date())
  feedback.status = 'pending'
  feedback.deleted = false

  const res = await db.collection('feedbacks').add({ data: feedback })

  feedback._id = res.id

  return { success: true, data: feedback }
}

/**
 * Update feedback status (staff/owner only)
 */
async function handleUpdateStatus(data, wxContext) {
  const { id, status, reply } = data

  if (!id || !status) {
    return { success: false, error: 'id and status are required' }
  }

  // Check permission
  const authResult = await checkStaff(db, wxContext.OPENID)
  if (!authResult.valid) {
    return { success: false, error: authResult.error }
  }

  const updateData = {
    status: status,
    updateTime: formatDate(new Date())
  }

  if (reply !== undefined && reply !== null) {
    updateData.reply = reply
    updateData.replyTime = formatDate(new Date())
  }

  const res = await db.collection('feedbacks').doc(id).update({
    data: updateData
  })

  return { success: true, data: { updated: res.stats.updated } }
}