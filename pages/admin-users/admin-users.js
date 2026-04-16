var auth = require('../../utils/auth')
var api = require('../../utils/api')
var util = require('../../utils/util')

Page({
  data: {
    users: [],
    showRolePicker: false,
    showStaffForm: false,
    editingUser: null,
    roles: ['guest', 'staff'],
    roleLabels: ['客人', '员工'],
    rolePickerIndex: 0,
    newPassword: ''
  },

  onLoad: function () {
    if (!auth.isOwner()) {
      wx.showToast({ title: '仅老板可访问', icon: 'none' })
      wx.navigateBack()
      return
    }
    this.loadUsers()
  },

  /**
   * Load all users (exclude deleted)
   */
  loadUsers: function () {
    var that = this

    api.getUsers().then(function (users) {
      // Filter out deleted users and owner (can't manage owner)
      var filteredUsers = []
      for (var i = 0; i < users.length; i++) {
        var user = users[i]
        if (user.deleted) continue
        // Add display fields
        user.roleText = that.getRoleText(user.role)
        user.roleClass = user.role || 'guest'
        user.displayRegTime = user.registerTime ? util.formatTime(user.registerTime) : '未知'
        user.hasBirthday = !!user.birthday
        user.disabledText = user.disabled ? '已禁用' : '正常'
        user.disabledClass = user.disabled ? 'disabled' : ''
        if (user.birthday) {
          user.displayBirthday = util.formatDate(user.birthday)
        }
        filteredUsers.push(user)
      }

      that.setData({ users: filteredUsers })
    })
  },

  /**
   * Toggle user disabled status
   */
  onToggleDisabled: function (e) {
    var userId = e.currentTarget.dataset.id
    var userName = e.currentTarget.dataset.name
    var that = this

    // Find current user
    var user = null
    for (var i = 0; i < this.data.users.length; i++) {
      if (this.data.users[i].id === userId) {
        user = this.data.users[i]
        break
      }
    }
    if (!user) return

    var newDisabled = !user.disabled
    var action = newDisabled ? '禁用' : '启用'

    wx.showModal({
      title: action + '账户',
      content: '确定要' + action + '用户「' + userName + '」吗？\n\n' + (newDisabled ? '禁用后该用户将无法登录。' : '启用后该用户可正常使用。'),
      confirmText: action,
      confirmColor: '#E64340',
      success: function (res) {
        if (res.confirm) {
          api.setUserDisabled(userId, newDisabled).then(function () {
            wx.showToast({ title: '已' + action, icon: 'success' })
            that.loadUsers()
          })
        }
      }
    })
  },

  /**
   * Show staff form to set user as staff
   */
  onShowStaffForm: function (e) {
    var userId = e.currentTarget.dataset.id
    var user = null
    for (var i = 0; i < this.data.users.length; i++) {
      if (this.data.users[i].id === userId) {
        user = this.data.users[i]
        break
      }
    }
    if (!user) return

    // Check for historical staff number
    var historicalStaffNo = null
    if (user.historicalRoles) {
      for (var j = 0; j < user.historicalRoles.length; j++) {
        if (user.historicalRoles[j].role === 'staff') {
          historicalStaffNo = user.historicalRoles[j].staffNo
          break
        }
      }
    }
    user.historicalStaffNo = historicalStaffNo

    this.setData({
      showStaffForm: true,
      editingUser: user,
      newPassword: ''
    })
  },

  /**
   * Staff form input handlers
   */
  onPasswordInput: function (e) {
    this.setData({ newPassword: e.detail.value })
  },

  /**
   * Cancel staff form
   */
  onStaffFormCancel: function () {
    this.setData({
      showStaffForm: false,
      editingUser: null,
      newPassword: ''
    })
  },

  /**
   * Stop event propagation
   */
  onStopPropagation: function () {},

  /**
   * Submit staff form - set user as staff
   */
  onStaffFormSubmit: function () {
    var password = this.data.newPassword
    var user = this.data.editingUser

    // Default password if not provided
    if (!password) {
      password = '123456'
    }
    if (password.length < 4) {
      wx.showToast({ title: '密码至少4位', icon: 'none' })
      return
    }

    var that = this
    api.setUserAsStaff(user.id, password).then(function (result) {
      if (result.success) {
        wx.showToast({ title: '已设为员工', icon: 'success' })
        that.setData({
          showStaffForm: false,
          editingUser: null,
          newPassword: ''
        })
        that.loadUsers()
      } else {
        wx.showToast({ title: result.message || '操作失败', icon: 'none' })
      }
    })
  },

  /**
   * Remove staff role
   */
  onRemoveStaffRole: function (e) {
    var userId = e.currentTarget.dataset.id
    var userName = e.currentTarget.dataset.name
    var that = this

    wx.showModal({
      title: '移除员工身份',
      content: '确定要将「' + userName + '」从员工中移除吗？\n\n移除后该账户将变为普通客户。',
      confirmText: '移除',
      confirmColor: '#E64340',
      success: function (res) {
        if (res.confirm) {
          api.removeStaffRole(userId).then(function () {
            wx.showToast({ title: '已移除', icon: 'success' })
            that.loadUsers()
          })
        }
      }
    })
  },

  /**
   * Delete user
   */
  onDeleteUser: function (e) {
    var userId = e.currentTarget.dataset.id
    var userName = e.currentTarget.dataset.name
    var that = this

    wx.showModal({
      title: '删除账户',
      content: '确定要删除用户「' + userName + '」吗？\n\n删除后该用户数据将无法恢复。',
      confirmText: '删除',
      confirmColor: '#E64340',
      success: function (res) {
        if (res.confirm) {
          api.deleteUser(userId).then(function () {
            wx.showToast({ title: '已删除', icon: 'success' })
            that.loadUsers()
          })
        }
      }
    })
  },

  /**
   * Reset user birthday
   */
  onResetBirthday: function (e) {
    var userId = e.currentTarget.dataset.id
    var userName = e.currentTarget.dataset.name

    wx.showModal({
      title: '重置生日',
      content: '确定要清除 ' + userName + ' 的生日信息吗？',
      confirmText: '确定',
      confirmColor: '#E64340',
      success: function (res) {
        if (res.confirm) {
          // Update in storage
          var storedUsers = wx.getStorageSync('users') || []
          var found = false

          for (var i = 0; i < storedUsers.length; i++) {
            if (storedUsers[i].id === userId) {
              storedUsers[i].birthday = null
              found = true
              break
            }
          }

          if (!found) {
            // Copy from mock users and update
            var mockUsers = []
            try {
              var mockModule = require('../../mock/user')
              mockUsers = (mockModule && mockModule.users) || []
            } catch (e) {}

            for (var j = 0; j < mockUsers.length; j++) {
              if (mockUsers[j].id === userId) {
                var copy = JSON.parse(JSON.stringify(mockUsers[j]))
                copy.birthday = null
                storedUsers.push(copy)
                break
              }
            }
          }

          wx.setStorageSync('users', storedUsers)
          wx.showToast({ title: '生日已重置', icon: 'success' })

          // Reload
          var page = getCurrentPages()
          var current = page[page.length - 1]
          if (current && current.loadUsers) {
            current.loadUsers()
          }
        }
      }
    })
  },

  /**
   * Role text mapping
   */
  getRoleText: function (role) {
    var map = {
      guest: '客人',
      staff: '员工',
      owner: '老板'
    }
    return map[role] || '未知'
  }
})