/**
 * db.js - Database operations wrapper for cloud functions
 *
 * Provides common database operations with error handling.
 */

/**
 * Get a document by ID
 * @param {object} db - Cloud database instance
 * @param {string} collection - Collection name
 * @param {string} id - Document ID
 * @returns {Promise<object|null>}
 */
async function getById(db, collection, id) {
  try {
    const res = await db.collection(collection).doc(id).get()
    return res.data || null
  } catch (err) {
    console.error('getById error:', collection, id, err)
    return null
  }
}

/**
 * Query documents with conditions
 * @param {object} db - Cloud database instance
 * @param {string} collection - Collection name
 * @param {object} where - Query conditions
 * @param {object} options - Query options (limit, skip, orderBy, field)
 * @returns {Promise<array>}
 */
async function query(db, collection, where, options = {}) {
  try {
    let query = db.collection(collection)

    // Apply where conditions
    if (where && Object.keys(where).length > 0) {
      query = query.where(where)
    }

    // Apply field selection
    if (options.field) {
      query = query.field(options.field)
    }

    // Apply ordering
    if (options.orderBy) {
      const [field, direction] = options.orderBy.split(' ')
      query = query.orderBy(field, direction || 'asc')
    }

    // Apply skip
    if (options.skip) {
      query = query.skip(options.skip)
    }

    // Apply limit (default 100)
    const limit = options.limit || 100
    query = query.limit(limit)

    const res = await query.get()
    return res.data || []
  } catch (err) {
    console.error('query error:', collection, where, err)
    return []
  }
}

/**
 * Insert a document
 * @param {object} db - Cloud database instance
 * @param {string} collection - Collection name
 * @param {object} data - Document data
 * @returns {Promise<object>} { success, id, error }
 */
async function insert(db, collection, data) {
  try {
    const res = await db.collection(collection).add({ data })
    return { success: true, id: res.id }
  } catch (err) {
    console.error('insert error:', collection, err)
    return { success: false, error: err.message || 'Database insert error' }
  }
}

/**
 * Update a document by ID
 * @param {object} db - Cloud database instance
 * @param {string} collection - Collection name
 * @param {string} id - Document ID
 * @param {object} data - Update data
 * @returns {Promise<object>} { success, updated, error }
 */
async function updateById(db, collection, id, data) {
  try {
    const res = await db.collection(collection).doc(id).update({ data })
    return { success: true, updated: res.stats.updated }
  } catch (err) {
    console.error('updateById error:', collection, id, err)
    return { success: false, error: err.message || 'Database update error' }
  }
}

/**
 * Delete a document by ID (soft delete preferred)
 * @param {object} db - Cloud database instance
 * @param {string} collection - Collection name
 * @param {string} id - Document ID
 * @param {boolean} hardDelete - If true, permanently delete; otherwise soft delete
 * @returns {Promise<object>} { success, deleted, error }
 */
async function deleteById(db, collection, id, hardDelete = false) {
  try {
    if (hardDelete) {
      const res = await db.collection(collection).doc(id).remove()
      return { success: true, deleted: res.stats.removed }
    } else {
      // Soft delete
      const res = await db.collection(collection).doc(id).update({
        data: {
          deleted: true,
          deleteTime: new Date().toISOString()
        }
      })
      return { success: true, updated: res.stats.updated }
    }
  } catch (err) {
    console.error('deleteById error:', collection, id, err)
    return { success: false, error: err.message || 'Database delete error' }
  }
}

/**
 * Count documents with conditions
 * @param {object} db - Cloud database instance
 * @param {string} collection - Collection name
 * @param {object} where - Query conditions
 * @returns {Promise<number>}
 */
async function count(db, collection, where) {
  try {
    let query = db.collection(collection)
    if (where && Object.keys(where).length > 0) {
      query = query.where(where)
    }
    const res = await query.count()
    return res.total || 0
  } catch (err) {
    console.error('count error:', collection, where, err)
    return 0
  }
}

/**
 * Insert multiple documents in batch
 * @param {object} db - Cloud database instance
 * @param {string} collection - Collection name
 * @param {array} dataArray - Array of document data
 * @returns {Promise<object>} { success, ids, error }
 */
async function batchInsert(db, collection, dataArray) {
  try {
    if (!dataArray || dataArray.length === 0) {
      return { success: true, ids: [] }
    }

    const res = await db.collection(collection).add({ data: dataArray })
    return { success: true, ids: res.ids || [] }
  } catch (err) {
    console.error('batchInsert error:', collection, err)
    return { success: false, error: err.message || 'Database batch insert error' }
  }
}

module.exports = {
  getById,
  query,
  insert,
  updateById,
  deleteById,
  count,
  batchInsert
}