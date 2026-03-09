var auth = require('../../utils/auth')
var api = require('../../utils/api')

Page({
  data: {
    staffList: []
  },

  onLoad: function () {
    if (!auth.isOwner()) {
      wx.showToast({ title: '仅老板可访问', icon: 'none' })
      wx.navigateBack()
      return
    }
    this.loadStaff()
  },

  /**
   * Load users filtered by role staff
   */
  loadStaff: function () {
    var that = this

    api.getUsers().then(function (users) {
      var staffList = []
      for (var i = 0; i < users.length; i++) {
        if (users[i].role === 'staff') {
          var staff = users[i]
          staff.canManageMenu = !!(staff.permissions && staff.permissions.canManageMenu)
          staff.canManageOrders = !!(staff.permissions && staff.permissions.canManageOrders)
          staff.canManageReviews = !!(staff.permissions && staff.permissions.canManageReviews)
          staffList.push(staff)
        }
      }

      that.setData({ staffList: staffList })
    })
  },

  /**
   * Toggle a specific permission for a staff member
   */
  onTogglePermission: function (e) {
    var userId = e.currentTarget.dataset.userid
    var permission = e.currentTarget.dataset.permission
    var that = this

    // Find the staff member
    var staff = null
    for (var i = 0; i < this.data.staffList.length; i++) {
      if (this.data.staffList[i].id === userId) {
        staff = this.data.staffList[i]
        break
      }
    }
    if (!staff) return

    // Build updated permissions
    var permissions = JSON.parse(JSON.stringify(staff.permissions || {}))
    permissions[permission] = !permissions[permission]

    api.updateUserPermissions(userId, permissions).then(function () {
      wx.showToast({
        title: permissions[permission] ? '已授权' : '已取消',
        icon: 'success'
      })
      that.loadStaff()
    })
  }
})
