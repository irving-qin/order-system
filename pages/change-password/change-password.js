var api = require('../../utils/api')
var util = require('../../utils/util')

Page({
  data: {
    staffNo: '',
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
    isFirstLogin: false
  },

  onLoad: function (options) {
    var staffNo = options.staffNo || ''
    var isFirstLogin = options.firstLogin === 'true' || false
    this.setData({
      staffNo: staffNo,
      isFirstLogin: isFirstLogin
    })
  },

  onOldPasswordInput: function (e) {
    this.setData({ oldPassword: e.detail.value })
  },

  onNewPasswordInput: function (e) {
    this.setData({ newPassword: e.detail.value })
  },

  onConfirmPasswordInput: function (e) {
    this.setData({ confirmPassword: e.detail.value })
  },

  onSubmit: function () {
    var oldPwd = this.data.oldPassword
    var newPwd = this.data.newPassword
    var confirmPwd = this.data.confirmPassword
    var staffNo = this.data.staffNo

    if (!oldPwd) {
      wx.showToast({ title: '请输入原密码', icon: 'none' })
      return
    }
    if (!newPwd) {
      wx.showToast({ title: '请输入新密码', icon: 'none' })
      return
    }
    if (newPwd.length < 4) {
      wx.showToast({ title: '新密码至少4位', icon: 'none' })
      return
    }
    if (newPwd === '123456') {
      wx.showToast({ title: '新密码不能是默认密码', icon: 'none' })
      return
    }
    if (newPwd !== confirmPwd) {
      wx.showToast({ title: '两次密码不一致', icon: 'none' })
      return
    }

    var that = this
    api.changeStaffPassword(staffNo, oldPwd, newPwd).then(function (result) {
      if (result.success) {
        wx.showToast({ title: '密码修改成功', icon: 'success' })

        // Update globalData
        var app = getApp()
        app.globalData.mustChangePassword = false
        if (app.globalData.userInfo) {
          app.globalData.userInfo.mustChangePassword = false
          app.globalData.userInfo.passwordChanged = true
          // Restore permissions
          app.globalData.permissions = result.permissions || {}
          app.globalData.userInfo.permissions = result.permissions || {}
          wx.setStorageSync('userInfo', app.globalData.userInfo)
        }

        setTimeout(function () {
          wx.navigateBack()
        }, 1500)
      } else {
        wx.showToast({ title: result.message || '修改失败', icon: 'none' })
      }
    })
  }
})