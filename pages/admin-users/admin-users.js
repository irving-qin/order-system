var auth = require('../../utils/auth')
var api = require('../../utils/api')
var util = require('../../utils/util')

Page({
  data: {
    users: [],
    showRolePicker: false,
    editingUser: null,
    roles: ['guest', 'staff', 'owner'],
    roleLabels: ['客人', '员工', '老板'],
    rolePickerIndex: 0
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
   * Load all users
   */
  loadUsers: function () {
    var that = this

    api.getUsers().then(function (users) {
      // Add display fields
      for (var i = 0; i < users.length; i++) {
        var user = users[i]
        user.roleText = that.getRoleText(user.role)
        user.roleClass = user.role || 'guest'
        user.displayRegTime = user.registerTime ? util.formatTime(user.registerTime) : '未知'
        user.hasBirthday = !!user.birthday
        if (user.birthday) {
          user.displayBirthday = util.formatDate(user.birthday)
        }
      }

      that.setData({ users: users })
    })
  },

  /**
   * Show role picker for a user
   */
  onChangeRole: function (e) {
    var userId = e.currentTarget.dataset.id
    var user = null
    for (var i = 0; i < this.data.users.length; i++) {
      if (this.data.users[i].id === userId) {
        user = this.data.users[i]
        break
      }
    }
    if (!user) return

    var roleIndex = this.data.roles.indexOf(user.role)
    if (roleIndex < 0) roleIndex = 0

    this.setData({
      showRolePicker: true,
      editingUser: user,
      rolePickerIndex: roleIndex
    })
  },

  /**
   * Role picker radio change
   */
  onRolePick: function (e) {
    var index = parseInt(e.currentTarget.dataset.index)
    var newRole = this.data.roles[index]
    var user = this.data.editingUser
    if (!user) return

    var that = this
    api.updateUserRole(user.id, newRole).then(function () {
      wx.showToast({
        title: '角色已更新为' + that.getRoleText(newRole),
        icon: 'success'
      })
      that.setData({
        showRolePicker: false,
        editingUser: null
      })
      that.loadUsers()
    })
  },

  /**
   * Cancel role picker
   */
  onRolePickerCancel: function () {
    this.setData({
      showRolePicker: false,
      editingUser: null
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
